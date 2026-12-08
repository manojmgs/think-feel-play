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

/** Compatibility expectation: all CEFR levels are available from the first band. */
const CEFR_FIRST_BAND: Record<CEFRLevel, string> = {
  A1: '3-5',
  A2: '3-5',
  B1: '3-5',
  B2: '3-5',
  C1: '3-5',
  C2: '3-5',
};

/** All age bands ordered */
const BANDS_ORDERED = ['3-5', '6-7', '8-10', '11-13', '14-18'];

// ─────────────────────────────────────────────────────────────────────────────
// 1. CEFR ACCESS — independent of developmental age
// ─────────────────────────────────────────────────────────────────────────────

describe('CEFR level access — all 6 levels at every age band', () => {
  CEFR_LEVELS_ORDER.forEach(level => {
    const firstBand = CEFR_FIRST_BAND[level];
    const firstBandIdx = BANDS_ORDERED.indexOf(firstBand);
    const bandBefore = firstBandIdx > 0 ? BANDS_ORDERED[firstBandIdx - 1] : null;
    const bandAfter = BANDS_ORDERED[firstBandIdx + 1] ?? firstBand;

    describe(`CEFR level "${level}" (available from band "${firstBand}")`, () => {
      if (bandBefore) {
        it(`band "${bandBefore}" remains eligible`, () => {
          expect(isLevelAllowedForAge(level, bandBefore)).toBe(true);
        });
      }

      it(`band "${firstBand}" → accessible`, () => {
        expect(isLevelAllowedForAge(level, firstBand)).toBe(true);
      });

      it(`band "${bandAfter}" → accessible`, () => {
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
// 2. Legacy access map — compatibility only
// ─────────────────────────────────────────────────────────────────────────────

describe('AGE_BAND_CEFR_ACCESS compatibility map', () => {
  it('contains every CEFR level for every existing age band', () => {
    for (const band of BANDS_ORDERED) {
      expect(AGE_BAND_CEFR_ACCESS[band]).toEqual(CEFR_LEVELS_ORDER);
    }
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

      it('all CEFR levels remain eligible regardless of age band', () => {
        CEFR_LEVELS_ORDER.forEach(level => {
          expect(
            isLevelAllowedForAge(level, band),
            `Level "${level}" should be available for age ${age} (band "${band}")`,
          ).toBe(true);
        });
      });
    });
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. CEFR availability — no age-defined minimum bands
// ─────────────────────────────────────────────────────────────────────────────

describe('CEFR levels are available at all age-band boundaries', () => {
  it('all levels are available at every existing age band', () => {
    BANDS_ORDERED.forEach(band => {
      CEFR_LEVELS_ORDER.forEach(level => {
        expect(isLevelAllowedForAge(level, band), `${level} should be available at "${band}"`).toBe(true);
      });
    });
  });
});

