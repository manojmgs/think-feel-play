import { describe, it, expect } from 'vitest';
import {
  isBloomAllowedForAge,
  getLowestEligibleBloom,
  getEligibleBlooms,
  getHighestEligibleBloom,
} from '../../services/scoring/bloomGatingService';

describe('bloomGatingService', () => {
  // ── Age-gate hard rules ───────────────────────────────────────────────

  it('3-5 cannot access APPLY', () =>
    expect(isBloomAllowedForAge('APPLY', '3-5')).toBe(false));

  it('3-5 cannot access ANALYZE', () =>
    expect(isBloomAllowedForAge('ANALYZE', '3-5')).toBe(false));

  it('3-5 cannot access EVALUATE', () =>
    expect(isBloomAllowedForAge('EVALUATE', '3-5')).toBe(false));

  it('3-5 cannot access CREATE', () =>
    expect(isBloomAllowedForAge('CREATE', '3-5')).toBe(false));

  it('3-5 can access REMEMBER', () =>
    expect(isBloomAllowedForAge('REMEMBER', '3-5')).toBe(true));

  it('3-5 can access UNDERSTAND', () =>
    expect(isBloomAllowedForAge('UNDERSTAND', '3-5')).toBe(true));

  it('5-7 can access APPLY', () =>
    expect(isBloomAllowedForAge('APPLY', '6-7')).toBe(true));

  it('5-7 cannot access ANALYZE', () =>
    expect(isBloomAllowedForAge('ANALYZE', '6-7')).toBe(false));

  it('8-10 can access ANALYZE', () =>
    expect(isBloomAllowedForAge('ANALYZE', '8-10')).toBe(true));

  it('8-10 cannot access EVALUATE', () =>
    expect(isBloomAllowedForAge('EVALUATE', '8-10')).toBe(false));

  it('11-13 can access EVALUATE', () =>
    expect(isBloomAllowedForAge('EVALUATE', '11-13')).toBe(true));

  it('11-13 cannot access CREATE — hard clinical rule', () =>
    expect(isBloomAllowedForAge('CREATE', '11-13')).toBe(false));

  it('14-17 can access CREATE', () =>
    expect(isBloomAllowedForAge('CREATE', '14-18')).toBe(true));

  // ── Unknown band defaults to REMEMBER-only ────────────────────────────

  it('unknown band returns false for APPLY', () =>
    expect(isBloomAllowedForAge('APPLY', 'unknown')).toBe(false));

  it('unknown band returns false for CREATE', () =>
    expect(isBloomAllowedForAge('CREATE', 'unknown')).toBe(false));

  // ── getLowestEligibleBloom ─────────────────────────────────────────────

  it('getLowestEligibleBloom always returns REMEMBER for all bands', () => {
    ['3-5', '6-7', '8-10', '11-13', '14-18'].forEach((band) =>
      expect(getLowestEligibleBloom(band)).toBe('REMEMBER'),
    );
  });

  // ── getEligibleBlooms ──────────────────────────────────────────────────

  it('getEligibleBlooms returns correct set for 3-5', () =>
    expect(getEligibleBlooms('3-5')).toEqual(['REMEMBER', 'UNDERSTAND']));

  it('getEligibleBlooms returns correct set for 5-7', () =>
    expect(getEligibleBlooms('6-7')).toEqual(['REMEMBER', 'UNDERSTAND', 'APPLY']));

  it('getEligibleBlooms returns correct set for 8-10', () =>
    expect(getEligibleBlooms('8-10')).toEqual(['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE']));

  it('getEligibleBlooms returns correct set for 11-13', () =>
    expect(getEligibleBlooms('11-13')).toEqual([
      'REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE',
    ]));

  it('getEligibleBlooms returns full set for 14-17', () =>
    expect(getEligibleBlooms('14-18')).toEqual([
      'REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE',
    ]));

  it('getEligibleBlooms returns [REMEMBER] for unknown band', () =>
    expect(getEligibleBlooms('unknown')).toEqual(['REMEMBER']));

  // ── getHighestEligibleBloom ────────────────────────────────────────────

  it('getHighestEligibleBloom for 3-5 is UNDERSTAND', () =>
    expect(getHighestEligibleBloom('3-5')).toBe('UNDERSTAND'));

  it('getHighestEligibleBloom for 14-17 is CREATE', () =>
    expect(getHighestEligibleBloom('14-18')).toBe('CREATE'));
});

