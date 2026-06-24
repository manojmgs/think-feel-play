import { describe, it, expect } from 'vitest';
import {
  mapFlagsToConsentDecisions,
  buildWithdrawalDecisions,
  buildWithdrawAllOptionalDecisions,
  isOptionalConsentType,
  OPTIONAL_CONSENT_TYPES,
} from '../index';

describe('mapFlagsToConsentDecisions', () => {
  it('maps each optional flag to a cloud consent decision', () => {
    const decisions = mapFlagsToConsentDecisions({
      analytics: true,
      aiInsights: false,
      marketingEmail: true,
      schoolSharing: false,
    });
    expect(decisions).toEqual([
      { consent_type: 'analytics', accepted: true },
      { consent_type: 'marketing_emails', accepted: true },
      { consent_type: 'data_sharing', accepted: false },
    ]);
  });

  it('grants data_sharing when either AI insights or school sharing is on', () => {
    const onlySchool = mapFlagsToConsentDecisions({
      analytics: false,
      aiInsights: false,
      marketingEmail: false,
      schoolSharing: true,
    });
    expect(onlySchool).toContainEqual({ consent_type: 'data_sharing', accepted: true });
  });
});

describe('withdrawal decisions', () => {
  it('produces accepted=false for requested optional types only', () => {
    const decisions = buildWithdrawalDecisions(['analytics', 'privacy_policy']);
    expect(decisions).toEqual([{ consent_type: 'analytics', accepted: false }]);
  });

  it('never withdraws an essential type', () => {
    expect(buildWithdrawalDecisions(['privacy_policy', 'terms_of_service'])).toEqual([]);
  });

  it('withdraws all optional layers at once', () => {
    const decisions = buildWithdrawAllOptionalDecisions();
    expect(decisions).toHaveLength(OPTIONAL_CONSENT_TYPES.length);
    expect(decisions.every((d) => d.accepted === false)).toBe(true);
  });
});

describe('isOptionalConsentType', () => {
  it('classifies essential vs optional', () => {
    expect(isOptionalConsentType('analytics')).toBe(true);
    expect(isOptionalConsentType('privacy_policy')).toBe(false);
  });
});
