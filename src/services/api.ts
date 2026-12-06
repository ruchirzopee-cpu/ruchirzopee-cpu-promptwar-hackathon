import type {
  EligibilityAIResponse,
  SchemeRecord,
  StructuredAIResponse,
} from '../types/scheme';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    ...options,
  });

  const payload = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(payload.error || `Request failed with status ${response.status}`);
  }
  return payload;
}

export async function fetchSchemes(filters?: {
  search?: string;
  category?: string;
  governmentLevel?: string;
  state?: string;
}): Promise<SchemeRecord[]> {
  const params = new URLSearchParams();
  if (filters?.search) params.set('search', filters.search);
  if (filters?.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters?.governmentLevel && filters.governmentLevel !== 'All') {
    params.set('governmentLevel', filters.governmentLevel);
  }
  if (filters?.state && filters.state !== 'All') params.set('state', filters.state);

  const query = params.toString();
  const data = await requestJson<{ schemes: SchemeRecord[] }>(
    `/api/schemes${query ? `?${query}` : ''}`
  );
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
