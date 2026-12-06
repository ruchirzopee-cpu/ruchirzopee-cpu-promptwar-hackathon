import assert from 'node:assert/strict';
import test from 'node:test';
import { VERIFIED_SCHEMES } from '../backend/data/verifiedSchemes.ts';
import {
  containsSensitiveIdentifier,
  isPlainObject,
  isValidHttpUrl,
  isValidOfficialGovUrl,
  isValidPublicHttpUrl,
  isValidSlug,
  sanitizeText,
  validateLanguage,
} from '../backend/middleware/security.ts';
import {
  sanitizeAiOutputForVerifiedSchemes,
  sanitizeDocumentSourceUrls,
} from '../backend/services/aiService.ts';
import {
  annotateSchemeFreshness,
  evaluateVerifiedSchemesForProfile,
  getDirectoryStats,
  listSchemes,
  retrieveRelevantVerifiedSchemes,
  SCHEME_CATEGORIES_LIST,
} from '../backend/services/schemeService.ts';

test('containsSensitiveIdentifier detects Aadhaar, PAN, and bank account numbers', () => {
  assert.equal(containsSensitiveIdentifier('My Aadhaar is 1234 5678 9012'), true);
  assert.equal(containsSensitiveIdentifier('1234-5678-9012'), true);
  assert.equal(containsSensitiveIdentifier('PAN ABCDE1234F'), true);
  assert.equal(containsSensitiveIdentifier('Account 12345678901234'), true);
  assert.equal(containsSensitiveIdentifier('What scholarships exist for college students?'), false);
});

test('isValidSlug blocks path traversal and special characters', () => {
  assert.equal(isValidSlug('pm-kisan-samman-nidhi'), true);
  assert.equal(isValidSlug('../../etc/passwd'), false);
  assert.equal(isValidSlug("pm-kisan' OR '1'='1"), false);
  assert.equal(isValidSlug('<script>alert(1)</script>'), false);
});

test('URL validators block SSRF private/loopback hosts and unsafe schemes', () => {
  assert.equal(isValidHttpUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isValidPublicHttpUrl('http://127.0.0.1:8080/admin'), false);
  assert.equal(isValidPublicHttpUrl('http://169.254.169.254/latest/meta-data/'), false);
  assert.equal(isValidPublicHttpUrl('http://10.0.0.5/internal'), false);
  assert.equal(isValidPublicHttpUrl('https://pmkisan.gov.in/'), true);
  assert.equal(isValidOfficialGovUrl('https://pmkisan.gov.in/'), true);
  assert.equal(isValidOfficialGovUrl('https://scholarships.gov.in/'), true);
  assert.equal(isValidOfficialGovUrl('https://fake-gov-phish.com/claim'), false);
});

test('sanitizeText strips control characters and enforces max length', () => {
  assert.equal(sanitizeText('  hello\x00world  ', 20), 'hello world');
  assert.equal(sanitizeText('abcdef', 3), 'abc');
  assert.equal(sanitizeText(12345, 20), '');
  assert.equal(isPlainObject({ a: 1 }), true);
  assert.equal(isPlainObject(['a']), false);
  assert.equal(isPlainObject(null), false);
});

test('validateLanguage supports all 22 scheduled Indian languages plus English', () => {
  assert.equal(validateLanguage('Hindi'), 'Hindi');
  assert.equal(validateLanguage('urdu'), 'Urdu');
  assert.equal(validateLanguage('Marathi'), 'Marathi');
  assert.equal(validateLanguage('Santali'), 'Santali');
  assert.equal(validateLanguage('UnknownLang'), 'English');
});

test('annotateSchemeFreshness flags unverified and stale (>180 days) records', () => {
  const sample = VERIFIED_SCHEMES[0];
  const fresh = annotateSchemeFreshness(sample);
  assert.equal(fresh.needs_reverification, false);

  const stale = annotateSchemeFreshness({
    ...sample,
    last_verified_at: '2024-01-01',
  });
  assert.equal(stale.needs_reverification, true);
  assert.ok(stale.reverification_reason?.includes('180'));

  const unverified = annotateSchemeFreshness({
    ...sample,
    verification_status: 'unverified',
  });
  assert.equal(unverified.needs_reverification, true);
});

