/**
 * Creative Lab — Age Band tests (Rule 1: minAge-1 locked, minAge allowed).
 */
import { describe, expect, it } from 'vitest';
import { isLevelAllowed, isSubSkillAllowed, LEVEL_MIN_AGE } from '../engine/gating';

describe('isLevelAllowed — boundary checks', () => {
  it('locks level when playerAge = minAge - 1', () => {
    expect(isLevelAllowed(0, LEVEL_MIN_AGE[0] - 1)).toBe(false);
    expect(isLevelAllowed(1, LEVEL_MIN_AGE[1] - 1)).toBe(false);
    expect(isLevelAllowed(2, LEVEL_MIN_AGE[2] - 1)).toBe(false);
  });
  it('unlocks level when playerAge = minAge', () => {
    expect(isLevelAllowed(0, LEVEL_MIN_AGE[0])).toBe(true);
    expect(isLevelAllowed(1, LEVEL_MIN_AGE[1])).toBe(true);
    expect(isLevelAllowed(2, LEVEL_MIN_AGE[2])).toBe(true);
  });
});

describe('isSubSkillAllowed — boundary checks', () => {
  const cases: ReadonlyArray<[string, number]> = [
    ['CREATE_DIVERGENT', 3],
    ['CREATE_QUESTIONING', 4],
    ['CREATE_COMBINATION', 5],
    ['CREATE_NARRATIVE', 4],
    ['CREATE_REFRAMING', 6],
    ['CREATE_AESTHETIC', 7],
  ];
  it.each(cases)('locks %s at minAge-1, unlocks at minAge', (id, minAge) => {
    expect(isSubSkillAllowed(id, minAge - 1)).toBe(false);
    expect(isSubSkillAllowed(id, minAge)).toBe(true);
  });
  it('returns false for unknown sub-skill', () => {
    expect(isSubSkillAllowed('UNKNOWN_SKILL', 99)).toBe(false);
  });
});

