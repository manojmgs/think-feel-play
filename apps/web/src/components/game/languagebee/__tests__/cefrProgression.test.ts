// @languagebee-mode
/**
 * LanguageBee — Canonical CEFR progression source tests.
 *
 * Guards the SINGLE source of truth for CEFR ordering + access in
 * `types/languageBeeLanguage.ts`:
 *   - canonical order includes C2 (the authored mastery tier)
 *   - ordering helpers (next / previous / compare / at-or-below)
 *   - age-access helpers (C2 reachable only for 14-18)
 *   - placement vs promotion ceilings (C2 earned, never placed)
 *   - no duplicate stale CEFR arrays leak back into consumers
 */
import { describe, it, expect } from 'vitest';
import {
  CEFR_ORDER,
  CEFR_LEVELS_ORDER,
  getNextCEFRLevel,
  getPreviousCEFRLevel,
  compareCEFRLevels,
  isCEFRAtOrBelow,
  getAccessibleCEFRLevels,
  canAccessCEFRLevel,
  getPlacementMaxCEFRLevel,
  getPromotionMaxCEFRLevel,
} from '../types/languageBeeLanguage';
import { CEFR_ORDER as WORLD_CEFR_ORDER } from '../domain/worldRegistry';

describe('canonical CEFR order', () => {
  it('is A1 → C2 in ascending order and includes the C2 mastery tier', () => {
    expect(CEFR_LEVELS_ORDER).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    expect(CEFR_LEVELS_ORDER).toContain('C2');
  });

  it('exposes CEFR_ORDER as the SAME reference (no duplicate constant)', () => {
    expect(CEFR_ORDER).toBe(CEFR_LEVELS_ORDER);
  });

  it('worldRegistry re-exports the canonical order (consumers import one source)', () => {
    expect(WORLD_CEFR_ORDER).toBe(CEFR_ORDER);
  });
});

describe('CEFR ordering helpers', () => {
  it('getNextCEFRLevel walks up and returns null at the C2 ceiling', () => {
    expect(getNextCEFRLevel('C1')).toBe('C2');
    expect(getNextCEFRLevel('A1')).toBe('A2');
    expect(getNextCEFRLevel('C2')).toBeNull();
  });

  it('getPreviousCEFRLevel walks down and returns null at the A1 floor', () => {
    expect(getPreviousCEFRLevel('C2')).toBe('C1');
    expect(getPreviousCEFRLevel('A1')).toBeNull();
  });

  it('compareCEFRLevels orders by canonical rank', () => {
    expect(compareCEFRLevels('A1', 'C2')).toBe(-1);
    expect(compareCEFRLevels('C2', 'A1')).toBe(1);
    expect(compareCEFRLevels('B1', 'B1')).toBe(0);
  });

  it('isCEFRAtOrBelow respects the canonical order', () => {
    expect(isCEFRAtOrBelow('C1', 'C2')).toBe(true);
    expect(isCEFRAtOrBelow('C2', 'C2')).toBe(true);
    expect(isCEFRAtOrBelow('C2', 'C1')).toBe(false);
  });
});

describe('age-band CEFR access', () => {
  it('14-18 can access C2', () => {
    expect(canAccessCEFRLevel('14-18', 'C2')).toBe(true);
    expect(getAccessibleCEFRLevels('14-18')).toContain('C2');
  });

  it('11-13 cannot access C2 (or C1)', () => {
    expect(canAccessCEFRLevel('11-13', 'C2')).toBe(false);
    expect(canAccessCEFRLevel('11-13', 'C1')).toBe(false);
    expect(getAccessibleCEFRLevels('11-13')).not.toContain('C2');
  });

  it('younger bands stay within their developmental ceiling', () => {
    expect(getAccessibleCEFRLevels('3-5')).toEqual(['A1']);
    expect(getAccessibleCEFRLevels('6-7')).toEqual(['A1', 'A2']);
    expect(getAccessibleCEFRLevels('8-10')).toEqual(['A1', 'A2', 'B1']);
  });
});

describe('placement vs promotion ceilings', () => {
  it('14-18 places at most at C1 — C2 is never directly placed', () => {
    expect(getPlacementMaxCEFRLevel('14-18')).toBe('C1');
  });

  it('14-18 may be PROMOTED up to C2 (earned through performance)', () => {
    expect(getPromotionMaxCEFRLevel('14-18')).toBe('C2');
  });

  it('younger bands cannot place or promote to C2', () => {
    for (const band of ['3-5', '6-7', '8-10', '11-13']) {
      expect(getPlacementMaxCEFRLevel(band)).not.toBe('C2');
      expect(getPromotionMaxCEFRLevel(band)).not.toBe('C2');
    }
  });
});
