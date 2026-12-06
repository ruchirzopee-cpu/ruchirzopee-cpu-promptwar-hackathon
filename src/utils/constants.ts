import type { GovernmentLevel, SchemeCategory } from '../types/scheme';

export const SCHEME_CATEGORIES: SchemeCategory[] = [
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

export function normalizeCategoryParam(input?: string | null): string {
  const trimmed = (input || '').trim();
  if (!trimmed || trimmed === 'All') return 'All';
  const legacy = LEGACY_CATEGORY_MAP[trimmed.toLowerCase()];
  if (legacy) return legacy;
  const exact = SCHEME_CATEGORIES.find(
    (c) => c.toLowerCase() === trimmed.toLowerCase()
  );
  return exact || 'All';
}

export const GOVERNMENT_LEVELS: GovernmentLevel[] = ['Central', 'State', 'UT'];

export const SORT_OPTIONS: Array<{ value: string; key: 'sortNameAsc' | 'sortNameDesc' | 'sortVerifiedDesc' | 'sortRelevance' }> = [
  { value: 'name-asc', key: 'sortNameAsc' },
  { value: 'name-desc', key: 'sortNameDesc' },
  { value: 'verified-desc', key: 'sortVerifiedDesc' },
  { value: 'relevance', key: 'sortRelevance' },
];

export const TARGET_AUDIENCE_FILTERS: Array<{ value: string; label: string }> = [
  { value: 'All', label: 'All Target Audiences' },
  { value: 'Students', label: 'Students & Scholars' },
  { value: 'Farmers', label: 'Farmers & Rural Cultivators' },
  { value: 'Women', label: 'Women & Mothers' },
  { value: 'Entrepreneurs', label: 'Entrepreneurs & Micro-Businesses' },
  { value: 'Job Seekers', label: 'Job Seekers & Youth' },
  { value: 'Low-Income Households', label: 'Low-Income & EWS Families' },
  { value: 'Senior Citizens', label: 'Senior Citizens & Retirees' },
  { value: 'SC/ST/OBC & Minority', label: 'SC/ST/OBC & Minority Citizens' },
  { value: 'Persons with Disabilities', label: 'Persons with Disabilities (Divyangjan)' },
  { value: 'Rural Households', label: 'Rural & Panchayat Households' },
  { value: 'Children & Youth', label: 'Children, Athletes & Youth' },
];

export const INDIAN_STATES_AND_UTS: string[] = [
  'Andaman & Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const AGE_GROUPS = ['Under 18', '18-25', '26-40', '41-59', '60+'];

export const OCCUPATIONS = [
  'Student',
  'Farmer / Agricultural Worker',
  'Self-Employed / Entrepreneur',
  'Daily Wage / Unorganized Worker',
  'Salaried / Formal Sector',
  'Unemployed / Job Seeker',
  'Homemaker',
  'Senior Citizen / Retired',
];

export const STUDENT_STATUS_OPTIONS = [
  'Yes (School / College Student)',
  'No (Not Currently Enrolled)',
];

export const INCOME_RANGES = [
  'Below ₹2.5 Lakh',
  '₹2.5 Lakh – ₹5 Lakh',
  '₹5 Lakh – ₹8 Lakh',
  'Above ₹8 Lakh',
];

export const BENEFICIARY_CATEGORIES = [
  'Prefer not to say',
  'General',
  'EWS',
  'OBC',
  'SC',
  'ST',
  'Minority',
  'Women',
  'Persons with Disabilities (PwD)',
  'BPL / SECC Listed',
  'Small & Marginal Farmer',
  'Senior Citizen',
];
