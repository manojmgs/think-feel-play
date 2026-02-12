// Replace file contents with a small fetch-based client to avoid ApiClient shape mismatches.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

async function getIdToken(): Promise<string | null> {
  try {
    const { auth } = await import('@/config/firebase');
    const user = auth.currentUser;
    if (!user) return null;
    return await user.getIdToken();
  } catch {
    return null;
  }
}

async function authedRequest<T>(path: string, options: { method: string; body?: unknown } ): Promise<{ data: T | null; error: string | null; status: number }> {
  const token = await getIdToken();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    return { data: null, error: json.message || json.error || 'Request failed', status: res.status };
  }
  return { data: json as T, error: null, status: res.status };
}

export type SecurityQuestionDraft = { question: Record<string, string>; answer: string };

export async function setParentPinOnServer(pin: string) {
  return authedRequest('/parent/pin', { method: 'POST', body: { pin } });
}

export async function getParentPinStatusFromServer() {
  return authedRequest<{ isPinSet: boolean; pinSetAt: string | null; message?: string }>('/parent/pin/status', { method: 'GET' });
}

export async function setSecurityQuestionsOnServer(qa: SecurityQuestionDraft[]) {
  return authedRequest<{ success: true; count: number }>('/parent/pin/security-questions', {
    method: 'POST',
    body: {
      questions: qa.map((q) => ({ question_i18n: q.question, answer: q.answer })),
    },
  });
}

export async function getSecurityQuestionsFromServer(params: { language: string }) {
  return authedRequest<{ questions: Array<{ id: number; question: string }> }>(
    `/parent/pin/security-questions?language=${encodeURIComponent(params.language)}`,
    { method: 'GET' }
  );
}

export async function verifySecurityAnswersOnServer(params: { answers: Array<{ id: number; answer: string }> }) {
  // Legacy endpoint removed; callers should use recovery-session verify.
  return authedRequest('/parent/pin/recovery/security-questions/verify', { method: 'POST', body: params });
}

export async function clearSecurityQuestionsOnServer() {
  return authedRequest<{ success: true }>('/parent/pin/security-questions', { method: 'DELETE' });
}