test('Expanded catalog has >=100 unique verified schemes across all 15 categories, Central, Maharashtra, States, and UTs', async () => {
  assert.ok(
    VERIFIED_SCHEMES.length >= 100,
    `Expected at least 100 schemes, found ${VERIFIED_SCHEMES.length}`
  );

  const ids = new Set<string>();
  const slugs = new Set<string>();
  const names = new Set<string>();

  for (const scheme of VERIFIED_SCHEMES) {
    assert.ok(!ids.has(scheme.id), `Duplicate ID: ${scheme.id}`);
    assert.ok(!slugs.has(scheme.slug), `Duplicate slug: ${scheme.slug}`);
    assert.ok(!names.has(scheme.name.toLowerCase()), `Duplicate name: ${scheme.name}`);
    ids.add(scheme.id);
    slugs.add(scheme.slug);
    names.add(scheme.name.toLowerCase());

    assert.equal(scheme.verification_status, 'verified');
    assert.ok(
      isValidOfficialGovUrl(scheme.official_source_url),
      `Invalid official source URL on ${scheme.slug}: ${scheme.official_source_url}`
    );
    assert.ok(
      isValidPublicHttpUrl(scheme.official_application_url),
      `Invalid application URL on ${scheme.slug}: ${scheme.official_application_url}`
    );
    assert.ok(Number.isFinite(Date.parse(scheme.last_verified_at)), `Invalid date on ${scheme.slug}`);
    assert.ok(scheme.eligibility.length > 0, `Missing eligibility on ${scheme.slug}`);
    assert.ok(scheme.required_documents.length > 0, `Missing documents on ${scheme.slug}`);
    assert.ok(scheme.application_steps.length > 0, `Missing steps on ${scheme.slug}`);
    assert.ok(scheme.available_languages.length > 0, `Missing languages on ${scheme.slug}`);
    assert.ok(
      SCHEME_CATEGORIES_LIST.includes(scheme.category),
      `Unexpected category ${scheme.category} on ${scheme.slug}`
    );
  }

  const stats = await getDirectoryStats();
  assert.equal(stats.totalSchemes, VERIFIED_SCHEMES.length);
  assert.ok(stats.levelCounts.Central >= 50);
  assert.ok(stats.levelCounts.State >= 35);
  assert.ok(stats.levelCounts.UT >= 4);
  assert.ok((stats.stateCounts.Maharashtra || 0) >= 20);
  assert.ok(stats.totalDiscontinuedSchemes >= 3);

  for (const category of SCHEME_CATEGORIES_LIST) {
    assert.ok(
      (stats.categoryCounts[category] || 0) >= 3,
      `Expected >=3 schemes in category "${category}", found ${stats.categoryCounts[category] || 0}`
    );
  }
});

test('Combined filtering, legacy category normalization, and alphabetical sorting work together', async () => {
  const mhAgri = await listSchemes({
    state: 'Maharashtra',
    governmentLevel: 'State',
    category: 'Agriculture',
    sort: 'name-asc',
  });
  assert.ok(mhAgri.length >= 3);
  for (let i = 1; i < mhAgri.length; i += 1) {
    assert.ok(
      mhAgri[i - 1].name.toLowerCase().localeCompare(mhAgri[i].name.toLowerCase()) <= 0,
      'Expected ascending alphabetical order'
    );
  }
  assert.ok(mhAgri.every((s) => s.state === 'Maharashtra' && s.government_level === 'State'));

  const utSchemes = await listSchemes({ governmentLevel: 'UT', sort: 'name-desc' });
  assert.ok(utSchemes.length >= 4);
  assert.ok(utSchemes.every((s) => s.government_level === 'UT'));

  const discontinued = await listSchemes({ status: 'discontinued' });
  assert.ok(discontinued.length >= 3);
  assert.ok(discontinued.some((s) => s.slug === 'padho-pardesh-discontinued'));
});

test('AI output post-processing strips invented schemes and non-allowlisted phishing URLs', () => {
  const verifiedSet = VERIFIED_SCHEMES.slice(0, 2);
  const tamperedOutput = {
    answer: 'Sample response',
    relevant_schemes: [
      {
        name: verifiedSet[0].name,
        slug: verifiedSet[0].slug,
        official_source_url: 'https://fake-scam.example/phish',
      },
      {
        name: 'Fake Free Money Scheme 2026',
        slug: 'fake-scheme',
        official_source_url: 'https://evil.example/apply',
      },
    ],
    eligibility_notes: [],
    source_urls: [
      'https://fake-scam.example/phish',
      verifiedSet[0].official_source_url,
      'javascript:alert(1)',
    ],
    disclaimer: 'Informational only.',
  };

  const cleaned = sanitizeAiOutputForVerifiedSchemes(tamperedOutput, verifiedSet, true);
  assert.equal(cleaned.relevant_schemes.length, 1);
  assert.equal(cleaned.relevant_schemes[0].official_source_url, verifiedSet[0].official_source_url);
  assert.deepEqual(cleaned.source_urls, [verifiedSet[0].official_source_url]);

  const docUrls = sanitizeDocumentSourceUrls(
    [
      'https://evil-phishing.example.com/claim',
      'https://scholarships.gov.in/',
      'https://myscheme.gov.in/not-in-text',
    ],
    'Check https://evil-phishing.example.com/claim or https://scholarships.gov.in/ for details.'
  );
  assert.deepEqual(docUrls, ['https://scholarships.gov.in/']);
});

