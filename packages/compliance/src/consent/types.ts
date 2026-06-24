/**
 * Canonical consent domain types for @pequemente/compliance.
 *
 * These mirror the cloud `consent_records.consent_type` values accepted by
 * `/api/consent-accept` and provide the single source of truth for which
 * consent layers are ESSENTIAL (cannot be withdrawn while the account exists)
 * versus OPTIONAL (withdrawable at any time — GDPR Art. 7(3)).
 *
 * Pure types + constants only. No React, no browser, no I/O.
 *
 * @module consent/types
 */

/** Every consent type recognised by the cloud consent endpoint. */
export type ConsentType =
  | 'privacy_policy'
  | 'terms_of_service'
  | 'analytics'
  | 'marketing_emails'
  | 'data_sharing'
  | 'cookies';

/** Consent layers that are required for the service to operate at all. */
export const ESSENTIAL_CONSENT_TYPES: readonly ConsentType[] = [
  'privacy_policy',
  'terms_of_service',
] as const;

/** Consent layers a parent may grant or withdraw freely (GDPR Art. 7(3)). */
export const OPTIONAL_CONSENT_TYPES: readonly ConsentType[] = [
  'analytics',
  'marketing_emails',
  'data_sharing',
  'cookies',
] as const;

/** A single grant/withdraw decision for one consent type. */
export interface ConsentDecision {
  consent_type: ConsentType;
  accepted: boolean;
}

/** Returns true when the given type may be withdrawn by the data subject. */
export function isOptionalConsentType(type: ConsentType): boolean {
  return OPTIONAL_CONSENT_TYPES.includes(type);
}

/** GDPR consent record shape used by validation helpers. */
export interface GdprConsentRecord {
  /** Always required — the account cannot exist without it. */
  essential: true;
  analytics: boolean;
  aiInsights: boolean;
  consentVersion: string;
  /** Language locale the consent was presented in (GDPR Art. 12). */
  locale: string;
  /** ISO timestamp when consent was accepted. */
  acceptedAt: string;
}

export interface GdprCheckResult {
  compliant: boolean;
  missingFields: string[];
}

export interface CoppaCheckResult {
  compliant: boolean;
  reason?: string;
}
