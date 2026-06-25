/**
 * CLOCK MASTER — Age Band Tests
 *
 * Tests every LEVEL_MIN_AGE boundary per TEST_BIBLE Rule 1 (ALWAYS):
 * - age = minAge - 1 → locked
 * - age = minAge     → allowed (boundary — most critical)
 * - age = minAge + 1 → allowed
 *
 * Also tests full journey simulation per age band (TEST_BIBLE Rule 2):
 * Simulate representative ages: 4, 6, 9, 12, 16
 *
 * PEDAGOGY_REFERENCE §2.1 (Piaget stages)
 * MODULE_BIBLE §4 (Age Band Rules — Hard Gates)
 */
import { describe, expect, it } from 'vitest';
import {
  isLevelAllowed,
  getAllowedLevels,
  getMaxAllowedLevel,
  getAgeGroup,
  LEVEL_MIN_AGE,
} from '../engine/levelAgeGating';
import type { ClockMasterLevel } from '../types/core';

// ─── EVERY LEVEL BOUNDARY ────────────────────────────────────────────────────

describe('LEVEL_MIN_AGE boundaries — TEST_BIBLE Rule 1 (ALWAYS)', () => {
  const levels = Object.entries(LEVEL_MIN_AGE) as [string, number][];

  levels.forEach(([levelStr, minAge]) => {
    const level = Number(levelStr) as ClockMasterLevel;
    describe(`Level ${level} (minAge: ${minAge})`, () => {
      it(`age ${minAge - 1} → NOT allowed (below minimum)`, () => {
        expect(isLevelAllowed(level, minAge - 1)).toBe(false);
      });
      it(`age ${minAge} → allowed (boundary — Piaget gate)`, () => {
        expect(isLevelAllowed(level, minAge)).toBe(true);
      });
      it(`age ${minAge + 1} → allowed`, () => {
        expect(isLevelAllowed(level, minAge + 1)).toBe(true);
      });
    });
  });
});

// ─── PIAGET STAGE GROUPS ─────────────────────────────────────────────────────

describe('Level groups match Piaget stages (PEDAGOGY_REFERENCE §2.1)', () => {
  describe('Preoperational (ages 3-5): L0-L2', () => {
    [0, 1, 2].forEach(level => {
      it(`L${level} min age = 3`, () => expect(LEVEL_MIN_AGE[level as ClockMasterLevel]).toBe(3));
    });
    it('age 3 cannot access L3+ (requires multiplication/abstraction)', () => {
      expect(isLevelAllowed(3, 3)).toBe(false);
    });
  });

  describe('Pre→Concrete (ages 5-7): L3-L5', () => {
    [3, 4, 5].forEach(level => {
      it(`L${level} min age = 5`, () => expect(LEVEL_MIN_AGE[level as ClockMasterLevel]).toBe(5));
    });
    it('age 4 cannot access L3-L5', () => {
      [3, 4, 5].forEach(l => expect(isLevelAllowed(l as ClockMasterLevel, 4)).toBe(false));
    });
    it('age 5 can access L3-L5', () => {
      [3, 4, 5].forEach(l => expect(isLevelAllowed(l as ClockMasterLevel, 5)).toBe(true));
    });
    it('age 7 cannot access L6+ (requires multi-format mastery)', () => {
      expect(isLevelAllowed(6, 7)).toBe(false);
    });
  });

  describe('Concrete Operational (ages 8-10): L6-L9', () => {
    [6, 7, 8, 9].forEach(level => {
      it(`L${level} min age = 8`, () => expect(LEVEL_MIN_AGE[level as ClockMasterLevel]).toBe(8));
    });
    it('age 7 cannot access L6-L9', () => {
      [6, 7, 8, 9].forEach(l => expect(isLevelAllowed(l as ClockMasterLevel, 7)).toBe(false));
    });
    it('age 8 can access L6-L9 (boundary)', () => {
      [6, 7, 8, 9].forEach(l => expect(isLevelAllowed(l as ClockMasterLevel, 8)).toBe(true));
    });
  });

  describe('Concrete→Formal (ages 11-13): L10-L11', () => {
    [10, 11].forEach(level => {
      it(`L${level} min age = 11`, () => expect(LEVEL_MIN_AGE[level as ClockMasterLevel]).toBe(11));
    });
    it('age 10 cannot access L10-L11 (UTC abstraction requires formal thought)', () => {
      [10, 11].forEach(l => expect(isLevelAllowed(l as ClockMasterLevel, 10)).toBe(false));
    });
    it('age 11 can access L10-L11 (boundary)', () => {
      [10, 11].forEach(l => expect(isLevelAllowed(l as ClockMasterLevel, 11)).toBe(true));
    });
  });

  describe('Formal Operational (ages 14-17): L12', () => {
    it('L12 min age = 14 (cross-hemisphere multi-step)', () => {
      expect(LEVEL_MIN_AGE[12]).toBe(14);
    });
    it('age 13 cannot access L12', () => expect(isLevelAllowed(12, 13)).toBe(false));
    it('age 14 can access L12 (boundary)', () => expect(isLevelAllowed(12, 14)).toBe(true));
    it('age 17 can access L12', () => expect(isLevelAllowed(12, 17)).toBe(true));
  });
});

