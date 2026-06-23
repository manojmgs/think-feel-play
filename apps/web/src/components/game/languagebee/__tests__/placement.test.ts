// @languagebee-mode
/**
 * LanguageBee — Quick Placement Check engine tests.
 *
 * Covers:
 *   - age eligibility (only ages 8+ that can reach B1)
 *   - shouldOfferPlacement gating on fresh / placed / aged progress
 *   - buildPlacementProbe stays within the age ceiling and yields content
 *   - recommendStartingLevel ZPD logic (first-unknown, floor, ceiling cap)
 *   - unlockedLevelsForStart prefix
 */
import { describe, it, expect } from 'vitest';
import {
  isPlacementAgeEligible,
  shouldOfferPlacement,
  buildPlacementProbe,
  recommendStartingLevel,
  unlockedLevelsForStart,
} from '../engine/placement';
import {
  defaultLanguageCEFRProgress,
  AGE_BAND_CEFR_ACCESS,
  type CEFRLevel,
  type LanguageCEFRProgress,
} from '../types/languageBeeLanguage';

const ELIGIBLE_BANDS = ['8-10', '11-13', '14-17'];
const INELIGIBLE_BANDS = ['3-5', '5-7'];

describe('isPlacementAgeEligible', () => {
  it('is true only for bands that can reach B1 (ages 8+)', () => {
    for (const band of ELIGIBLE_BANDS) expect(isPlacementAgeEligible(band)).toBe(true);
    for (const band of INELIGIBLE_BANDS) expect(isPlacementAgeEligible(band)).toBe(false);
  });
});

describe('shouldOfferPlacement', () => {
  it('offers for an eligible band with fresh progress', () => {
    const fresh = defaultLanguageCEFRProgress('es');
    expect(shouldOfferPlacement('8-10', fresh)).toBe(true);
  });

  it('never offers for young bands', () => {
    const fresh = defaultLanguageCEFRProgress('es');
    expect(shouldOfferPlacement('5-7', fresh)).toBe(false);
  });

  it('does not offer once placement is done', () => {
    const done: LanguageCEFRProgress = { ...defaultLanguageCEFRProgress('es'), placementDone: true };
    expect(shouldOfferPlacement('11-13', done)).toBe(false);
  });

  it('does not offer once the child has real play history', () => {
    const played: LanguageCEFRProgress = {
      ...defaultLanguageCEFRProgress('es'),
      wordsAtLevel: 3,
      recentAccuracies: [80],
    };
    expect(shouldOfferPlacement('11-13', played)).toBe(false);
  });

  it('does not offer for missing progress', () => {
    expect(shouldOfferPlacement('8-10', null)).toBe(false);
  });
});

describe('buildPlacementProbe', () => {
  it('never includes a level above the age ceiling', () => {
    for (const band of ELIGIBLE_BANDS) {
      const accessible = AGE_BAND_CEFR_ACCESS[band];
      const probe = buildPlacementProbe('es', band);
      expect(probe.length).toBeGreaterThan(0);
      for (const item of probe) {
        expect(accessible).toContain(item.level);
        expect(item.word.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps probed levels in ascending CEFR order', () => {
    const probe = buildPlacementProbe('es', '14-17');
    const order: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
    const indices = probe.map(p => order.indexOf(p.level));
    const sorted = [...indices].sort((a, b) => a - b);
    expect(indices).toEqual(sorted);
  });

  it('includes B1 for 14-17 placement instead of skipping to A1 review only', () => {
    const levels = buildPlacementProbe('es', '14-17').map(item => item.level);
    expect(levels).toContain('B1');
  });
});

describe('recommendStartingLevel', () => {
  const probed: CEFRLevel[] = ['A1', 'A2', 'B1'];

  it('starts at A1 when nothing is known (floor)', () => {
    expect(recommendStartingLevel(probed, new Set(), '8-10')).toBe('A1');
  });

  it('starts at the first unknown level (ZPD)', () => {
    expect(recommendStartingLevel(probed, new Set<CEFRLevel>(['A1']), '8-10')).toBe('A2');
    expect(recommendStartingLevel(probed, new Set<CEFRLevel>(['A1', 'A2']), '8-10')).toBe('B1');
  });

  it('caps at the age ceiling when everything probed is known', () => {
    expect(recommendStartingLevel(probed, new Set<CEFRLevel>(['A1', 'A2', 'B1']), '8-10')).toBe('B1');
    expect(recommendStartingLevel(['A1', 'A2', 'B1', 'B2', 'C1'], new Set<CEFRLevel>(['A1', 'A2', 'B1', 'B2', 'C1']), '14-17')).toBe('C1');
  });

  it('returns A1 for an empty probe', () => {
    expect(recommendStartingLevel([], new Set(), '8-10')).toBe('A1');
  });
});

describe('unlockedLevelsForStart', () => {
  it('unlocks every level up to and including the start', () => {
    expect(unlockedLevelsForStart('A1')).toEqual(['A1']);
    expect(unlockedLevelsForStart('B1')).toEqual(['A1', 'A2', 'B1']);
    expect(unlockedLevelsForStart('C1')).toEqual(['A1', 'A2', 'B1', 'B2', 'C1']);
  });
});
