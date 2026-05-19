import { ApiClient } from '@/services/api/ApiClient';

export interface ParentCheckResult {
  exists: boolean;
  source?: 'user' | 'pending' | 'legacyAuth' | 'legacyConsentStore' | 'none' | string;
  userId?: number | null;
  hasPendingConsent?: boolean;
}

export async function checkParentExists(params: { email?: string; phone?: string }): Promise<ParentCheckResult> {
  try {
    const res = await ApiClient.parent.check(params);
    if (!res.data) {
      console.warn('[parentService] checkParentExists response not ok', res.status);
      return { exists: false, source: 'none', hasPendingConsent: false };
    }
    return {
      exists: !!res.data.exists,
      source: (res.data as ParentCheckResult).source,
      userId: (res.data as ParentCheckResult).userId ?? null,
      hasPendingConsent: !!(res.data as ParentCheckResult).hasPendingConsent,
    };
  } catch (err) {
    console.warn('[parentService] checkParentExists failed', err);
    return { exists: false, source: 'none', hasPendingConsent: false };
  }
}