test('Rule-based eligibility finder evaluates expanded active dataset, marks uncollected records Unknown, and excludes discontinued schemes', async () => {
  const res = await evaluateVerifiedSchemesForProfile({
    ageGroup: '18-25',
    state: 'Maharashtra',
    occupation: 'Student',
    studentStatus: 'Yes (School / College Student)',
    incomeRange: 'Below ₹2.5 Lakh',
    beneficiaryCategory: 'EWS',
    language: 'English',
  });

  assert.ok(res.totalEvaluated >= 100);
  assert.ok(res.matched.length > 0);
  const mahadbt = res.matched.find((m) => m.scheme.slug === 'mahadbt-shahu-maharaj-scholarship');
  assert.ok(mahadbt, 'Expected Maharashtra student scholarship to match');
  assert.ok(mahadbt.unknownConditions.some((c) => c.startsWith('Unknown:')));

  // Verify PM-KISAN is excluded for a Student (non-farmer)
  assert.ok(
    res.notMatched.some((n) => n.slug === 'pm-kisan-samman-nidhi'),
    'Non-farmer student should not match farmer-specific PM-KISAN'
  );

  // Discontinued schemes must NEVER appear in active eligibility recommendations
  assert.ok(
    !res.matched.some((m) => m.scheme.scheme_status !== 'active'),
    'Discontinued or expired schemes must not be recommended as active matches'
  );
});

test('Multilingual and topic retrieval matches relevant verified schemes across new categories and states', async () => {
  const hiScholarship = await retrieveRelevantVerifiedSchemes('कॉलेज छात्रों के लिए छात्रवृत्ति योजनाएं');
  assert.ok(
    hiScholarship.some((s) => s.category === 'Education and scholarships'),
    'Expected Hindi scholarship query to retrieve Education and scholarships schemes'
  );

  const taFarmer = await retrieveRelevantVerifiedSchemes('விவசாயிகளுக்கு அரசு திட்டங்கள்');
  assert.ok(
    taFarmer.some((s) => s.slug === 'pm-kisan-samman-nidhi'),
    'Expected Tamil farmer query to retrieve PM-KISAN'
  );

  const urHousing = await retrieveRelevantVerifiedSchemes('مکان اور رہائش کی سرکاری اسکیم');
  assert.ok(
    urHousing.some((s) => s.category === 'Housing and shelter'),
    'Expected Urdu housing query to retrieve Housing and shelter schemes'
  );

  const bnWomen = await retrieveRelevantVerifiedSchemes('নারী ও মহিলাদের জন্য সরকারি প্রকল্প');
  assert.ok(
    bnWomen.some((s) => s.category === 'Women and child development'),
    'Expected Bengali women query to retrieve Women and child development schemes'
  );

  const satEdu = await retrieveRelevantVerifiedSchemes('ᱥᱮᱪᱮᱫ ᱥᱠᱚᱞᱟᱨᱥᱤᱯ');
  assert.ok(
    satEdu.some((s) => s.category === 'Education and scholarships'),
    'Expected Santali education query to retrieve Education and scholarships schemes'
  );

  const disabilityQuery = await retrieveRelevantVerifiedSchemes('assistive aids UDID divyang disability pension');
  assert.ok(
    disabilityQuery.some((s) => s.category === 'Disability assistance'),
    'Expected disability query to retrieve Disability assistance schemes'
  );

  const mhQuery = await retrieveRelevantVerifiedSchemes('Maharashtra Majhi Ladki Bahin Namo Shetkari');
  assert.ok(
    mhQuery.some((s) => s.state === 'Maharashtra'),
    'Expected Maharashtra query to retrieve Maharashtra state schemes'
  );
});
