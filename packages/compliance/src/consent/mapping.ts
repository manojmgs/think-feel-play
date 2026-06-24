/**
 * Pure mapping between the app's layered consent flags and the cloud
 * `consent_records` rows (one row per consent_type).
 *
 * Used to translate a parent's optional-consent toggles in the dashboard into
 * the per-type accept/withdraw decisions posted to `/api/consent-accept`.
 *
 * @module consent/mapping
 */

import {
  OPTIONAL_CONSENT_TYPES,
  isOptionalConsentType,
  type ConsentDecision,
  type ConsentType,
} from './types';

/** The app's optional-consent toggle state (mirrors LayeredConsentRecord). */
export interface OptionalConsentFlags {
  analytics: boolean;
  aiInsights: boolean;
  marketingEmail: boolean;
  schoolSharing: boolean;
}

/**
 * Map optional-consent flags to per-type cloud decisions.
 * `data_sharing` is granted when EITHER AI insights or school sharing is on,
 * because both involve sharing child-derived data beyond core gameplay.
 */
export function mapFlagsToConsentDecisions(flags: OptionalConsentFlags): ConsentDecision[] {
  return [
    { consent_type: 'analytics', accepted: flags.analytics },
    { consent_type: 'marketing_emails', accepted: flags.marketingEmail },
    { consent_type: 'data_sharing', accepted: flags.aiInsights || flags.schoolSharing },
  ];
}

/**
 * Build withdrawal decisions (accepted=false) for the given optional types.
 * Non-optional (essential) types are ignored — they cannot be withdrawn while
 * the account exists; account erasure is the path for those.
 */
export function buildWithdrawalDecisions(types: readonly ConsentType[]): ConsentDecision[] {
  return types
    .filter(isOptionalConsentType)
    .map((consent_type) => ({ consent_type, accepted: false }));
}

/** Withdraw ALL optional consent layers (GDPR Art. 7(3) one-click withdrawal). */
export function buildWithdrawAllOptionalDecisions(): ConsentDecision[] {
  return buildWithdrawalDecisions(OPTIONAL_CONSENT_TYPES);
}
