export type SchemeCategory =
  | 'Education'
  | 'Agriculture'
  | 'Women Empowerment'
  | 'Healthcare'
  | 'Employment'
  | 'Business'
  | 'Housing'
  | 'Social Welfare';

export type GovernmentLevel = 'Central' | 'State';

export type VerificationStatus = 'verified' | 'unverified';

export interface EligibilityRules {
  age_groups?: string[];
  states?: string[];
  occupations?: string[];
  student_required?: boolean | null;
  income_ranges?: string[];
  beneficiary_categories?: string[];
  summary_note?: string;
}

export interface SchemeRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  purpose: string;
  category: SchemeCategory;
  government_level: GovernmentLevel;
  target_audience: string;
  state: string;
  ministry_or_department: string;
  eligibility: string[];
  eligibility_rules: EligibilityRules;
  benefits: string[];
  required_documents: string[];
  application_steps: string[];
  official_source_url: string;
  official_application_url: string;
  last_verified_at: string;
  verification_status: VerificationStatus;
  needs_reverification?: boolean;
  reverification_reason?: string;
}

export interface StructuredAIResponse {
  short_summary?: string;
  answer: string;
  relevant_schemes: Array<{
    name: string;
    slug?: string;
    official_source_url?: string;
    match_reason?: string;
  }>;
  eligibility_notes: string[];
  missing_information?: string[];
  extracted_documents?: string[];
  application_instructions?: string[];
  explicit_deadlines?: string[];
  source_urls: string[];
  disclaimer: string;
  is_machine_translated?: boolean;
  language?: string;
}

export interface EligibilityProfileInput {
  ageGroup: string;
  state: string;
  occupation: string;
  studentStatus: string;
  incomeRange: string;
  beneficiaryCategory?: string;
  language: string;
}
