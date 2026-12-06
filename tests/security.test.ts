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
  retrieveRelevantVerifiedSchemes,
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

test('All curated schemes have official HTTPS URLs, verification status, and valid dates', () => {
  assert.ok(VERIFIED_SCHEMES.length >= 12);
  for (const scheme of VERIFIED_SCHEMES) {
    assert.equal(scheme.verification_status, 'verified');
    assert.ok(isValidOfficialGovUrl(scheme.official_source_url), `Invalid source URL on ${scheme.slug}`);
    assert.ok(isValidPublicHttpUrl(scheme.official_application_url), `Invalid app URL on ${scheme.slug}`);
    assert.ok(Number.isFinite(Date.parse(scheme.last_verified_at)), `Invalid date on ${scheme.slug}`);
    assert.ok(scheme.eligibility.length > 0);
    assert.ok(scheme.required_documents.length > 0);
    assert.ok(scheme.application_steps.length > 0);
  }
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

test('Rule-based eligibility finder marks uncollected records Unknown and enforces exclusions', async () => {
  const res = await evaluateVerifiedSchemesForProfile({
    ageGroup: '18-25',
    state: 'Maharashtra',
    occupation: 'Student',
    studentStatus: 'Yes (School / College Student)',
    incomeRange: 'Below ₹2.5 Lakh',
    beneficiaryCategory: 'EWS',
    language: 'English',
  });

  assert.ok(res.matched.length > 0);
  const mahadbt = res.matched.find((m) => m.scheme.slug === 'mahadbt-shahu-maharaj-scholarship');
  assert.ok(mahadbt, 'Expected Maharashtra student scholarship to match');
  assert.ok(mahadbt.unknownConditions.some((c) => c.startsWith('Unknown:')));

  // Verify PM-KISAN is excluded for a Student (non-farmer)
  assert.ok(
    res.notMatched.some((n) => n.slug === 'pm-kisan-samman-nidhi'),
    'Non-farmer student should not match farmer-specific PM-KISAN'
  );
});

test('Multilingual retrieval matches relevant verified schemes for non-English Indian language queries', async () => {
  const hiScholarship = await retrieveRelevantVerifiedSchemes('कॉलेज छात्रों के लिए छात्रवृत्ति योजनाएं');
  assert.ok(
    hiScholarship.some((s) => s.slug === 'post-matric-scholarship-nsp'),
    'Expected Hindi scholarship query to retrieve Post-Matric Scholarship (NSP)'
  );

  const taFarmer = await retrieveRelevantVerifiedSchemes('விவசாயிகளுக்கு அரசு திட்டங்கள்');
  assert.ok(
    taFarmer.some((s) => s.slug === 'pm-kisan-samman-nidhi'),
    'Expected Tamil farmer query to retrieve PM-KISAN'
  );

  const urHousing = await retrieveRelevantVerifiedSchemes('مکان اور رہائش کی سرکاری اسکیم');
  assert.ok(
    urHousing.some((s) => s.slug === 'pradhan-mantri-awas-yojana'),
    'Expected Urdu housing query to retrieve PMAY'
  );

  const bnWomen = await retrieveRelevantVerifiedSchemes('নারী ও মহিলাদের জন্য সরকারি প্রকল্প');
  assert.ok(
    bnWomen.some((s) => s.category === 'Women Empowerment'),
    'Expected Bengali women query to retrieve Women Empowerment schemes'
  );

  const satEdu = await retrieveRelevantVerifiedSchemes('ᱥᱮᱪᱮᱫ ᱥᱠᱚᱞᱟᱨᱥᱤᱯ');
  assert.ok(
    satEdu.some((s) => s.category === 'Education'),
    'Expected Santali education query to retrieve Education schemes'
  );
});
