import type {
  EligibilityAIResponse,
  RuleBasedEligibilityResponse,
  SchemeRecord,
  StructuredAIResponse,
} from '../types/scheme';

const API_BASE_URL = (import.meta.env?.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '');

function buildApiUrl(path: string): string {
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl(url), {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      'Unable to connect to the SchemeSaathi backend API. Ensure the backend server is running.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `Backend API returned an unexpected response (${response.status}). Please ensure the Express server is running on port 3000.`
    );
  }

  const payload = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`);
  }
  return payload;
}

export interface SchemeFiltersInput {
  search?: string;
  category?: string;
  governmentLevel?: string;
  state?: string;
  targetAudience?: string;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

export interface DirectoryStatsResponse {
  totalSchemes: number;
  totalVerifiedSchemes: number;
  totalActiveSchemes: number;
  totalDiscontinuedSchemes: number;
  categoryCounts: Record<string, number>;
  levelCounts: Record<string, number>;
  stateCounts: Record<string, number>;
}

export interface PaginatedSchemesResponse {
  schemes: SchemeRecord[];
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
  totalDirectorySchemes?: number;
  totalActiveSchemes?: number;
  totalDiscontinuedSchemes?: number;
  categoryCounts?: Record<string, number>;
}

export async function fetchSchemeStats(): Promise<DirectoryStatsResponse> {
  return requestJson<DirectoryStatsResponse>('/api/schemes/stats');
}

export async function fetchSchemesPaginated(
  filters?: SchemeFiltersInput
): Promise<PaginatedSchemesResponse> {
  const params = new URLSearchParams();
  if (filters?.search) params.set('search', filters.search);
  if (filters?.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters?.governmentLevel && filters.governmentLevel !== 'All') {
    params.set('governmentLevel', filters.governmentLevel);
  }
  if (filters?.state && filters.state !== 'All') params.set('state', filters.state);
  if (filters?.targetAudience && filters.targetAudience !== 'All') {
    params.set('targetAudience', filters.targetAudience);
  }
  if (filters?.status && filters.status !== 'All') params.set('status', filters.status);
  if (filters?.sort) params.set('sort', filters.sort);
  if (filters?.page) params.set('page', String(filters.page));
  if (filters?.limit) params.set('limit', String(filters.limit));

  const query = params.toString();
  return requestJson<PaginatedSchemesResponse>(
    `/api/schemes${query ? `?${query}` : ''}`
  );
}

export async function fetchSchemes(filters?: SchemeFiltersInput): Promise<SchemeRecord[]> {
  const data = await fetchSchemesPaginated(filters);
  return data.schemes;
}

export async function fetchSchemeBySlug(slug: string): Promise<SchemeRecord> {
  const data = await requestJson<{ scheme: SchemeRecord }>(
    `/api/schemes/${encodeURIComponent(slug)}`
  );
  return data.scheme;
}

export async function askAssistant(params: {
  question: string;
  language: string;
  history?: Array<{ role: 'user' | 'assistant'; text: string }>;
}): Promise<StructuredAIResponse> {
  return requestJson<StructuredAIResponse>('/api/ai/chat', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function explainScheme(params: {
  slug: string;
  language: string;
}): Promise<StructuredAIResponse> {
  return requestJson<StructuredAIResponse>('/api/ai/explain-scheme', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function translateSchemeText(params: {
  title: string;
  content: string;
  language: string;
  officialUrls?: string[];
}): Promise<StructuredAIResponse> {
  return requestJson<StructuredAIResponse>('/api/ai/translate', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function simplifyDocument(params: {
  documentText: string;
  language: string;
}): Promise<StructuredAIResponse> {
  return requestJson<StructuredAIResponse>('/api/ai/simplify-document', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function checkEligibilityHelp(params: {
  ageGroup: string;
  state: string;
  occupation: string;
  studentStatus: string;
  incomeRange: string;
  beneficiaryCategory?: string;
  language: string;
}): Promise<EligibilityAIResponse> {
  return requestJson<EligibilityAIResponse>('/api/ai/eligibility-help', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function runRuleBasedEligibilityCheck(params: {
  ageGroup: string;
  state: string;
  occupation: string;
  studentStatus: string;
  incomeRange: string;
  beneficiaryCategory?: string;
}): Promise<RuleBasedEligibilityResponse> {
  return requestJson<RuleBasedEligibilityResponse>('/api/schemes/eligibility-check', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}
