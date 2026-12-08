// @languagebee-mode
/**
 * LanguageBee — Canonical CEFR progression source tests.
 *
 * Guards the SINGLE source of truth for CEFR ordering + access in
 * `types/languageBeeLanguage.ts`:
 *   - canonical order includes C2 (the authored mastery tier)
 *   - ordering helpers (next / previous / compare / at-or-below)
 *   - compatibility access helpers remain age-independent
 *   - direct placement stays capped below C2; progression can reach C2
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

describe('age-independent CEFR access', () => {
  const bands = ['3-5', '6-7', '8-10', '11-13', '14-18'];

  it('all age bands can access all six CEFR levels', () => {
    for (const band of bands) {
      expect(getAccessibleCEFRLevels(band)).toEqual(CEFR_LEVELS_ORDER);
      for (const level of CEFR_LEVELS_ORDER) {
        expect(canAccessCEFRLevel(band, level)).toBe(true);
      }
    }
  });

  it('unknown presentation bands do not impose an access ceiling', () => {
    expect(getAccessibleCEFRLevels('unknown')).toEqual(CEFR_LEVELS_ORDER);
    expect(canAccessCEFRLevel('unknown', 'C2')).toBe(true);
  });
});

describe('age-independent placement and promotion bounds', () => {
  it('keeps C2 out of the brief placement check for every band', () => {
    for (const band of ['3-5', '6-7', '8-10', '11-13', '14-18']) {
      expect(getPlacementMaxCEFRLevel(band)).toBe('C1');
      expect(getPromotionMaxCEFRLevel(band)).toBe('C2');
    }
  });
});
