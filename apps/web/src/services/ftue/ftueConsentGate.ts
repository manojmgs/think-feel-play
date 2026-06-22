import { getCurrentConsentVersion } from '@/constants/consent';
import { consentStore, type LayeredConsentRecord } from '@/services/storage/consentStore';
import { supabase } from '@/lib/supabase';

export type FtueConsentPersonaRole = 'parent' | 'kid' | 'teacher';
export type FtueConsentSaveFailureKind = 'cloud' | 'storage';

export interface FtueConsentRecordInput {
  analyticsEnabled: boolean;
  aiInsightsEnabled: boolean;
  isParentGuardian: boolean;
  acceptedAt: string;
  locale: string;
  weeklyReports?: boolean;
  schoolSharing?: boolean;
  marketingEmail?: boolean;
}

export interface FtueConsentAuditPayload {
  consent_type: string;
  persona_role: FtueConsentPersonaRole;
  accepted: boolean;
  given_in_ftue: true;
  consent_version: string;
  accepted_at: string;
  locale: string;
  user_agent: string;
  consent_document_url?: string;
  consent_hash?: string;
}

export interface FtueConsentSaveOptions {
  endpoint?: string;
  fetchImpl?: typeof fetch;
  maxCloudAttempts?: number;
  saveRecord?: (record: LayeredConsentRecord) => Promise<void>;
  /** Resolves the Supabase access token used to authenticate the cloud consent write. */
  getAccessToken?: () => Promise<string | null>;
}

/** Default access-token resolver: reads the current Supabase session JWT. */
async function resolveSupabaseAccessToken(): Promise<string | null> {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session) return null;
    return data.session.access_token ?? null;
  } catch {
    return null;
  }
}

export class FtueConsentSaveError extends Error {
  readonly kind: FtueConsentSaveFailureKind;

  constructor(kind: FtueConsentSaveFailureKind, message: string) {
    super(message);
    this.name = 'FtueConsentSaveError';
    this.kind = kind;
  }
}

export function buildFtueConsentRecord(input: FtueConsentRecordInput): LayeredConsentRecord {
  return {
    consentVersion: getCurrentConsentVersion(),
    essential: true,
    analyticsEnabled: input.analyticsEnabled,
    aiInsightsEnabled: input.aiInsightsEnabled,
    isParentGuardian: input.isParentGuardian,
    acceptedAt: input.acceptedAt,
    locale: input.locale,
    weeklyReports: input.weeklyReports ?? false,
    schoolSharing: input.schoolSharing ?? false,
    marketingEmail: input.marketingEmail ?? false,
  };
}

export function buildFtueConsentAuditPayload(input: {
  acceptedAt: string;
  locale: string;
  consentType?: string;
  personaRole?: FtueConsentPersonaRole;
  userAgent?: string;
}): FtueConsentAuditPayload {
  return {
    consent_type: input.consentType ?? 'privacy_policy',
    persona_role: input.personaRole ?? 'parent',
    accepted: true,
    given_in_ftue: true,
    consent_version: getCurrentConsentVersion(),
    accepted_at: input.acceptedAt,
    locale: input.locale,
    user_agent: input.userAgent ?? getUserAgent(),
  };
}

export async function saveConsentAuditRecordWithRetry(
  payload: FtueConsentAuditPayload,
  options: FtueConsentSaveOptions = {},
): Promise<void> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const endpoint = options.endpoint ?? '/api/consent-accept';
  const maxCloudAttempts = options.maxCloudAttempts ?? 3;
  const getAccessToken = options.getAccessToken ?? resolveSupabaseAccessToken;
  const accessToken = await getAccessToken();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= maxCloudAttempts; attempt += 1) {
    try {
      const response = await fetchImpl(endpoint, {
        method: 'POST',
        headers,
        credentials: 'same-origin',
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        return;
      }

      lastError = new Error(`Consent cloud save failed with status ${response.status}`);
    } catch (error) {
      lastError = error;
    }
  }

  console.warn('[ftueConsentGate] Cloud consent save failed after retries', lastError);
  throw new FtueConsentSaveError('cloud', 'Cloud consent save failed');
}

export async function saveFtueConsentWithDualGate(
  record: LayeredConsentRecord,
  payload: FtueConsentAuditPayload,
  options: FtueConsentSaveOptions = {},
): Promise<void> {
  await saveConsentAuditRecordWithRetry(payload, options);

  const saveRecord = options.saveRecord ?? consentStore.save;
  try {
    await saveRecord(record);
  } catch (error) {
    console.warn('[ftueConsentGate] IndexedDB consent save failed', error);
    throw new FtueConsentSaveError('storage', 'IndexedDB consent save failed');
  }
}

function getUserAgent(): string {
  return typeof navigator === 'undefined' ? '' : navigator.userAgent;
}