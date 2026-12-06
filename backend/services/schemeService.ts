import { env } from '../config/env.ts';
import { VERIFIED_SCHEMES } from '../data/verifiedSchemes.ts';
import type { EligibilityProfileInput, SchemeRecord } from '../types.ts';

let cachedSupabaseSchemes: { data: SchemeRecord[]; fetchedAt: number } | null = null;
const CACHE_TTL_MS = 60 * 1000;

async function fetchSchemesFromSupabase(): Promise<SchemeRecord[] | null> {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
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
    });
    if (!response.ok) {
      return null;
    }
    const rows = (await response.json()) as SchemeRecord[];
    if (Array.isArray(rows) && rows.length > 0) {
      cachedSupabaseSchemes = { data: rows, fetchedAt: Date.now() };
      return rows;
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
  return VERIFIED_SCHEMES;
}

export async function getVerifiedSchemes(): Promise<SchemeRecord[]> {
  const all = await getAllSchemes();
  return all.filter((scheme) => scheme.verification_status === 'verified');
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

export interface SchemeMatchResult {
  scheme: SchemeRecord;
  matchedConditions: string[];
  missingOrCheckPoints: string[];
  score: number;
}

export async function matchVerifiedSchemesForProfile(
  profile: EligibilityProfileInput
): Promise<SchemeMatchResult[]> {
  const verifiedSchemes = await getVerifiedSchemes();
  const matches: SchemeMatchResult[] = [];

  for (const scheme of verifiedSchemes) {
    const rules = scheme.eligibility_rules;
    const matchedConditions: string[] = [];
    const missingOrCheckPoints: string[] = [];
    let excluded = false;
    let score = 0;

    // 1. State check
    if (rules.states && rules.states.length > 0) {
      if (rules.states.includes('All India')) {
        matchedConditions.push(`Available across India (includes ${profile.state}).`);
        score += 1;
      } else if (
        rules.states.some((s) => s.toLowerCase() === profile.state.toLowerCase())
      ) {
        matchedConditions.push(`Specifically available for residents of ${profile.state}.`);
        score += 3;
      } else {
        excluded = true;
      }
    }

    // 2. Student status check
    if (rules.student_required === true) {
      if (profile.studentStatus === 'Yes (School / College Student)') {
        matchedConditions.push('Matches your current student status.');
        score += 3;
      } else {
        excluded = true;
      }
    }

    // 3. Age group check
    if (!excluded && rules.age_groups && rules.age_groups.length > 0) {
      if (rules.age_groups.includes(profile.ageGroup)) {
        matchedConditions.push(`Age group (${profile.ageGroup}) aligns with scheme guidelines.`);
        score += 2;
      } else {
        excluded = true;
      }
    }

    // 4. Occupation check
    if (!excluded && rules.occupations && rules.occupations.length > 0) {
      if (rules.occupations.includes(profile.occupation)) {
        matchedConditions.push(`Occupation (${profile.occupation}) aligns with target beneficiaries.`);
        score += 3;
      } else if (
        profile.studentStatus === 'Yes (School / College Student)' &&
        rules.occupations.includes('Student')
      ) {
        matchedConditions.push('Student status aligns with scheme target audience.');
        score += 2;
      } else {
        // Not a primary occupation match; exclude if scheme is occupation-specific like PM-KISAN
        if (scheme.slug === 'pm-kisan-samman-nidhi' || scheme.slug === 'pm-svanidhi') {
          excluded = true;
        }
      }
    }

    // 5. Income range check
    if (!excluded && rules.income_ranges && rules.income_ranges.length > 0) {
      if (rules.income_ranges.includes(profile.incomeRange)) {
        matchedConditions.push(`Reported annual family income (${profile.incomeRange}) fits typical guidelines.`);
        score += 2;
      } else {
        missingOrCheckPoints.push(
          `Confirm exact income ceiling on the official portal (your selected range: ${profile.incomeRange}).`
        );
      }
    }

    // 6. Beneficiary category (voluntary)
    if (!excluded && rules.beneficiary_categories && rules.beneficiary_categories.length > 0) {
      if (profile.beneficiaryCategory && profile.beneficiaryCategory !== 'Prefer not to say') {
        if (rules.beneficiary_categories.includes(profile.beneficiaryCategory)) {
          matchedConditions.push(
            `Voluntary category (${profile.beneficiaryCategory}) matches listed beneficiary groups.`
          );
          score += 2;
        } else if (scheme.slug === 'stand-up-india') {
          excluded = true;
        } else {
          missingOrCheckPoints.push(
            `Verify category-specific provisions for "${profile.beneficiaryCategory}" on the official portal.`
          );
        }
      } else {
        missingOrCheckPoints.push(
          'Beneficiary category was not specified; some sub-schemes depend on SC/ST/OBC/Minority/Women or SECC criteria.'
        );
      }
    }

    if (!excluded && matchedConditions.length > 0 && score >= 4) {
      if (rules.summary_note) {
        missingOrCheckPoints.push(rules.summary_note);
      }
      missingOrCheckPoints.push(
        'Additional documents or local verification (such as land records, SECC listing, or institute verification) must be confirmed with the official authority.'
      );
      matches.push({
        scheme,
        matchedConditions,
        missingOrCheckPoints,
        score,
      });
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 6);
}
