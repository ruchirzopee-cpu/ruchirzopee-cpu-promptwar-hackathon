import { env } from '../config/env.ts';
import { VERIFIED_SCHEMES } from '../data/verifiedSchemes.ts';
import { isValidHttpUrl } from '../middleware/security.ts';
import type {
  EligibilityProfileInput,
  SchemeCategory,
  SchemeRecord,
} from '../types.ts';

export const SCHEME_CATEGORIES_LIST: SchemeCategory[] = [
  'Education and scholarships',
  'Agriculture and farmers',
  'Women and child development',
  'Health and wellness',
  'Housing and shelter',
  'Employment and skill development',
  'Business and entrepreneurship',
  'Banking, financial services and insurance',
  'Social welfare and empowerment',
  'SC/ST/OBC and minority welfare',
  'Disability assistance',
  'Senior citizen welfare',
  'Rural development',
  'Sports and culture',
  'Transport and infrastructure',
];

const LEGACY_CATEGORY_MAP: Record<string, SchemeCategory> = {
  education: 'Education and scholarships',
  agriculture: 'Agriculture and farmers',
  'women empowerment': 'Women and child development',
  healthcare: 'Health and wellness',
  housing: 'Housing and shelter',
  employment: 'Employment and skill development',
  business: 'Business and entrepreneurship',
  'social welfare': 'Social welfare and empowerment',
};

export function normalizeCategory(input?: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed || trimmed === 'All') return 'All';
  const mapped = LEGACY_CATEGORY_MAP[trimmed.toLowerCase()];
  if (mapped) return mapped;
  const exact = SCHEME_CATEGORIES_LIST.find(
    (c) => c.toLowerCase() === trimmed.toLowerCase()
  );
  return exact || trimmed;
}

export interface DirectoryStats {
  totalSchemes: number;
  totalVerifiedSchemes: number;
  totalActiveSchemes: number;
  totalDiscontinuedSchemes: number;
  categoryCounts: Record<string, number>;
  levelCounts: Record<string, number>;
  stateCounts: Record<string, number>;
}

interface IndexedScheme {
  scheme: SchemeRecord;
  nameLower: string;
  searchText: string;
  audienceText: string;
  verifiedTimestamp: number;
}

let cachedSupabaseSchemes: { data: SchemeRecord[]; fetchedAt: number } | null = null;
let cachedIndex: {
  sourceRef: SchemeRecord[];
  items: IndexedScheme[];
  stats: DirectoryStats;
} | null = null;
const CACHE_TTL_MS = 60 * 1000;
const MAX_VERIFICATION_AGE_DAYS = 180;

export function annotateSchemeFreshness(scheme: SchemeRecord): SchemeRecord {
  const normalized: SchemeRecord = {
    ...scheme,
    category: normalizeCategory(scheme.category) as SchemeCategory,
    scheme_status: scheme.scheme_status || 'active',
    available_languages:
      scheme.available_languages && scheme.available_languages.length > 0
        ? scheme.available_languages
        : ['English', 'Hindi'],
  };

  if (normalized.verification_status !== 'verified') {
    return {
      ...normalized,
      needs_reverification: true,
      reverification_reason: 'Record is currently unverified or demonstration data.',
    };
  }

  const parsedMs = Date.parse(normalized.last_verified_at);
  if (!Number.isFinite(parsedMs)) {
    return {
      ...normalized,
      needs_reverification: true,
      reverification_reason: 'Last verified date is missing or invalid.',
    };
  }

  const ageDays = (Date.now() - parsedMs) / (1000 * 60 * 60 * 24);
  if (ageDays > MAX_VERIFICATION_AGE_DAYS) {
    return {
      ...normalized,
      needs_reverification: true,
      reverification_reason: `Verified more than ${MAX_VERIFICATION_AGE_DAYS} days ago; confirm current rules on official portal.`,
    };
  }

  return {
    ...normalized,
    needs_reverification: false,
  };
}

