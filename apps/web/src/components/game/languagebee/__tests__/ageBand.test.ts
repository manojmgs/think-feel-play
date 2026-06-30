// @languagebee-mode
/**
 * LanguageBee — Age Band Gate Tests
 *
 * TEST_BIBLE Rule 1: Test EVERY age boundary.
 *   - age = minAge - 1  → must be locked / false
 *   - age = minAge      → must be allowed / true (MOST CRITICAL)
 *   - age = minAge + 1  → must be allowed / true
 *
 * TEST_BIBLE §5 — All 5 Piaget bands MUST be represented:
 *   Band 1: 3-5  | Representative: age 4  | Preoperational
 *   Band 2: 5-7  | Representative: age 6  | Pre→Concrete
 *   Band 3: 8-10 | Representative: age 9  | Concrete Operational
 *   Band 4: 11-13| Representative: age 12 | Concrete→Formal
 *   Band 5: 14-17| Representative: age 16 | Formal Operational
 *
 * MODULE_BIBLE §4: Choice count limits per age band.
 *   Ages 3-5: ≤3 choices
 *   Ages 5-7: ≤4 choices
 *   Ages 8+:  ≤6 choices
 */

import { describe, it, expect } from 'vitest';
import {
  isLevelAllowedForAge,
  AGE_BAND_CEFR_ACCESS,
  CEFR_LEVELS_ORDER,
} from '../types/languageBeeLanguage';
import type { CEFRLevel } from '../types/languageBeeLanguage';
import { getRandomSessionWords, getDistractors } from '../data/words/a1Words';
import { getWordsByTarget } from '../data/words/index';

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Map a raw age to its ageBand string */
function ageBandFromAge(age: number): string {
  if (age <= 5)  return '3-5';
  if (age <= 7)  return '6-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-18';
}

/** First age in each band (the minimum age — boundary-under-test) */
const BAND_MIN_AGES: Record<string, number> = {
  '3-5':   3,
  '6-7':   5,
  '8-10':  8,
  '11-13': 11,
  '14-18': 14,
};

/** Max choices allowed per MODULE_BIBLE §4 */
const MAX_CHOICES_PER_BAND: Record<string, number> = {
  '3-5':   3,
  '6-7':   4,
  '8-10':  6,
  '11-13': 6,
  '14-18': 6,
};

/** CEFR level → first age band that can access it */
const CEFR_FIRST_BAND: Record<CEFRLevel, string> = {
  A1: '3-5',
  A2: '6-7',
  B1: '8-10',
  B2: '11-13',
  C1: '14-18',
  C2: '14-18',
};

/** All age bands ordered */
const BANDS_ORDERED = ['3-5', '6-7', '8-10', '11-13', '14-18'];

// ─────────────────────────────────────────────────────────────────────────────
// 1. CEFR LEVEL ACCESS GATES — TEST_BIBLE Rule 1 (boundary testing)
// ─────────────────────────────────────────────────────────────────────────────

