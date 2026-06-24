/**
 * Pure GDPR consent validation helpers.
 *
 * Moved here from apps/web UATComplianceService so the compliance package is the
 * single canonical home (DRY). The app re-exports these for back-compat.
 *
 * @module consent/validation
 */

import type { GdprCheckResult, GdprConsentRecord } from './types';

/**
 * Verify a GDPR consent record has all mandatory fields.
 * Essential consent must be true. Analytics/AI may be false.
 */
export function validateGdprConsent(record: Partial<GdprConsentRecord>): GdprCheckResult {
  const missing: string[] = [];

  if (record.essential !== true) missing.push('essential');
  if (!record.consentVersion) missing.push('consentVersion');
  if (!record.locale) missing.push('locale');
  if (!record.acceptedAt) missing.push('acceptedAt');

  if (record.acceptedAt && !isValidIsoDate(record.acceptedAt)) {
    missing.push('acceptedAt (invalid ISO format)');
  }

  return { compliant: missing.length === 0, missingFields: missing };
}

/** Analytics must not be sent unless analytics consent is true. */
export function canSendAnalytics(consent: Pick<GdprConsentRecord, 'analytics'>): boolean {
  return consent.analytics === true;
}

/** AI insights must be hidden unless aiInsights consent is true. */
export function canShowAiInsights(consent: Pick<GdprConsentRecord, 'aiInsights'>): boolean {
  return consent.aiInsights === true;
}

function isValidIsoDate(value: string): boolean {
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
}
