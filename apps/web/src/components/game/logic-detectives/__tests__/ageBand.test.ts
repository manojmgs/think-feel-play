/**
 * Logic Detectives — Age Band Tests (MODULE_BIBLE §4.2)
 *
 * TEST_BIBLE Rule 1: Test age boundary — minAge-1 = locked, minAge = allowed.
 * TEST_BIBLE Rule 2: Verify age-appropriate question family per band.
 */
import { describe, it, expect } from 'vitest';
import {
  LEVEL_MIN_AGE,
  isLevelAllowed,
  getLogicLevel,
  getAgeBand,
} from '../engine';

describe('LEVEL_MIN_AGE map', () => {
  it('has exactly 5 levels (0-4)', () => {
    expect(Object.keys(LEVEL_MIN_AGE)).toHaveLength(5);
  });

  it('level 0 starts at age 3', () => expect(LEVEL_MIN_AGE[0]).toBe(3));
  it('level 1 starts at age 5', () => expect(LEVEL_MIN_AGE[1]).toBe(5));
  it('level 2 starts at age 8', () => expect(LEVEL_MIN_AGE[2]).toBe(8));
  it('level 3 starts at age 11', () => expect(LEVEL_MIN_AGE[3]).toBe(11));
  it('level 4 starts at age 14', () => expect(LEVEL_MIN_AGE[4]).toBe(14));
});

describe('isLevelAllowed — boundary tests (TEST_BIBLE Rule 1)', () => {
  // Level 0 (age 3)
  it('level 0: age 2 is LOCKED', () => expect(isLevelAllowed(0, 2)).toBe(false));
  it('level 0: age 3 is ALLOWED', () => expect(isLevelAllowed(0, 3)).toBe(true));

  // Level 1 (age 5)
  it('level 1: age 4 is LOCKED', () => expect(isLevelAllowed(1, 4)).toBe(false));
  it('level 1: age 5 is ALLOWED', () => expect(isLevelAllowed(1, 5)).toBe(true));

  // Level 2 (age 8)
  it('level 2: age 7 is LOCKED', () => expect(isLevelAllowed(2, 7)).toBe(false));
  it('level 2: age 8 is ALLOWED', () => expect(isLevelAllowed(2, 8)).toBe(true));

  // Level 3 (age 11)
  it('level 3: age 10 is LOCKED', () => expect(isLevelAllowed(3, 10)).toBe(false));
  it('level 3: age 11 is ALLOWED', () => expect(isLevelAllowed(3, 11)).toBe(true));

  // Level 4 (age 14)
  it('level 4: age 13 is LOCKED', () => expect(isLevelAllowed(4, 13)).toBe(false));
  it('level 4: age 14 is ALLOWED', () => expect(isLevelAllowed(4, 14)).toBe(true));
});

describe('getLogicLevel', () => {
  it('age 3 → level 0', () => expect(getLogicLevel(3)).toBe(0));
  it('age 5 → level 1', () => expect(getLogicLevel(5)).toBe(1));
  it('age 8 → level 2', () => expect(getLogicLevel(8)).toBe(2));
  it('age 11 → level 3', () => expect(getLogicLevel(11)).toBe(3));
  it('age 14 → level 4', () => expect(getLogicLevel(14)).toBe(4));
  it('age 17 → level 4 (max)', () => expect(getLogicLevel(17)).toBe(4));
  it('floors fractional age', () => expect(getLogicLevel(8.9)).toBe(2));
});

describe('getAgeBand', () => {
  it('age 3 → 3-5', () => expect(getAgeBand(3)).toBe('3-5'));
  it('age 5 → 3-5', () => expect(getAgeBand(5)).toBe('3-5'));
  it('age 6 → 6-7', () => expect(getAgeBand(6)).toBe('6-7'));
  it('age 8 → 8-10', () => expect(getAgeBand(8)).toBe('8-10'));
  it('age 11 → 11-13', () => expect(getAgeBand(11)).toBe('11-13'));
  it('age 14 → 14-18', () => expect(getAgeBand(14)).toBe('14-18'));
  it('age 18 → 14-18', () => expect(getAgeBand(18)).toBe('14-18'));
});

