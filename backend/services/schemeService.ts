import { env } from '../config/env.ts';
import { VERIFIED_SCHEMES } from '../data/verifiedSchemes.ts';
import { isValidHttpUrl } from '../middleware/security.ts';
import type { EligibilityProfileInput, SchemeRecord } from '../types.ts';

let cachedSupabaseSchemes: { data: SchemeRecord[]; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 60 * 1000;
const MAX_VERIFICATION_AGE_DAYS = 180;

export function annotateSchemeFreshness(scheme: SchemeRecord): SchemeRecord {
  if (scheme.verification_status !== 'verified') {
    return {
      ...scheme,
      needs_reverification: true,
      reverification_reason: 'Record is currently unverified or demonstration data.',
    };
  }

  const parsedMs = Date.parse(scheme.last_verified_at);
  if (!Number.isFinite(parsedMs)) {
    return {
      ...scheme,
      needs_reverification: true,
      reverification_reason: 'Last verified date is missing or invalid.',
    };
  }

  const ageDays = (Date.now() - parsedMs) / (1000 * 60 * 60 * 24);
  if (ageDays > MAX_VERIFICATION_AGE_DAYS) {
    return {
      ...scheme,
      needs_reverification: true,
      reverification_reason: `Verified more than ${MAX_VERIFICATION_AGE_DAYS} days ago; confirm current rules on official portal.`,
    };
  }

  return {
    ...scheme,
    needs_reverification: false,
  };
}

async function fetchSchemesFromSupabase(): Promise<SchemeRecord[] | null> {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey || !isValidHttpUrl(env.supabaseUrl)) {
    return null;
  }
  if (cachedSupabaseSchemes && Date.now() - cachedSupabaseSchemes.fetchedAt < CACHE_TTL_MS) {
    return cachedSupabaseSchemes.data;
  }

  try {
    const endpoint = `${env.supabaseUrl.replace(/\/$/, '')}/rest/v1/schemes?select=*&order=name.asc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: env.supabaseServiceRoleKey,
        Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) {
      return null;
    }
    const rows = (await response.json()) as SchemeRecord[];
    if (Array.isArray(rows) && rows.length > 0) {
      const normalized = rows.map(annotateSchemeFreshness);
      cachedSupabaseSchemes = { data: normalized, fetchedAt: Date.now() };
      return normalized;
    }
    return null;
  } catch {
    return null;
  }
}

export async function getAllSchemes(): Promise<SchemeRecord[]> {
  const remote = await fetchSchemesFromSupabase();
  if (remote) {
    return remote;
  }
  return VERIFIED_SCHEMES.map(annotateSchemeFreshness);
}

export async function getVerifiedSchemes(): Promise<SchemeRecord[]> {
  const all = await getAllSchemes();
  return all.filter(
    (scheme) => scheme.verification_status === 'verified' && !scheme.needs_reverification
  );
}

export async function listSchemes(filters: {
  search?: string;
  category?: string;
  governmentLevel?: string;
  state?: string;
  targetAudience?: string;
}): Promise<SchemeRecord[]> {
  const all = await getAllSchemes();
  const q = (filters.search || '').trim().toLowerCase();
  const category = (filters.category || '').trim();
  const level = (filters.governmentLevel || '').trim();
  const state = (filters.state || '').trim();
  const audience = (filters.targetAudience || '').trim().toLowerCase();

  return all.filter((scheme) => {
    if (category && category !== 'All' && scheme.category !== category) {
      return false;
    }
    if (level && level !== 'All' && scheme.government_level !== level) {
      return false;
    }
    if (state && state !== 'All') {
      const matchesState =
        scheme.state.toLowerCase() === state.toLowerCase() ||
        scheme.state === 'All India';
      if (!matchesState) {
        return false;
      }
    }
    if (audience && audience !== 'all') {
      const audienceText = [
        scheme.target_audience,
        scheme.category,
        ...(scheme.eligibility_rules.occupations || []),
        ...(scheme.eligibility_rules.beneficiary_categories || []),
      ]
        .join(' ')
        .toLowerCase();

      const audienceKeywords: Record<string, string[]> = {
        students: ['student', 'scholar', 'school', 'college'],
        farmers: ['farmer', 'agricultural', 'kisan', 'rural'],
        women: ['women', 'girl child', 'mother', 'pregnant', 'matru'],
        entrepreneurs: ['entrepreneur', 'business', 'vendor', 'artisan', 'micro'],
        'job seekers': ['job seeker', 'employment', 'graduates', 'career'],
        'low-income households': ['low-income', 'ews', 'houseless', 'bpl', 'secc', 'vulnerable'],
        'senior citizens': ['senior', 'pension', 'unorganized', '70+'],
      };

      const terms = audienceKeywords[audience] || [audience];
      if (!terms.some((term) => audienceText.includes(term))) {
        return false;
      }
    }
    if (q) {
      const haystack = [
        scheme.name,
        scheme.description,
        scheme.purpose,
        scheme.category,
        scheme.target_audience,
        scheme.ministry_or_department,
        scheme.state,
        ...scheme.benefits,
        ...scheme.eligibility,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    }
    return true;
  });
}

export async function getSchemeBySlug(slug: string): Promise<SchemeRecord | undefined> {
  const all = await getAllSchemes();
  return all.find((scheme) => scheme.slug === slug);
}

const MULTILINGUAL_STEMS: Array<{ stems: string[]; mapped: string[] }> = [
  {
    stems: [
      'छात्रवृत्त', 'शिष्यवृत्त', 'शिक्षा', 'शिक्षण', 'विद्यार्थ', 'कॉलेज', 'स्कूल', 'पढ़ाई',
      'বৃত্তি', 'শিক্ষা', 'ছাত্র', 'জলপানি', 'কলেজ',
      'શિષ્યવૃત્તિ', 'શિક્ષણ', 'વિદ્યાર્થી',
      'உதவித்தொகை', 'கல்வி', 'மாணவர்', 'கல்லூரி',
      'ఉపకారవేతనం', 'విద్య', 'విద్యార్థి',
      'ವಿದ್ಯಾರ್ಥಿವೇತನ', 'ಶಿಕ್ಷಣ', 'ವಿದ್ಯಾರ್ಥಿ',
      'സ്കോളർഷിപ്പ്', 'വിദ്യാഭ്യാസം', 'വിദ്യാർത്ഥി',
      'ବୃତ୍ତି', 'ଶିକ୍ଷା', 'ଛାତ୍ର',
      'ਵਜ਼ੀਫ਼ਾ', 'ਸਿੱਖਿਆ', 'ਵਿਦਿਆਰਥੀ',
      'وظیفہ', 'تعلیم', 'طالب', 'طلبہ', 'اسکالرشپ', 'سکالرشپ', 'کالج',
      'ᱥᱮᱪᱮᱫ', 'ᱯᱟᱹᱴᱷᱩᱣᱟᱹ',
    ],
    mapped: ['education', 'scholarship', 'student', 'college', 'school', 'nsp', 'mahadbt'],
  },
  {
    stems: [
      'किसान', 'शेतकर', 'कृषि', 'शेती', 'फसल', 'खेत',
      'কৃষক', 'কৃষি', 'খেতি', 'খেতিয়ক',
      'ખેડૂત', 'કૃષિ',
      'விவசாயி', 'வேளாண்மை',
      'రైతు', 'వ్యవసాయం',
      'ರೈತ', 'ಕೃಷಿ',
      'കർഷക', 'കൃഷി',
      'କୃଷକ', 'କୃଷି',
      'ਕਿਸਾਨ', 'ਖੇਤੀਬਾੜੀ',
      'کسان', 'زراعت', 'کاشتکار',
      'ᱪᱟᱹᱥᱤ',
    ],
    mapped: ['agriculture', 'farmer', 'kisan', 'landholding', 'rural'],
  },
  {
    stems: [
      'आवास', 'घरकुल', 'मकान', 'घर',
      'গৃহ', 'আবাস', 'বাড়ি',
      'ઘર', 'આવાસ',
      'வீடு', 'குடியிருப்பு',
      'ఇల్లు', 'గృహ',
      'ಮನೆ', 'ವಸತಿ',
      'വീട്', 'ഭവന',
      'ଘର', 'ଆବାସ',
      'ਘਰ', 'ਹਾਊਸਿੰਗ',
      'مکان', 'گھر', 'رہائش', 'ہاؤسنگ',
      'ᱚᱲᱟᱜ',
    ],
    mapped: ['housing', 'awas', 'pmay', 'pucca', 'home', 'house'],
  },
  {
    stems: [
      'महिला', 'स्त्री', 'बेटी', 'मातृ', 'गर्भवती', 'मुलगी', 'नारी',
      'নারী', 'মহিলা', 'কন্যা', 'গর্ভবতী',
      'મહિલા', 'દીકરી', 'સગર્ભા',
      'பெண்கள்', 'மகளிர்', 'கர்ப்பிணி',
      'మహిళ', 'బాలిక',
      'ಮಹಿಳೆ', 'ಗರ್ಭಿಣಿ',
      'സ്ത്രീ', 'വനിത', 'മകൾ',
      'ମହିଳା', 'ନାରୀ',
      'ਔਰਤ', 'ਮਹਿਲਾ',
      'خواتین', 'عورت', 'لڑکی', 'حاملہ', 'زنان',
      'ᱛᱤᱨᱞᱟᱹ',
    ],
    mapped: ['women', 'woman', 'girl', 'matru', 'sukanya', 'maternity', 'stand-up'],
  },
  {
    stems: [
      'स्वास्थ्य', 'आरोग्य', 'चिकित्सा', 'अस्पताल', 'बीमा', 'दवा',
      'স্বাস্থ্য', 'চিকিৎসা', 'হাসপাতাল',
      'આરોગ્ય', 'તબીબી', 'હોસ્પિટલ',
      'சுகாதாரம்', 'மருத்துவ', 'மருத்துவமனை',
      'ఆరోగ్య', 'వైద్య', 'ఆసుపత్రి',
      'ಆರೋಗ್ಯ', 'ವೈದ್ಯಕೀಯ', 'ಆಸ್ಪತ್ರೆ',
      'ആരോഗ്യം', 'ചികിത്സ', 'ആശുപത്രി',
      'ସ୍ୱାସ୍ଥ୍ୟ', 'ଚିକିତ୍ସା',
      'ਸਿਹਤ', 'ਮੈਡੀਕਲ', 'ਹਸਪਤਾਲ',
      'صحت', 'طبی', 'علاج', 'ہسپتال',
    ],
    mapped: ['healthcare', 'hospital', 'ayushman', 'pmjay', 'medical'],
  },
  {
    stems: [
      'व्यापार', 'व्यवसाय', 'ऋण', 'कर्ज', 'लोन', 'उद्यम', 'दुकान',
      'ব্যবসা', 'ঋণ', 'উদ্যোগ',
      'વ્યવસાય', 'લોન', 'ધિરાણ',
      'வணிகம்', 'கடன்', 'தொழில்',
      'వ్యాపారం', 'రుణం',
      'ವ್ಯಾಪಾರ', 'ಸಾಲ', 'ಉದ್ಯಮ',
      'വ്യാപാരം', 'വായ്പ', 'സംരംഭം',
      'ବ୍ୟବସାୟ', 'ଋଣ',
      'ਕਾਰੋਬਾਰ', 'ਕਰਜ਼ਾ',
      'کاروبار', 'قرض', 'تجارت',
    ],
    mapped: ['business', 'mudra', 'loan', 'entrepreneur', 'vendor', 'svanidhi', 'stand-up'],
  },
  {
    stems: [
      'रोजगार', 'नौकरी', 'करियर', 'बेरोजगार',
      'কর্মসংস্থান', 'চাকরি',
      'રોજગાર', 'નોકરી',
      'வேலை', 'வேலைவாய்ப்பு',
      'ఉపాధి', 'ఉద్యోగం',
      'ಉದ್ಯೋಗ', 'ಕೆಲಸ',
      'തൊഴിൽ', 'ജോലി',
      'ନିଯୁକ୍ତି', 'ରୋଜଗାର',
      'ਰੁਜ਼ਗਾਰ', 'ਨੌਕਰੀ',
      'روزگار', 'ملازمت', 'نوکری',
    ],
    mapped: ['employment', 'job', 'career', 'ncs', 'unemployed'],
  },
  {
    stems: [
      'पेंशन', 'पेन्शन', 'वृद्ध', 'कल्याण',
      'পেনশন', 'পেন্সন',
      'પેન્શન',
      'ஓய்வூதியம்',
      'పెన్షన్', 'పింఛను',
      'ಪಿಂಚಣಿ',
      'പെൻഷൻ',
      'ପେନସନ',
      'ਪੈਨਸ਼ਨ',
      'پنشن', 'پینشن',
    ],
    mapped: ['pension', 'apy', 'atal', 'social welfare', 'retirement'],
  },
];

/**
 * Retrieves the most relevant verified scheme records for a natural-language user question
 * in English or any scheduled Indian language before generating an AI response.
 * Falls back to all verified schemes for broad or unrecognized-script queries.
 */
export async function retrieveRelevantVerifiedSchemes(
  query: string,
  maxResults = 6
): Promise<SchemeRecord[]> {
  const verified = await getVerifiedSchemes();
  const q = query.toLowerCase();
  const tokens = q
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const synonymMap: Record<string, string[]> = {
    scholarship: ['education', 'student', 'college', 'school', 'mahadbt', 'nsp'],
    scholarships: ['education', 'student', 'college', 'school', 'mahadbt', 'nsp'],
    student: ['education', 'scholarship', 'college', 'school'],
    students: ['education', 'scholarship', 'college', 'school'],
    college: ['education', 'scholarship', 'post-matric', 'mahadbt'],
    engineering: ['education', 'scholarship', 'technical', 'mahadbt'],
    farmer: ['agriculture', 'kisan', 'landholding', 'rural'],
    farmers: ['agriculture', 'kisan', 'landholding', 'rural'],
    farming: ['agriculture', 'kisan', 'crop'],
    housing: ['awas', 'pmay', 'pucca', 'home', 'house'],
    house: ['awas', 'pmay', 'housing'],
    women: ['woman', 'girl', 'matru', 'sukanya', 'maternity', 'stand-up'],
    woman: ['women', 'girl', 'matru', 'sukanya', 'maternity'],
    health: ['healthcare', 'hospital', 'ayushman', 'pmjay', 'medical'],
    business: ['mudra', 'loan', 'entrepreneur', 'vendor', 'svanidhi', 'stand-up'],
    loan: ['mudra', 'svanidhi', 'stand-up', 'credit', 'business'],
    job: ['employment', 'career', 'ncs', 'unemployed'],
    jobs: ['employment', 'career', 'ncs'],
    pension: ['apy', 'atal', 'social welfare', 'retirement'],
  };

  const expandedTerms = new Set<string>(tokens);
  for (const t of tokens) {
    const mapped = synonymMap[t];
    if (mapped) {
      for (const m of mapped) expandedTerms.add(m);
    }
  }

  for (const entry of MULTILINGUAL_STEMS) {
    if (entry.stems.some((stem) => q.includes(stem))) {
      for (const m of entry.mapped) expandedTerms.add(m);
    }
  }

  const scored = verified.map((scheme) => {
    const searchable = [
      scheme.name,
      scheme.slug,
      scheme.category,
      scheme.description,
      scheme.purpose,
      scheme.target_audience,
      scheme.state,
      ...scheme.benefits,
      ...scheme.eligibility,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    for (const term of expandedTerms) {
      if (searchable.includes(term)) {
        score += 1;
        if (scheme.name.toLowerCase().includes(term) || scheme.category.toLowerCase().includes(term)) {
          score += 2;
        }
      }
    }
    return { scheme, score };
  });

  const matched = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((item) => item.scheme);

  return matched.length > 0 ? matched : verified;
}

export interface SchemeMatchResult {
  scheme: SchemeRecord;
  matchedConditions: string[];
  unknownConditions: string[];
  notSatisfiedConditions: string[];
  score: number;
}

export interface EligibilityEvaluationResult {
  matched: SchemeMatchResult[];
  notMatched: Array<{
    name: string;
    slug: string;
    reasons: string[];
  }>;
}

export async function matchVerifiedSchemesForProfile(
  profile: EligibilityProfileInput
): Promise<SchemeMatchResult[]> {
  const evaluated = await evaluateVerifiedSchemesForProfile(profile);
  return evaluated.matched;
}

export async function evaluateVerifiedSchemesForProfile(
  profile: EligibilityProfileInput
): Promise<EligibilityEvaluationResult> {
  const verifiedSchemes = await getVerifiedSchemes();
  const matched: SchemeMatchResult[] = [];
  const notMatched: Array<{ name: string; slug: string; reasons: string[] }> = [];

  for (const scheme of verifiedSchemes) {
    const rules = scheme.eligibility_rules;
    const matchedConditions: string[] = [];
    const unknownConditions: string[] = [];
    const notSatisfiedConditions: string[] = [];
    const exclusionReasons: string[] = [];
    let score = 0;

    // 1. State / UT check
    if (rules.states && rules.states.length > 0) {
      if (rules.states.includes('All India')) {
        matchedConditions.push(`Coverage: Available across India (includes ${profile.state}).`);
        score += 1;
      } else if (
        rules.states.some((s) => s.toLowerCase() === profile.state.toLowerCase())
      ) {
        matchedConditions.push(`Coverage: Specifically applicable to residents of ${profile.state}.`);
        score += 3;
      } else {
        exclusionReasons.push(
          `Not Satisfied: Restricted to ${rules.states.join(', ')} (selected: ${profile.state}).`
        );
      }
    } else {
      unknownConditions.push('Unknown: State-specific applicability is not specified in rules.');
    }

    // 2. Student status check
    const isStudent = profile.studentStatus === 'Yes (School / College Student)';
    if (rules.student_required === true) {
      if (isStudent) {
        matchedConditions.push('Student Status: Matches current school/college enrolment requirement.');
        score += 3;
      } else {
        exclusionReasons.push('Not Satisfied: Requires applicant to be a currently enrolled student.');
      }
    } else if (rules.student_required === false && isStudent) {
      notSatisfiedConditions.push(
        'Check Required: Typically intended for non-student applicants (check official guidelines if applying alongside studies).'
      );
    }

    // 3. Age group check
    if (rules.age_groups && rules.age_groups.length > 0) {
      if (rules.age_groups.includes(profile.ageGroup)) {
        matchedConditions.push(`Age Group: ${profile.ageGroup} falls within the scheme's notified age range.`);
        score += 2;
      } else {
        exclusionReasons.push(
          `Not Satisfied: Age group ${profile.ageGroup} is outside the notified range (${rules.age_groups.join(', ')}).`
        );
      }
    } else {
      unknownConditions.push('Unknown: Age criteria must be confirmed on the official portal.');
    }

    // 4. Occupation check
    if (rules.occupations && rules.occupations.length > 0) {
      if (rules.occupations.includes(profile.occupation)) {
        matchedConditions.push(`Occupation: "${profile.occupation}" aligns with target beneficiaries.`);
        score += 3;
      } else if (isStudent && rules.occupations.includes('Student')) {
        matchedConditions.push('Occupation / Status: Enrolled student aligns with target beneficiaries.');
        score += 2;
      } else if (scheme.slug === 'pm-kisan-samman-nidhi' || scheme.slug === 'pm-svanidhi') {
        exclusionReasons.push(
          `Not Satisfied: Specifically limited to ${scheme.target_audience} (selected occupation: ${profile.occupation}).`
        );
      } else {
        notSatisfiedConditions.push(
          `Not Matched Directly: Primary target occupations list ${rules.occupations.slice(0, 3).join(', ')}.`
        );
      }
    } else {
      unknownConditions.push('Unknown: Occupation eligibility was not specified in rule metadata.');
    }

    // 5. Income range check
    if (rules.income_ranges && rules.income_ranges.length > 0) {
      if (rules.income_ranges.includes(profile.incomeRange)) {
        matchedConditions.push(`Income Range: Reported income (${profile.incomeRange}) fits typical guideline brackets.`);
        score += 2;
      } else {
        notSatisfiedConditions.push(
          `Not Satisfied / Verify Limit: Selected income (${profile.incomeRange}) may exceed standard ceilings; confirm exact limits on the official portal.`
        );
      }
    } else {
      unknownConditions.push('Unknown: Exact income limit depends on sub-scheme or state circular.');
    }

    // 6. Voluntary beneficiary category check
    if (rules.beneficiary_categories && rules.beneficiary_categories.length > 0) {
      if (profile.beneficiaryCategory && profile.beneficiaryCategory !== 'Prefer not to say') {
        if (rules.beneficiary_categories.includes(profile.beneficiaryCategory)) {
          matchedConditions.push(
            `Beneficiary Category: Voluntary selection (${profile.beneficiaryCategory}) aligns with listed beneficiary groups.`
          );
          score += 2;
        } else if (scheme.slug === 'stand-up-india') {
          exclusionReasons.push(
            `Not Satisfied: Restricted strictly to SC, ST, and/or Women entrepreneurs (selected: ${profile.beneficiaryCategory}).`
          );
        } else {
          notSatisfiedConditions.push(
            `Check Category Rules: Selected category (${profile.beneficiaryCategory}) may have different sub-scheme terms; confirm on official portal.`
          );
        }
      } else {
        unknownConditions.push(
          'Unknown: Beneficiary category was not provided (optional); eligibility for reserved or priority sub-schemes cannot be checked here.'
        );
      }
    }

    // Explicit scheme-specific uncollected verification conditions (never invent)
    unknownConditions.push(
      'Unknown: Field-level records (e.g., landholding record, SECC 2011 listing, academic marksheet, or official income certificate) are not collected by SchemeSaathi and require authority verification.'
    );
    if (rules.summary_note) {
      unknownConditions.push(`Scheme Note: ${rules.summary_note}`);
    }

    if (exclusionReasons.length === 0 && score >= 4) {
      matched.push({
        scheme,
        matchedConditions,
        unknownConditions,
        notSatisfiedConditions,
        score,
      });
    } else {
      notMatched.push({
        name: scheme.name,
        slug: scheme.slug,
        reasons:
          exclusionReasons.length > 0
            ? exclusionReasons
            : ['Did not meet enough matching criteria for your selected profile.'],
      });
    }
  }

  return {
    matched: matched.sort((a, b) => b.score - a.score),
    notMatched,
  };
}

