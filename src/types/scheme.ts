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
  benefits: string[];
  required_documents: string[];
  application_steps: string[];
  official_source_url: string;
  official_application_url: string;
  last_verified_at: string;
  verification_status: VerificationStatus;
  scheme_status?: SchemeStatus;
  status_note?: string;
  available_languages?: string[];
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

export interface EligibilityMatchedRecord {
  scheme: SchemeRecord;
  matchedConditions: string[];
  missingOrCheckPoints: string[];
}

export interface EligibilityAIResponse extends StructuredAIResponse {
  matched_records: EligibilityMatchedRecord[];
}

export interface RuleBasedEligibilityMatch {
  scheme: SchemeRecord;
  matchedConditions: string[];
  unknownConditions: string[];
  notSatisfiedConditions: string[];
  score: number;
}

export interface RuleBasedEligibilityResponse {
  matched: RuleBasedEligibilityMatch[];
  notMatched: Array<{
    name: string;
    slug: string;
    reasons: string[];
  }>;
  totalEvaluated?: number;
  disclaimer: string;
}