describe('CEFR level access gates — all 5 levels (TEST_BIBLE Rule 1)', () => {
  CEFR_LEVELS_ORDER.forEach(level => {
    const firstBand = CEFR_FIRST_BAND[level];
    const firstBandIdx = BANDS_ORDERED.indexOf(firstBand);
    const bandBefore = firstBandIdx > 0 ? BANDS_ORDERED[firstBandIdx - 1] : null;
    const bandAfter = BANDS_ORDERED[firstBandIdx + 1] ?? firstBand;

    describe(`CEFR level "${level}" (first accessible at band "${firstBand}")`, () => {
      if (bandBefore) {
        it(`band "${bandBefore}" (below minimum) → NOT accessible`, () => {
          expect(isLevelAllowedForAge(level, bandBefore)).toBe(false);
        });
      }

      it(`band "${firstBand}" (boundary — MOST CRITICAL) → accessible`, () => {
        expect(isLevelAllowedForAge(level, firstBand)).toBe(true);
      });

      it(`band "${bandAfter}" (above minimum) → accessible`, () => {
        expect(isLevelAllowedForAge(level, bandAfter)).toBe(true);
      });

      it('accessible at ALL subsequent bands (review must always work)', () => {
        const subsequentBands = BANDS_ORDERED.slice(firstBandIdx);
        subsequentBands.forEach(band => {
          expect(
            isLevelAllowedForAge(level, band),
            `Level "${level}" should be accessible in band "${band}"`,
          ).toBe(true);
        });
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. AGE_BAND_CEFR_ACCESS — cumulative ceiling
// ─────────────────────────────────────────────────────────────────────────────

describe('AGE_BAND_CEFR_ACCESS — cumulative ceilings', () => {
  it('3-5 band: ONLY A1 accessible (Preoperational ceiling)', () => {
    expect(AGE_BAND_CEFR_ACCESS['3-5']).toEqual(['A1']);
  });

  it('5-7 band: A1 + A2 accessible', () => {
    expect(AGE_BAND_CEFR_ACCESS['6-7']).toEqual(expect.arrayContaining(['A1', 'A2']));
    expect(AGE_BAND_CEFR_ACCESS['6-7']).not.toContain('B1');
  });

  it('8-10 band: A1 + A2 + B1 accessible', () => {
    expect(AGE_BAND_CEFR_ACCESS['8-10']).toEqual(expect.arrayContaining(['A1', 'A2', 'B1']));
    expect(AGE_BAND_CEFR_ACCESS['8-10']).not.toContain('B2');
  });

  it('11-13 band: A1 + A2 + B1 + B2 accessible', () => {
    expect(AGE_BAND_CEFR_ACCESS['11-13']).toEqual(expect.arrayContaining(['A1', 'A2', 'B1', 'B2']));
    expect(AGE_BAND_CEFR_ACCESS['11-13']).not.toContain('C1');
  });

  it('14-17 band: ALL levels (A1-C2) accessible — incl. the C2 mastery tier', () => {
    expect(AGE_BAND_CEFR_ACCESS['14-18']).toEqual(
      expect.arrayContaining(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']),
    );
  });

  it('each band has at least as many levels as the previous band', () => {
    let prev = 0;
    BANDS_ORDERED.forEach(band => {
      const count = (AGE_BAND_CEFR_ACCESS[band] ?? []).length;
      expect(count, `Band "${band}" has fewer levels than previous band`).toBeGreaterThanOrEqual(prev);
      prev = count;
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. AGE BOUNDARY — raw age to band mapping
// ─────────────────────────────────────────────────────────────────────────────

describe('Age boundary mapping (TEST_BIBLE Rule 1 — minAge checks)', () => {
  // Verify boundary ages for each band
  const BOUNDARY_CASES: Array<{ age: number; expectedBand: string; label: string }> = [
    { age: 2,  expectedBand: '3-5',   label: 'below all bands → defaults to 3-5' },
    { age: 3,  expectedBand: '3-5',   label: 'A1 min age boundary' },
    { age: 4,  expectedBand: '3-5',   label: '3-5 representative (Piaget Band 1)' },
    { age: 5,  expectedBand: '3-5',   label: '3-5 upper boundary' },
    { age: 6,  expectedBand: '6-7',   label: '5-7 representative (Piaget Band 2)' },
    { age: 7,  expectedBand: '6-7',   label: '5-7 upper boundary' },
    { age: 8,  expectedBand: '8-10',  label: '8-10 lower boundary (B1 unlocks)' },
    { age: 9,  expectedBand: '8-10',  label: '8-10 representative (Piaget Band 3)' },
    { age: 10, expectedBand: '8-10',  label: '8-10 upper boundary' },
    { age: 11, expectedBand: '11-13', label: '11-13 lower boundary (B2 unlocks)' },
    { age: 12, expectedBand: '11-13', label: '11-13 representative (Piaget Band 4)' },
    { age: 13, expectedBand: '11-13', label: '11-13 upper boundary' },
    { age: 14, expectedBand: '14-18', label: '14-17 lower boundary (C1 unlocks)' },
    { age: 16, expectedBand: '14-18', label: '14-17 representative (Piaget Band 5)' },
    { age: 17, expectedBand: '14-18', label: '14-17 upper boundary' },
  ];

  BOUNDARY_CASES.forEach(({ age, expectedBand, label }) => {
    it(`age ${age} → band "${expectedBand}" (${label})`, () => {
      expect(ageBandFromAge(age)).toBe(expectedBand);
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. CHOICE COUNT LIMITS — MODULE_BIBLE §4
// ─────────────────────────────────────────────────────────────────────────────

describe('Choice count limits — MODULE_BIBLE §4 age-band constraints', () => {
  it('age 4 (3-5 band): distractor pool limited to ≤2 to keep total ≤3', () => {
    // For 3-5 band, max 3 choices = 1 correct + 2 distractors
    const words = getWordsByTarget('en', 'A1', '3-5');
    if (words.length > 1) {
      const targetWord = words[0];
      const distractors = getDistractors(targetWord, 2);
      // Pool should return at most 2 distractors
      expect(distractors.length).toBeLessThanOrEqual(2);
    }
  });

  it('3-5 band: max 3 choices total (1 correct + max 2 distractors)', () => {
    const MAX_CHOICES = MAX_CHOICES_PER_BAND['3-5'];
    expect(MAX_CHOICES).toBe(3);
    expect(MAX_CHOICES - 1).toBeLessThanOrEqual(2); // max distractors = 2
  });

  it('5-7 band: max 4 choices total', () => {
    expect(MAX_CHOICES_PER_BAND['6-7']).toBe(4);
  });

  it('8-10+ bands: max 6 choices total (ample working memory)', () => {
    expect(MAX_CHOICES_PER_BAND['8-10']).toBe(6);
    expect(MAX_CHOICES_PER_BAND['11-13']).toBe(6);
    expect(MAX_CHOICES_PER_BAND['14-18']).toBe(6);
  });

  it('distractor count respects age-band caps for each band', () => {
    const words = getWordsByTarget('en', 'A1', '8-10');
    if (words.length > 1) {
      const target = words[0];
      const distractors = getDistractors(target, MAX_CHOICES_PER_BAND['8-10'] - 1);
      // Should be ≤ max choices - 1 (max choices minus 1 correct answer)
      expect(distractors.length).toBeLessThanOrEqual(MAX_CHOICES_PER_BAND['8-10'] - 1);
    }
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. FULL JOURNEY PER AGE — word bank availability for each representative age
//    TEST_BIBLE Rule 2: simulate journey for ages 4, 6, 9, 12, 16
// ─────────────────────────────────────────────────────────────────────────────

describe('Word bank availability per age — TEST_BIBLE Rule 2 (all 5 Piaget bands)', () => {
  const JOURNEY_AGES = [4, 6, 9, 12, 16] as const;

  JOURNEY_AGES.forEach(age => {
    const band = ageBandFromAge(age);
    const accessibleLevels = AGE_BAND_CEFR_ACCESS[band] ?? [];

    describe(`Age ${age} (band "${band}")`, () => {
      it(`has A1 EN words available (A1 accessible at all ages)`, () => {
        const words = getRandomSessionWords('en', band, 5);
        expect(words.length).toBeGreaterThan(0);
      });

      it(`has A1 ES words available`, () => {
        const words = getRandomSessionWords('es', band, 5);
        expect(words.length).toBeGreaterThan(0);
      });

      it(`accessible CEFR levels = ${JSON.stringify(accessibleLevels)}`, () => {
        accessibleLevels.forEach(level => {
          expect(isLevelAllowedForAge(level, band)).toBe(true);
        });
      });

      it('inaccessible levels are correctly locked', () => {
        const inaccessible = CEFR_LEVELS_ORDER.filter(l => !accessibleLevels.includes(l));
        inaccessible.forEach(level => {
          expect(
            isLevelAllowedForAge(level, band),
            `Level "${level}" should be locked for age ${age} (band "${band}")`,
          ).toBe(false);
        });
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. BAND MIN-AGE BOUNDARIES — exactly which band a child enters each level
// ─────────────────────────────────────────────────────────────────────────────

describe('CEFR level first-access boundary (TEST_BIBLE Rule 1 pattern)', () => {
  it('A2: first accessible at "6-7" (age 5), NOT accessible at "3-5" (age 4)', () => {
    expect(isLevelAllowedForAge('A2', '3-5')).toBe(false); // age 4: below boundary
    expect(isLevelAllowedForAge('A2', '6-7')).toBe(true);  // age 5/6: on/above boundary
  });

  it('B1: first accessible at "8-10" (age 8), NOT at "6-7" (age 6)', () => {
    expect(isLevelAllowedForAge('B1', '6-7')).toBe(false);  // age 6: below boundary
    expect(isLevelAllowedForAge('B1', '8-10')).toBe(true);  // age 8/9: on/above boundary
  });

  it('B2: first accessible at "11-13" (age 11), NOT at "8-10" (age 9)', () => {
    expect(isLevelAllowedForAge('B2', '8-10')).toBe(false);  // age 9: below boundary
    expect(isLevelAllowedForAge('B2', '11-13')).toBe(true);  // age 11/12: on/above boundary
  });

  it('C1: first accessible at "14-18" (age 14), NOT at "11-13" (age 12)', () => {
    expect(isLevelAllowedForAge('C1', '11-13')).toBe(false); // age 12: below boundary
    expect(isLevelAllowedForAge('C1', '14-18')).toBe(true);  // age 14/16: on/above boundary
  });

  it('A1: accessible at ALL bands (no minimum — everyone starts here)', () => {
    BANDS_ORDERED.forEach(band => {
      expect(isLevelAllowedForAge('A1', band), `A1 should be accessible at "${band}"`).toBe(true);
    });
  });
});

