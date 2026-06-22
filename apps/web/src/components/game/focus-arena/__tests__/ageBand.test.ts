/** Focus Arena — Age Band tests. */
import { describe, expect, it } from 'vitest';
import { isLevelAllowed, isSubSkillAllowed, LEVEL_MIN_AGE } from '../engine/gating';

describe('isLevelAllowed boundaries', () => {
  it.each([0, 1, 2] as const)('locks level %i at minAge-1, unlocks at minAge', (lvl) => {
    expect(isLevelAllowed(lvl, LEVEL_MIN_AGE[lvl] - 1)).toBe(false);
    expect(isLevelAllowed(lvl, LEVEL_MIN_AGE[lvl])).toBe(true);
  });
});

describe('isSubSkillAllowed boundaries', () => {
  const cases: ReadonlyArray<[string, number]> = [
    ['EXEC_INITIATION', 4], ['EXEC_INHIBITION', 4],
    ['EXEC_FOCUS', 5], ['EXEC_COMPLETION', 5],
    ['EXEC_PLANNING', 6], ['EXEC_FLEXIBILITY', 6],
    ['EXEC_TIME_MGMT', 8], ['EXEC_PRESENTATION', 8],
  ];
  it.each(cases)('locks %s at minAge-1, unlocks at minAge', (id, minAge) => {
    expect(isSubSkillAllowed(id, minAge - 1)).toBe(false);
    expect(isSubSkillAllowed(id, minAge)).toBe(true);
  });
});