function buildSearchIndex(schemes: SchemeRecord[]): {
  items: IndexedScheme[];
  stats: DirectoryStats;
} {
  const categoryCounts: Record<string, number> = { All: schemes.length };
  for (const cat of SCHEME_CATEGORIES_LIST) {
    categoryCounts[cat] = 0;
  }

  const levelCounts: Record<string, number> = { All: schemes.length, Central: 0, State: 0, UT: 0 };
  const stateCounts: Record<string, number> = {};
  let totalVerifiedSchemes = 0;
  let totalActiveSchemes = 0;
  let totalDiscontinuedSchemes = 0;

  const items: IndexedScheme[] = schemes.map((scheme) => {
    categoryCounts[scheme.category] = (categoryCounts[scheme.category] || 0) + 1;
    levelCounts[scheme.government_level] = (levelCounts[scheme.government_level] || 0) + 1;
    stateCounts[scheme.state] = (stateCounts[scheme.state] || 0) + 1;

    if (scheme.verification_status === 'verified') totalVerifiedSchemes += 1;
    if (scheme.scheme_status === 'active') totalActiveSchemes += 1;
    else totalDiscontinuedSchemes += 1;

    const searchText = [
      scheme.name,
      scheme.slug,
      scheme.description,
      scheme.purpose,
      scheme.category,
      scheme.target_audience,
      scheme.ministry_or_department,
      scheme.state,
      scheme.status_note || '',
      ...scheme.benefits,
      ...scheme.eligibility,
      ...scheme.required_documents,
    ]
      .join(' ')
      .toLowerCase();

    const audienceText = [
      scheme.target_audience,
      scheme.category,
      scheme.description,
      ...(scheme.eligibility_rules.occupations || []),
      ...(scheme.eligibility_rules.beneficiary_categories || []),
    ]
      .join(' ')
      .toLowerCase();

    const ts = Date.parse(scheme.last_verified_at);

    return {
      scheme,
      nameLower: scheme.name.toLowerCase(),
      searchText,
      audienceText,
      verifiedTimestamp: Number.isFinite(ts) ? ts : 0,
    };
  });

  return {
    items,
    stats: {
      totalSchemes: schemes.length,
      totalVerifiedSchemes,
      totalActiveSchemes,
      totalDiscontinuedSchemes,
      categoryCounts,
      levelCounts,
      stateCounts,
    },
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
    const baseUrl = env.supabaseUrl.replace(/\/$/, '');
    const allRows: SchemeRecord[] = [];
    const pageSize = 1000;
    let offset = 0;

    while (true) {
      const endpoint = `${baseUrl}/rest/v1/schemes?select=*&order=name.asc`;
      const response = await fetch(endpoint, {
        headers: {
          apikey: env.supabaseServiceRoleKey,
          Authorization: `Bearer ${env.supabaseServiceRoleKey}`,
          'Content-Type': 'application/json',
          Range: `${offset}-${offset + pageSize - 1}`,
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!response.ok) {
        break;
      }
      const rows = (await response.json()) as SchemeRecord[];
      if (!Array.isArray(rows) || rows.length === 0) {
        break;
      }
      allRows.push(...rows);
      if (rows.length < pageSize) {
        break;
      }
      offset += pageSize;
    }

    if (allRows.length > 0) {
      const normalized = allRows.map(annotateSchemeFreshness);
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
  if (cachedIndex && cachedIndex.sourceRef === VERIFIED_SCHEMES) {
    return cachedIndex.items.map((item) => item.scheme);
  }
  const normalized = VERIFIED_SCHEMES.map(annotateSchemeFreshness);
  const built = buildSearchIndex(normalized);
  cachedIndex = {
    sourceRef: VERIFIED_SCHEMES,
    items: built.items,
    stats: built.stats,
  };
  return normalized;
}

async function getIndexedCatalog(): Promise<{
  items: IndexedScheme[];
  stats: DirectoryStats;
}> {
  const remote = await fetchSchemesFromSupabase();
  if (remote) {
    return buildSearchIndex(remote);
  }
  if (!cachedIndex || cachedIndex.sourceRef !== VERIFIED_SCHEMES) {
    const normalized = VERIFIED_SCHEMES.map(annotateSchemeFreshness);
    const built = buildSearchIndex(normalized);
    cachedIndex = {
      sourceRef: VERIFIED_SCHEMES,
      items: built.items,
      stats: built.stats,
    };
  }
  return {
    items: cachedIndex.items,
    stats: cachedIndex.stats,
  };
}

export async function getDirectoryStats(): Promise<DirectoryStats> {
  const catalog = await getIndexedCatalog();
  return catalog.stats;
}

export async function getVerifiedSchemes(includeInactive = false): Promise<SchemeRecord[]> {
  const all = await getAllSchemes();
  return all.filter((scheme) => {
    const verifiedOk =
      scheme.verification_status === 'verified' && !scheme.needs_reverification;
    if (!verifiedOk) return false;
    if (includeInactive) return true;
    return scheme.scheme_status === 'active';
  });
}

const AUDIENCE_KEYWORDS: Record<string, string[]> = {
  students: ['student', 'scholar', 'school', 'college', 'fellowship', 'diploma', 'iti', 'tuition'],
  farmers: ['farmer', 'agricultural', 'kisan', 'crop', 'irrigation', 'fisher', 'livestock', 'shettale', 'rythu'],
  women: ['women', 'woman', 'girl child', 'girl', 'mother', 'pregnant', 'matru', 'widow', 'mahila', 'ladki', 'kanya', 'lakshmi'],
  entrepreneurs: ['entrepreneur', 'business', 'vendor', 'artisan', 'micro', 'msme', 'startup', 'mudra', 'udyog', 'self-employed'],
  'job seekers': ['job seeker', 'employment', 'graduates', 'career', 'unemployed', 'apprenticeship', 'skill', 'rozgar', 'yuva'],
  'low-income households': ['low-income', 'ews', 'houseless', 'bpl', 'secc', 'vulnerable', 'antyodaya', 'ration'],
  'senior citizens': ['senior', 'pension', 'elderly', '60+', 'old age', 'vayoshri', 'teerth'],
  'sc/st/obc & minority': ['sc', 'st', 'obc', 'scheduled caste', 'scheduled tribe', 'tribal', 'minority', 'backward', 'bc', 'vjnt'],
  'persons with disabilities': ['disability', 'disabled', 'divyang', 'pwd', 'udid', 'assistive'],
  'rural households': ['rural', 'gramin', 'village', 'panchayat', 'lpg', 'sanitation', 'jal jeevan', 'svamitva'],
  'children & youth': ['child', 'children', 'youth', 'orphan', 'adolescent', 'khelo', 'athlete', 'sport'],
};

export interface SchemeListFilters {
  search?: string;
  category?: string;
  governmentLevel?: string;
  state?: string;
  targetAudience?: string;
  status?: string;
  sort?: string;
}

export async function listSchemes(filters: SchemeListFilters): Promise<SchemeRecord[]> {
  const { items } = await getIndexedCatalog();
  const q = (filters.search || '').trim().toLowerCase();
  const category = normalizeCategory(filters.category);
  const level = (filters.governmentLevel || '').trim();
  const state = (filters.state || '').trim();
  const audience = (filters.targetAudience || '').trim().toLowerCase();
  const status = (filters.status || '').trim().toLowerCase();
  const sort = (filters.sort || 'name-asc').trim().toLowerCase();

  const queryTerms = q ? q.split(/\s+/).filter(Boolean) : [];

  const matched = items.filter((entry) => {
    const { scheme } = entry;

    if (category && category !== 'All' && scheme.category !== category) {
      return false;
    }
    if (level && level !== 'All' && scheme.government_level !== level) {
      return false;
    }
    if (state && state !== 'All') {
      const stateLower = state.toLowerCase();
      const schemeStateLower = scheme.state.toLowerCase();
      if (schemeStateLower !== stateLower && scheme.state !== 'All India') {
        return false;
      }
    }
    if (status && status !== 'all') {
      if (status === 'active' && scheme.scheme_status !== 'active') {
        return false;
      }
      if (status === 'discontinued' && scheme.scheme_status === 'active') {
        return false;
      }
    }
    if (audience && audience !== 'all') {
      const terms = AUDIENCE_KEYWORDS[audience] || [audience];
      if (!terms.some((term) => entry.audienceText.includes(term))) {
        return false;
      }
    }
    if (queryTerms.length > 0) {
      if (entry.searchText.includes(q)) return true;
      return queryTerms.every((term) => entry.searchText.includes(term));
    }
    return true;
  });

  if (sort === 'name-desc') {
    matched.sort((a, b) => b.nameLower.localeCompare(a.nameLower));
  } else if (sort === 'verified-desc') {
    matched.sort(
      (a, b) =>
        b.verifiedTimestamp - a.verifiedTimestamp ||
        a.nameLower.localeCompare(b.nameLower)
    );
  } else if (sort === 'relevance' && queryTerms.length > 0) {
    matched.sort((a, b) => {
      const scoreEntry = (e: IndexedScheme) => {
        let s = 0;
        if (e.nameLower.includes(q)) s += 10;
        for (const t of queryTerms) {
          if (e.nameLower.includes(t)) s += 4;
          else if (e.searchText.includes(t)) s += 1;
        }
        return s;
      };
      return scoreEntry(b) - scoreEntry(a) || a.nameLower.localeCompare(b.nameLower);
    });
  } else {
    // Default & 'name-asc': alphabetical A -> Z
    matched.sort((a, b) => a.nameLower.localeCompare(b.nameLower));
  }

  return matched.map((entry) => entry.scheme);
}

export async function listSchemesWithMetadata(filters: SchemeListFilters): Promise<{
  schemes: SchemeRecord[];
  stats: DirectoryStats;
}> {
  const [schemes, stats] = await Promise.all([listSchemes(filters), getDirectoryStats()]);
  return { schemes, stats };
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
    mapped: ['education', 'scholarship', 'student', 'college', 'school', 'nsp', 'mahadbt', 'fellowship'],
  },
  {
    stems: [
      'किसान', 'शेतकर', 'कृषि', 'शेती', 'फसल', 'खेत', 'सिंच',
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
    mapped: ['agriculture', 'farmer', 'kisan', 'landholding', 'crop', 'irrigation', 'soil'],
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
    mapped: ['housing', 'awas', 'pmay', 'pucca', 'home', 'house', 'shelter'],
  },
  {
    stems: [
      'महिला', 'स्त्री', 'बेटी', 'मातृ', 'गर्भवती', 'मुलगी', 'नारी', 'बहन', 'बहीण',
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
    mapped: ['women', 'woman', 'girl', 'matru', 'sukanya', 'maternity', 'ladki', 'lakhpati'],
  },
  {
    stems: [
      'स्वास्थ्य', 'आरोग्य', 'चिकित्सा', 'अस्पताल', 'दवा', 'इलाज',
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
    mapped: ['health', 'wellness', 'hospital', 'ayushman', 'pmjay', 'medical', 'mjpjay', 'aushadhi'],
  },
  {
    stems: [
      'व्यापार', 'व्यवसाय', 'ऋण', 'कर्ज', 'लोन', 'उद्यम', 'दुकान', 'स्टार्टअप',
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
    mapped: ['business', 'entrepreneurship', 'mudra', 'loan', 'vendor', 'svanidhi', 'stand-up', 'startup', 'msme'],
  },
  {
    stems: [
      'रोजगार', 'नौकरी', 'करियर', 'बेरोजगार', 'कौशल',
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
    mapped: ['employment', 'skill', 'job', 'career', 'ncs', 'unemployed', 'apprenticeship', 'kaushal'],
  },
  {
    stems: [
      'पेंशन', 'पेन्शन', 'वृद्ध', 'बुजुर्ग', 'वरिष्ठ', 'कल्याण', 'बीमा', 'बैंक',
      'পেনশন', 'পেন্সন', 'বয়স্ক', 'বীমা',
      'પેન્શન', 'વીમો',
      'ஓய்வூதியம்', 'முதியோர்', 'காப்பீடு',
      'పెన్షన్', 'పింఛను', 'బీమా',
      'ಪಿಂಚಣಿ', 'ವಿಮೆ',
      'പെൻഷൻ', 'ഇൻഷുറൻസ്',
      'ପେନସନ', 'ବୀମା',
      'ਪੈਨਸ਼ਨ', 'ਬੀਮਾ',
      'پنشن', 'پینشن', 'بیمہ',
    ],
    mapped: ['pension', 'senior', 'elderly', 'apy', 'insurance', 'banking', 'bima', 'jan dhan', 'vaya'],
  },
  {
    stems: [
      'दिव्यांग', 'विकलांग', 'প্রতিবন্ধী', 'દિવ્યાંગ', 'மாற்றுத்திறனாளி', 'దివ్యాంగ', 'ದಿವ್ಯಾಂಗ', 'ഭിന്നശേഷി', 'معذور',
    ],
    mapped: ['disability', 'divyang', 'pwd', 'udid', 'adip', 'assistive'],
  },
  {
    stems: [
      'अनुसूचित', 'जनजाति', 'आदिवासी', 'अल्पसंख्यक', 'पिछड़ा', 'दलित', 'தலித்', 'பழங்குடியினர்', 'اقلیت',
    ],
    mapped: ['sc', 'st', 'obc', 'minority', 'tribal', 'backward', 'ambedkar', 'shreshta', 'swadhar'],
  },
  {
    stems: [
      'ग्रामीण', 'पंचायत', 'गांव', 'ગામ', 'கிராம', 'గ్రామీణ', 'ಗ್ರಾಮೀಣ', 'പഞ്ചായത്ത്', 'دیہی',
    ],
    mapped: ['rural', 'gramin', 'mgnrega', 'panchayat', 'village', 'jal jeevan', 'svamitva'],
  },
  {
    stems: [
      'खेल', 'खिलाड़ी', 'संस्कृति', 'कला', 'விளையாட்டு', 'క్రీడలు', 'ಕ್ರೀಡೆ', 'കായിക', 'کھیل',
    ],
    mapped: ['sports', 'culture', 'khelo', 'athlete', 'artist', 'fellowship'],
  },
  {
    stems: [
      'परिवहन', 'बस', 'यातायात', 'सड़क', 'इलेक्ट्रिक', 'மெட்ரோ', 'రవాణా', 'ಸಾರಿಗೆ', 'ഗതാഗതം', 'ٹرانسپورٹ',
    ],
    mapped: ['transport', 'infrastructure', 'bus', 'electric', 'vehicle', 'pm-ebus', 'shakti', 'fame'],
  },
];

const SYNONYM_MAP: Record<string, string[]> = {
  scholarship: ['education', 'student', 'college', 'school', 'mahadbt', 'nsp', 'fellowship'],
  scholarships: ['education', 'student', 'college', 'school', 'mahadbt', 'nsp', 'fellowship'],
  student: ['education', 'scholarship', 'college', 'school', 'loan', 'bscc'],
  students: ['education', 'scholarship', 'college', 'school', 'loan', 'bscc'],
  college: ['education', 'scholarship', 'post-matric', 'mahadbt', 'vidyalaxmi'],
  engineering: ['education', 'scholarship', 'technical', 'mahadbt', 'pragati'],
  farmer: ['agriculture', 'kisan', 'landholding', 'rural', 'fasal', 'shettale', 'namo', 'rythu'],
  farmers: ['agriculture', 'kisan', 'landholding', 'rural', 'fasal', 'shettale', 'namo', 'rythu'],
  farming: ['agriculture', 'kisan', 'crop', 'irrigation', 'organic', 'soil'],
  housing: ['awas', 'pmay', 'pucca', 'home', 'house', 'ramai', 'shabari', 'life'],
  house: ['awas', 'pmay', 'housing', 'ramai', 'life'],
  women: ['woman', 'girl', 'matru', 'sukanya', 'maternity', 'stand-up', 'ladki', 'lakhpati', 'shakti', 'lakshmir', 'subhadra'],
  woman: ['women', 'girl', 'matru', 'sukanya', 'maternity', 'ladki', 'subhadra'],
  girl: ['women', 'sukanya', 'kanyashree', 'lek ladki', 'vahli dikri', 'kanya sumangala', 'ladli'],
  health: ['health', 'wellness', 'hospital', 'ayushman', 'pmjay', 'medical', 'mjpjay', 'aushadhi', 'tb'],
  medical: ['health', 'hospital', 'ayushman', 'mjpjay', 'medicine', 'aushadhi'],
  business: ['mudra', 'loan', 'entrepreneur', 'vendor', 'svanidhi', 'stand-up', 'startup', 'pmegp', 'msme', 'vishwakarma'],
  loan: ['mudra', 'svanidhi', 'stand-up', 'credit', 'business', 'vidyalaxmi', 'bscc', 'annasaheb'],
  job: ['employment', 'career', 'ncs', 'unemployed', 'skill', 'internship', 'apprenticeship', 'cmykpy'],
  jobs: ['employment', 'career', 'ncs', 'skill', 'internship', 'apprenticeship'],
  skill: ['employment', 'kaushal', 'pmkvy', 'ddu-gky', 'apprenticeship', 'training'],
  pension: ['apy', 'atal', 'social welfare', 'retirement', 'senior', 'shravan bal', 'ignoaps', 'maandhan'],
  senior: ['senior citizen', 'elderly', 'pension', 'vayoshri', 'teerth', 'shravan bal', '70+'],
  elderly: ['senior citizen', 'pension', 'vayoshri', 'ignoaps', '70+'],
  disability: ['divyang', 'pwd', 'udid', 'adip', 'sugamya', 'niramaya', 'ignpdps'],
  divyang: ['disability', 'pwd', 'udid', 'adip', 'niramaya'],
  bank: ['banking', 'financial', 'jan dhan', 'pmjdy', 'insurance', 'bima', 'sukanya'],
  insurance: ['banking', 'pmjjby', 'pmsby', 'fasal bima', 'pmfby', 'ayushman', 'dayalu'],
  rural: ['gramin', 'mgnrega', 'jal jeevan', 'svamitva', 'panchayat', 'sansad', 'rurban', 'deepam'],
  sports: ['khelo', 'athlete', 'culture', 'artist', 'target olympic'],
  culture: ['sports', 'artist', 'fellowship', 'scholarship', 'heritage'],
  transport: ['infrastructure', 'bus', 'shakti', 'pm-ebus', 'fame', 'e-drive', 'fastag', 'mumkin'],
  discontinued: ['discontinued', 'expired', 'closed', 'padho pardesh', 'maulana azad', 'nai udaan', 'fame'],
  maharashtra: ['mahadbt', 'ladki bahin', 'namo shetkari', 'mjpjay', 'ramai', 'shabari', 'shravan bal', 'annasaheb', 'cmykpy'],
};

/**
 * Retrieves the most relevant verified scheme records for a natural-language user question
 * in English or any scheduled Indian language before generating an AI response.
 * Evaluates active verified schemes first, and includes matching discontinued records only if
 * explicitly matched so the assistant can inform citizens about closed schemes accurately.
 */
export async function retrieveRelevantVerifiedSchemes(
  query: string,
  maxResults = 8
): Promise<SchemeRecord[]> {
  const allVerified = await getVerifiedSchemes(true);
  const activeVerified = allVerified.filter((s) => s.scheme_status === 'active');

  const q = query.toLowerCase();
  const tokens = q
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  const expandedTerms = new Set<string>(tokens);
  for (const t of tokens) {
    const mapped = SYNONYM_MAP[t];
    if (mapped) {
      for (const m of mapped) expandedTerms.add(m);
    }
  }

  for (const entry of MULTILINGUAL_STEMS) {
    if (entry.stems.some((stem) => q.includes(stem))) {
      for (const m of entry.mapped) expandedTerms.add(m);
    }
  }

  const scoreScheme = (scheme: SchemeRecord) => {
    const searchable = [
      scheme.name,
      scheme.slug,
      scheme.category,
      scheme.description,
      scheme.purpose,
      scheme.target_audience,
      scheme.state,
      scheme.ministry_or_department,
      ...scheme.benefits,
      ...scheme.eligibility,
    ]
      .join(' ')
      .toLowerCase();

    let score = 0;
    const nameLower = scheme.name.toLowerCase();
    const catLower = scheme.category.toLowerCase();
    const stateLower = scheme.state.toLowerCase();

    if (q.length >= 4 && nameLower.includes(q)) {
      score += 12;
    }

    for (const term of expandedTerms) {
      if (searchable.includes(term)) {
        score += 1;
        if (nameLower.includes(term) || catLower.includes(term)) {
          score += 3;
        }
        if (stateLower !== 'all india' && stateLower.includes(term)) {
          score += 4;
        }
      }
    }

    // Prefer active schemes unless user specifically matched a discontinued scheme name
    if (scheme.scheme_status !== 'active' && score < 6) {
      return 0;
    }

    return score;
  };

  const scored = allVerified
    .map((scheme) => ({ scheme, score: scoreScheme(scheme) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxResults)
    .map((item) => item.scheme);

  return scored.length > 0 ? scored : activeVerified.slice(0, maxResults);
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
  totalEvaluated: number;
}

export async function matchVerifiedSchemesForProfile(
  profile: EligibilityProfileInput
): Promise<SchemeMatchResult[]> {
  const evaluated = await evaluateVerifiedSchemesForProfile(profile);
  return evaluated.matched;
}

const CASTE_CONFLICT_CATEGORIES = new Set(['SC', 'ST', 'OBC', 'Minority']);

export async function evaluateVerifiedSchemesForProfile(
  profile: EligibilityProfileInput
): Promise<EligibilityEvaluationResult> {
  // Strictly evaluate ONLY active & verified schemes
  const activeVerifiedSchemes = await getVerifiedSchemes(false);
  const matched: SchemeMatchResult[] = [];
  const notMatched: Array<{ name: string; slug: string; reasons: string[] }> = [];

  const isStudent = profile.studentStatus === 'Yes (School / College Student)';

  for (const scheme of activeVerifiedSchemes) {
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
        score += 4;
      } else {
        exclusionReasons.push(
          `Not Satisfied: Restricted to ${rules.states.join(', ')} (selected: ${profile.state}).`
        );
      }
    } else {
      unknownConditions.push('Unknown: State-specific applicability is not specified in rules.');
    }

    // 2. Student status check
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

    // 4. Occupation check (generic via rules.strict_occupation)
    if (rules.occupations && rules.occupations.length > 0) {
      if (rules.occupations.includes(profile.occupation)) {
        matchedConditions.push(`Occupation: "${profile.occupation}" aligns with target beneficiaries.`);
        score += 3;
      } else if (isStudent && rules.occupations.includes('Student')) {
        matchedConditions.push('Occupation / Status: Enrolled student aligns with target beneficiaries.');
        score += 2;
      } else if (rules.strict_occupation) {
        exclusionReasons.push(
          `Not Satisfied: Restricted strictly to ${scheme.target_audience} (selected occupation: ${profile.occupation}).`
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

    // 6. Voluntary beneficiary category check (never assume qualification from target category alone)
    if (rules.beneficiary_categories && rules.beneficiary_categories.length > 0) {
      const selectedCat = profile.beneficiaryCategory || 'Prefer not to say';
      if (selectedCat !== 'Prefer not to say') {
        if (rules.beneficiary_categories.includes(selectedCat)) {
          matchedConditions.push(
            `Beneficiary Category: Voluntary selection (${selectedCat}) aligns with listed beneficiary groups.`
          );
          score += 2;
        } else if (rules.strict_category && rules.required_categories?.length) {
          const reqs = rules.required_categories;
          const isExplicitGeneralVsReserved =
            selectedCat === 'General' &&
            reqs.every((r) => CASTE_CONFLICT_CATEGORIES.has(r) || r === 'Persons with Disabilities (PwD)');
          const isConflictingCaste =
            CASTE_CONFLICT_CATEGORIES.has(selectedCat) &&
            reqs.every((r) => CASTE_CONFLICT_CATEGORIES.has(r)) &&
            !reqs.includes(selectedCat);

          if (isExplicitGeneralVsReserved || isConflictingCaste) {
            exclusionReasons.push(
              `Not Satisfied: Restricted strictly to ${reqs.join(' / ')} beneficiaries (selected: ${selectedCat}).`
            );
          } else {
            unknownConditions.push(
              `Unknown: Scheme specifically requires ${reqs.join(' / ')} status, which is not confirmed by selecting "${selectedCat}". Confirm eligibility on the official portal.`
            );
          }
        } else {
          notSatisfiedConditions.push(
            `Check Category Rules: Selected category (${selectedCat}) may have different sub-scheme terms; confirm on official portal.`
          );
        }
      } else {
        unknownConditions.push(
          rules.strict_category && rules.required_categories?.length
            ? `Unknown: Scheme applies specifically to ${rules.required_categories.join(' / ')}; beneficiary category was not shared.`
            : 'Unknown: Beneficiary category was not provided (optional); eligibility for reserved or priority sub-schemes cannot be checked here.'
        );
      }
    }

    // Explicit scheme-specific uncollected verification conditions (never invent)
    unknownConditions.push(
      'Unknown: Authority-verified documents and field records (e.g., land records, SECC/ration card listing, income/caste/disability certificate, or Aadhaar e-KYC) are not collected by SchemeSaathi and determine final qualification.'
    );
    if (rules.summary_note) {
      unknownConditions.push(`Scheme Note: ${rules.summary_note}`);
    }
    if (scheme.unavailable_fields && scheme.unavailable_fields.length > 0) {
      unknownConditions.push(
        `Unavailable Public Details: ${scheme.unavailable_fields.join('; ')}`
      );
    }

    if (exclusionReasons.length === 0 && score >= 5) {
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
    matched: matched.sort(
      (a, b) =>
        b.score - a.score || a.scheme.name.localeCompare(b.scheme.name)
    ),
    notMatched,
    totalEvaluated: activeVerifiedSchemes.length,
  };
}
