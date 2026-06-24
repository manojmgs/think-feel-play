/**
 * consentManagement — ongoing (post-FTUE) consent updates from the parent dashboard.
 *
 * GDPR Art. 7(3): withdrawing consent must be as easy as giving it. This service
 * persists optional-consent changes to the CLOUD (canonical `consent_records` +
 * immutable `consent_audit_log` via /api/consent-accept) and mirrors them to the
 * local IndexedDB record, so a dashboard toggle is a real, auditable consent event
 * — not a cosmetic local flag.
 *
 * Pure decision logic lives in @pequemente/compliance; this module only orchestrates
 * the network + local writes.
 *
 * @module services/consent/consentManagement
 */

import { supabase } from '@/lib/supabase';
import { getCurrentConsentVersion } from '@/constants/consent';
import { consentStore } from '@/services/storage/consentStore';
import {
  mapFlagsToConsentDecisions,
  buildWithdrawAllOptionalDecisions,
  type ConsentDecision,
  type OptionalConsentFlags,
} from '@pequemente/compliance';

const CONSENT_ENDPOINT = '/api/consent-accept';

async function resolveAccessToken(): Promise<string> {
  const { data, error } = await supabase.auth.getSession();
  const token = data?.session?.access_token ?? null;
  if (error || !token) {
    throw new Error('Not authenticated — cannot update consent');
  }
  return token;
}

async function postConsentDecision(
  decision: ConsentDecision,
  locale: string,
  token: string,
): Promise<void> {
  const response = await fetch(CONSENT_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    credentials: 'same-origin',
    body: JSON.stringify({
      consent_type: decision.consent_type,
      persona_role: 'parent',
      accepted: decision.accepted,
      given_in_ftue: false,
      consent_version: getCurrentConsentVersion(),
      locale,
      user_agent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
    }),
  });
  if (!response.ok) {
    throw new Error(`Consent update failed for ${decision.consent_type} (status ${response.status})`);
  }
}

async function mirrorLocalConsent(flags: OptionalConsentFlags): Promise<void> {
  const existing = await consentStore.load();
  if (!existing) return;
  await consentStore.save({
    ...existing,
    analyticsEnabled: flags.analytics,
    aiInsightsEnabled: flags.aiInsights,
    marketingEmail: flags.marketingEmail,
    schoolSharing: flags.schoolSharing,
  });
}

/** Persist a parent's optional-consent toggle state to cloud + local. */
export async function applyOptionalConsent(
  flags: OptionalConsentFlags,
  locale: string,
): Promise<void> {
  const token = await resolveAccessToken();
  for (const decision of mapFlagsToConsentDecisions(flags)) {
    await postConsentDecision(decision, locale, token);
  }
  await mirrorLocalConsent(flags);
}

/** One-click withdrawal of ALL optional consent (GDPR Art. 7(3)). */
export async function withdrawAllOptionalConsent(locale: string): Promise<void> {
  const token = await resolveAccessToken();
  for (const decision of buildWithdrawAllOptionalDecisions()) {
    await postConsentDecision(decision, locale, token);
  }
  await consentStore.withdraw();
}