// ─── getAllowedLevels ─────────────────────────────────────────────────────────

describe('getAllowedLevels — per age band (TEST_BIBLE Rule 2)', () => {
  it('age 4 (Tiny Explorers): only L0-L2', () => {
    const levels = getAllowedLevels(4);
    expect(levels).toEqual([0, 1, 2]);
  });

  it('age 6 (Early Explorers): L0-L5', () => {
    const levels = getAllowedLevels(6);
    expect(levels).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('age 9 (Young Thinkers): L0-L9', () => {
    const levels = getAllowedLevels(9);
    expect(levels).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it('age 12 (Preteens): L0-L11', () => {
    const levels = getAllowedLevels(12);
    expect(levels).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('age 16 (Teens): all 13 levels L0-L12', () => {
    const levels = getAllowedLevels(16);
    expect(levels).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  });

  it('age 3 gets L0-L2 (platform minimum age)', () => {
    const levels = getAllowedLevels(3);
    expect(levels).toHaveLength(3);
    expect(levels).toEqual([0, 1, 2]);
  });
});

// ─── getMaxAllowedLevel ───────────────────────────────────────────────────────

describe('getMaxAllowedLevel — ceiling per age', () => {
  it('age 4 → max level 2', () => expect(getMaxAllowedLevel(4)).toBe(2));
  it('age 5 → max level 5', () => expect(getMaxAllowedLevel(5)).toBe(5));
  it('age 8 → max level 9', () => expect(getMaxAllowedLevel(8)).toBe(9));
  it('age 11 → max level 11', () => expect(getMaxAllowedLevel(11)).toBe(11));
  it('age 14 → max level 12', () => expect(getMaxAllowedLevel(14)).toBe(12));
  it('age 17 → max level 12 (13 levels total, 0-indexed)', () => {
    expect(getMaxAllowedLevel(17)).toBe(12);
  });
});

// ─── getAgeGroup ──────────────────────────────────────────────────────────────

describe('getAgeGroup — TTS speed configuration', () => {
  it('age 3 → "3-5"', () => expect(getAgeGroup(3)).toBe('3-5'));
  it('age 4 → "3-5"', () => expect(getAgeGroup(4)).toBe('3-5'));
  it('age 5 → "3-5"', () => expect(getAgeGroup(5)).toBe('3-5'));
  it('age 6 → "6-7"', () => expect(getAgeGroup(6)).toBe('6-7'));
  it('age 7 → "6-7"', () => expect(getAgeGroup(7)).toBe('6-7'));
  it('age 8 → "8-10"', () => expect(getAgeGroup(8)).toBe('8-10'));
  it('age 10 → "8-10"', () => expect(getAgeGroup(10)).toBe('8-10'));
  it('age 11 → "11-13"', () => expect(getAgeGroup(11)).toBe('11-13'));
  it('age 13 → "11-13"', () => expect(getAgeGroup(13)).toBe('11-13'));
  it('age 14 → "14-18"', () => expect(getAgeGroup(14)).toBe('14-18'));
  it('age 17 → "14-18"', () => expect(getAgeGroup(17)).toBe('14-18'));
});

