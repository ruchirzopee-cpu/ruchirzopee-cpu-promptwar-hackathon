export type SchemeCategory =
  | 'Education and scholarships'
  | 'Agriculture and farmers'
  | 'Women and child development'
  | 'Health and wellness'
  | 'Housing and shelter'
  | 'Employment and skill development'
  | 'Business and entrepreneurship'
  | 'Banking, financial services and insurance'
  | 'Social welfare and empowerment'
  | 'SC/ST/OBC and minority welfare'
  | 'Disability assistance'
  | 'Senior citizen welfare'
  | 'Rural development'
  | 'Sports and culture'
  | 'Transport and infrastructure';

export type GovernmentLevel = 'Central' | 'State' | 'UT';

export type VerificationStatus = 'verified' | 'unverified';

export type SchemeStatus = 'active' | 'discontinued' | 'expired' | 'temporarily_closed';

export interface EligibilityRules {
  age_groups?: string[];
  states?: string[];
  occupations?: string[];
  student_required?: boolean | null;
  income_ranges?: string[];
  beneficiary_categories?: string[];
  strict_occupation?: boolean;
  strict_category?: boolean;
  required_categories?: string[];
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
  scheme_status: SchemeStatus;
  status_note?: string;
  available_languages: string[];
  unavailable_fields?: string[];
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
