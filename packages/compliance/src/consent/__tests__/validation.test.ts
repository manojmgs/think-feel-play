import { describe, it, expect } from 'vitest';
import {
  validateGdprConsent,
  canSendAnalytics,
  canShowAiInsights,
  type GdprConsentRecord,
} from '../index';

const valid: GdprConsentRecord = {
  essential: true,
  analytics: false,
  aiInsights: false,
  consentVersion: '2026-05-10-v1',
  locale: 'en',
  acceptedAt: new Date().toISOString(),
};

describe('validateGdprConsent', () => {
  it('passes a complete record', () => {
    expect(validateGdprConsent(valid)).toEqual({ compliant: true, missingFields: [] });
  });

  it('flags a missing essential layer', () => {
    const result = validateGdprConsent({ ...valid, essential: false as unknown as true });
    expect(result.compliant).toBe(false);
    expect(result.missingFields).toContain('essential');
  });

  it('flags missing version, locale and timestamp', () => {
    const result = validateGdprConsent({ essential: true });
    expect(result.missingFields).toEqual(
      expect.arrayContaining(['consentVersion', 'locale', 'acceptedAt']),
    );
  });

  it('flags an invalid ISO acceptedAt', () => {
    const result = validateGdprConsent({ ...valid, acceptedAt: 'not-a-date' });
    expect(result.compliant).toBe(false);
    expect(result.missingFields).toContain('acceptedAt (invalid ISO format)');
  });
});

describe('analytics & AI gates', () => {
  it('blocks analytics unless explicitly consented', () => {
    expect(canSendAnalytics({ analytics: false })).toBe(false);
    expect(canSendAnalytics({ analytics: true })).toBe(true);
  });

  it('hides AI insights unless explicitly consented', () => {
    expect(canShowAiInsights({ aiInsights: false })).toBe(false);
    expect(canShowAiInsights({ aiInsights: true })).toBe(true);
  });
});
