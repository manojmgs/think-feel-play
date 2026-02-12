const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

export interface ParentCheckResult {
  exists: boolean;
  source?: 'user' | 'pending' | 'firebase' | 'firestore' | 'none';
  userId?: number | null;
  hasPendingConsent?: boolean;
}

export async function checkParentExists(params: { email?: string; phone?: string }): Promise<ParentCheckResult> {
  const qp = new URLSearchParams();
  if (params.email) qp.set('email', params.email);
  if (params.phone) qp.set('phone', params.phone);
  const url = `${API_BASE}/parent/check?${qp.toString()}`;

  try {
    const res = await fetch(url, { method: 'GET' });
    if (!res.ok) {
      console.warn('[parentService] checkParentExists response not ok', res.status);
      return { exists: false, source: 'none', hasPendingConsent: false };
    }
    const json = await res.json();
    return {
      exists: !!json.exists,
      source: json.source,
      userId: json.userId ?? null,
      hasPendingConsent: !!json.hasPendingConsent,
    };
  } catch (err) {
    console.warn('[parentService] checkParentExists failed', err);
    return { exists: false, source: 'none', hasPendingConsent: false };
  }
}
