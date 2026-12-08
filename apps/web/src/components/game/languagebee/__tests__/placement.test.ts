// @languagebee-mode
/**
 * LanguageBee — Quick Placement Check engine tests.
 *
 * Covers:
 *   - placement is available for every age band
 *   - shouldOfferPlacement gating on fresh / placed / aged progress
 *   - probes cover the same authored levels at every age
 *   - recommendStartingLevel uses responses, not age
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
  CEFR_LEVELS_ORDER,
  getPlacementMaxCEFRLevel,
  type CEFRLevel,
  type LanguageCEFRProgress,
} from '../types/languageBeeLanguage';

const AGE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'];

describe('placement eligibility', () => {
  it('is available at every existing age band', () => {
    for (const band of AGE_BANDS) expect(isPlacementAgeEligible(band)).toBe(true);
  });
});

describe('shouldOfferPlacement', () => {
  it('offers for fresh progress at every age band', () => {
    const fresh = defaultLanguageCEFRProgress('es');
    for (const band of AGE_BANDS) expect(shouldOfferPlacement(band, fresh)).toBe(true);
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
  it('returns the same authored placement levels for every age band', () => {
    const expectedLevels = ['A1', 'A2', 'B1', 'B2', 'C1'];
    for (const band of AGE_BANDS) {
      const probe = buildPlacementProbe('es', band);
      expect(probe.length).toBeGreaterThan(0);
      expect(probe.map((item) => item.level)).toEqual(expectedLevels);
      for (const item of probe) {
        expect(item.word.length).toBeGreaterThan(0);
      }
    }
  });

  it('keeps probed levels in ascending CEFR order', () => {
    const probe = buildPlacementProbe('es', '3-5');
    const indices = probe.map(p => CEFR_LEVELS_ORDER.indexOf(p.level));
    const sorted = [...indices].sort((a, b) => a - b);
    expect(indices).toEqual(sorted);
  });

  it('includes advanced authored levels without an age ceiling', () => {
    const levels = buildPlacementProbe('es', '3-5').map(item => item.level);
    expect(levels).toContain('B1');
    expect(levels).toContain('C1');
    expect(levels).not.toContain('C2');
  });
});

describe('recommendStartingLevel', () => {
  const probed: CEFRLevel[] = ['A1', 'A2', 'B1'];

  it('starts at A1 when nothing is known (floor)', () => {
    for (const band of AGE_BANDS) {
      expect(recommendStartingLevel(probed, new Set(), band)).toBe('A1');
    }
  });

  it('starts at the first unknown level (ZPD)', () => {
    for (const band of AGE_BANDS) {
      expect(recommendStartingLevel(probed, new Set<CEFRLevel>(['A1']), band)).toBe('A2');
      expect(recommendStartingLevel(probed, new Set<CEFRLevel>(['A1', 'A2']), band)).toBe('B1');
    }
  });

  it('caps direct placement below C2 for every band', () => {
    const probed: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const knownAll = new Set<CEFRLevel>(probed);
    for (const band of AGE_BANDS) {
      expect(recommendStartingLevel(probed, knownAll, band)).toBe('C1');
      expect(getPlacementMaxCEFRLevel(band)).toBe('C1');
    }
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
    expect(unlockedLevelsForStart('C2')).toEqual(['A1', 'A2', 'B1', 'B2', 'C1']);
    expect(unlockedLevelsForStart('C2')).not.toContain('C2');
  });
});
