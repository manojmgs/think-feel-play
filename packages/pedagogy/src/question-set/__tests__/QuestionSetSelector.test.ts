/**
 * QuestionSetSelector — Unit Tests
 *
 * Tests pure selection, non-repetition, age-gating, and session continuity logic.
 * No I/O, no storage — pure functions only.
 *
 * @see TEST_BIBLE §3 — 8 Thumb Rules applied
 * @see Rule 1: Test age boundary: minAge-1 = locked, minAge = allowed
 * @see Rule 2: Simulate full journey for ages 4, 6, 9, 12, 16
 * @see Rule 4: qualityRank in assertions, never isCorrect
 */

import { describe, it, expect } from 'vitest';
import {
  resolveAgeBand,
  filterEligibleSets,
  selectNextSet,
  resumeOrAssign,
  advanceSetProgress,
  getNextQuestionId,
  validateSetDefinition,
} from '../QuestionSetSelector';
import type { QuestionSetDefinition, SetProgress } from '../types';
import { QUESTIONS_PER_SET, generateSetId, createInitialSetProgress } from '../types';

// ── Test Data ─────────────────────────────────────────────────────────────────

const MOCK_SUBSKILL_MIN_AGE: Record<string, number> = {
  LOGIC_SORTING: 3,
  LOGIC_PATTERNS: 3,
  LOGIC_DEDUCTIVE: 11,
  LOGIC_CRITICAL: 11,
  LOGIC_FORMAL: 13,
  EQ_EMPATHY: 3,
  EQ_RESILIENCE: 8,
};

function makeSet(
  overrides: Partial<QuestionSetDefinition> & Pick<QuestionSetDefinition, 'subSkillId' | 'ageBand'>,
): QuestionSetDefinition {
  const idx = overrides.setIndex ?? 0;
  return {
    id: generateSetId('test-module', overrides.subSkillId, overrides.ageBand, idx),
    moduleId: 'test-module',
    difficulty: 'easy',
    setIndex: idx,
    theme: `Test Theme ${idx}`,
    cognitiveObjective: 'Test objective',
    questionIds: overrides.questionIds ?? ['q1', 'q2', 'q3', 'q4', 'q5'],
    pedagogyTags: ['test'],
    ...overrides,
  };
}

const COMPLETE_SET_35_SORTING = makeSet({ subSkillId: 'LOGIC_SORTING', ageBand: '3-5' });
const COMPLETE_SET_35_PATTERNS = makeSet({ subSkillId: 'LOGIC_PATTERNS', ageBand: '3-5', setIndex: 0, questionIds: ['p1', 'p2', 'p3', 'p4', 'p5'] });
const COMPLETE_SET_57_SORTING = makeSet({ subSkillId: 'LOGIC_SORTING', ageBand: '6-7', questionIds: ['s1', 's2', 's3', 's4', 's5'] });
const COMPLETE_SET_1113_DEDUCTIVE = makeSet({ subSkillId: 'LOGIC_DEDUCTIVE', ageBand: '11-13', difficulty: 'medium', questionIds: ['d1', 'd2', 'd3', 'd4', 'd5'] });
const COMPLETE_SET_1417_CRITICAL = makeSet({ subSkillId: 'LOGIC_CRITICAL', ageBand: '14-18', difficulty: 'hard', questionIds: ['c1', 'c2', 'c3', 'c4', 'c5'] });
const INCOMPLETE_SET = makeSet({ subSkillId: 'LOGIC_SORTING', ageBand: '3-5', setIndex: 1, questionIds: ['x1', 'x2'] }); // Only 2 questions

const ALL_SETS: QuestionSetDefinition[] = [
  COMPLETE_SET_35_SORTING,
  COMPLETE_SET_35_PATTERNS,
  COMPLETE_SET_57_SORTING,
  COMPLETE_SET_1113_DEDUCTIVE,
  COMPLETE_SET_1417_CRITICAL,
  INCOMPLETE_SET,
];

// ── resolveAgeBand ────────────────────────────────────────────────────────────

describe('resolveAgeBand', () => {
  it('maps age 3 → 3-5', () => expect(resolveAgeBand(3)).toBe('3-5'));
  it('maps age 4 → 3-5', () => expect(resolveAgeBand(4)).toBe('3-5'));
  it('maps age 5 → 3-5', () => expect(resolveAgeBand(5)).toBe('3-5'));
  it('maps age 6 → 6-7', () => expect(resolveAgeBand(6)).toBe('6-7'));
  it('maps age 7 → 6-7', () => expect(resolveAgeBand(7)).toBe('6-7'));
  it('maps age 8 → 8-10', () => expect(resolveAgeBand(8)).toBe('8-10'));
  it('maps age 11 → 11-13', () => expect(resolveAgeBand(11)).toBe('11-13'));
  it('maps age 14 → 14-18', () => expect(resolveAgeBand(14)).toBe('14-18'));
  it('maps age 18 → 14-18', () => expect(resolveAgeBand(18)).toBe('14-18'));
  it('floors decimal ages', () => expect(resolveAgeBand(4.9)).toBe('3-5'));
});

// ── filterEligibleSets ────────────────────────────────────────────────────────

describe('filterEligibleSets', () => {
  it('returns only age-band matching and sub-skill eligible sets', () => {
    const eligible = filterEligibleSets(ALL_SETS, 4, MOCK_SUBSKILL_MIN_AGE);
    // Age 4 → band 3-5. SORTING (min 3) ✓, PATTERNS (min 3) ✓. Incomplete set excluded.
    expect(eligible).toHaveLength(2);
    expect(eligible.map(s => s.subSkillId)).toEqual(['LOGIC_SORTING', 'LOGIC_PATTERNS']);
  });

  it('excludes sets below QUESTIONS_PER_SET threshold', () => {
    const eligible = filterEligibleSets(ALL_SETS, 4, MOCK_SUBSKILL_MIN_AGE);
    expect(eligible.every(s => s.questionIds.length >= QUESTIONS_PER_SET)).toBe(true);
  });

  it('gates sub-skill by min age — Rule 1: age 10 cannot access LOGIC_DEDUCTIVE (min 11)', () => {
    const eligible = filterEligibleSets(ALL_SETS, 10, MOCK_SUBSKILL_MIN_AGE);
    expect(eligible.find(s => s.subSkillId === 'LOGIC_DEDUCTIVE')).toBeUndefined();
  });

  it('gates sub-skill by min age — Rule 1: age 11 CAN access LOGIC_DEDUCTIVE', () => {
    const eligible = filterEligibleSets(ALL_SETS, 11, MOCK_SUBSKILL_MIN_AGE);
    expect(eligible.find(s => s.subSkillId === 'LOGIC_DEDUCTIVE')).toBeDefined();
  });

  it('returns empty for age band with no matching sets', () => {
    const eligible = filterEligibleSets(ALL_SETS, 9, MOCK_SUBSKILL_MIN_AGE);
    // Age 9 → band 8-10. No sets defined for 8-10.
    expect(eligible).toHaveLength(0);
  });
});

// ── selectNextSet ─────────────────────────────────────────────────────────────

describe('selectNextSet', () => {
  it('selects the lowest-index available set', () => {
    const result = selectNextSet(ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.setIndex).toBe(0);
  });

  it('excludes completed sets (non-repetition)', () => {
    const completed = [COMPLETE_SET_35_SORTING.id];
    const result = selectNextSet(ALL_SETS, completed, 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.id).not.toBe(COMPLETE_SET_35_SORTING.id);
    expect(result!.subSkillId).toBe('LOGIC_PATTERNS');
  });

  it('returns null when all eligible sets are completed', () => {
    const completed = [COMPLETE_SET_35_SORTING.id, COMPLETE_SET_35_PATTERNS.id];
    const result = selectNextSet(ALL_SETS, completed, 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).toBeNull();
  });

  it('prefers specific sub-skill when requested', () => {
    const result = selectNextSet(ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE, 'LOGIC_PATTERNS');
    expect(result).not.toBeNull();
    expect(result!.subSkillId).toBe('LOGIC_PATTERNS');
  });

  it('rotates sub-skills for breadth (coverage)', () => {
    const coveredThisSession = ['LOGIC_SORTING'];
    const result = selectNextSet(ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE, undefined, coveredThisSession);
    expect(result).not.toBeNull();
    expect(result!.subSkillId).toBe('LOGIC_PATTERNS');
  });

  it('Rule 2 — journey age 4: returns 3-5 band sets only', () => {
    const result = selectNextSet(ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.ageBand).toBe('3-5');
  });

  it('Rule 2 — journey age 6: returns 5-7 band sets only', () => {
    const result = selectNextSet(ALL_SETS, [], 6, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.ageBand).toBe('6-7');
  });

  it('Rule 2 — journey age 12: returns 11-13 band sets only', () => {
    const result = selectNextSet(ALL_SETS, [], 12, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.ageBand).toBe('11-13');
  });

  it('Rule 2 — journey age 16: returns 14-17 band sets only', () => {
    const result = selectNextSet(ALL_SETS, [], 16, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.ageBand).toBe('14-18');
  });
});

// ── resumeOrAssign ────────────────────────────────────────────────────────────

describe('resumeOrAssign', () => {
  it('resumes an in-progress set', () => {
    const progress: SetProgress = {
      setId: COMPLETE_SET_35_SORTING.id,
      profileId: 'child-1',
      status: 'in-progress',
      currentIndex: 2,
      attemptedQuestionIds: ['q1', 'q2'],
      startedAt: Date.now() - 60_000,
      completedAt: null,
      moduleId: 'test-module',
    };

    const result = resumeOrAssign(progress, ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.set.id).toBe(COMPLETE_SET_35_SORTING.id);
    expect(result!.progress.currentIndex).toBe(2);
  });

  it('assigns new set when no active progress exists', () => {
    const result = resumeOrAssign(null, ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.progress.status).toBe('not-started');
    expect(result!.progress.currentIndex).toBe(0);
  });

  it('assigns new set when active set definition was removed', () => {
    const orphanProgress: SetProgress = {
      setId: 'non-existent-set',
      profileId: 'child-1',
      status: 'in-progress',
      currentIndex: 1,
      attemptedQuestionIds: ['gone-q1'],
      startedAt: Date.now() - 60_000,
      completedAt: null,
      moduleId: 'test-module',
    };

    const result = resumeOrAssign(orphanProgress, ALL_SETS, [], 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).not.toBeNull();
    expect(result!.progress.status).toBe('not-started');
  });

  it('returns null when all sets exhausted', () => {
    const completed = [COMPLETE_SET_35_SORTING.id, COMPLETE_SET_35_PATTERNS.id];
    const result = resumeOrAssign(null, ALL_SETS, completed, 4, MOCK_SUBSKILL_MIN_AGE);
    expect(result).toBeNull();
  });
});

// ── advanceSetProgress ────────────────────────────────────────────────────────

describe('advanceSetProgress', () => {
  const progress: SetProgress = createInitialSetProgress(
    COMPLETE_SET_35_SORTING.id, 'child-1', 'test-module',
  );

  it('advances currentIndex and adds to attemptedQuestionIds', () => {
    const updated = advanceSetProgress(progress, 'q1', COMPLETE_SET_35_SORTING);
    expect(updated.currentIndex).toBe(1);
    expect(updated.attemptedQuestionIds).toContain('q1');
    expect(updated.status).toBe('in-progress');
  });

  it('marks set as completed after all 5 questions', () => {
    let p = progress;
    for (const qId of COMPLETE_SET_35_SORTING.questionIds) {
      p = advanceSetProgress(p, qId, COMPLETE_SET_35_SORTING);
    }
    expect(p.status).toBe('completed');
    expect(p.completedAt).not.toBeNull();
    expect(p.attemptedQuestionIds).toHaveLength(5);
  });

  it('does not double-count repeated question IDs', () => {
    const after1 = advanceSetProgress(progress, 'q1', COMPLETE_SET_35_SORTING);
    const after1again = advanceSetProgress(after1, 'q1', COMPLETE_SET_35_SORTING);
    expect(after1again.attemptedQuestionIds.filter(id => id === 'q1')).toHaveLength(1);
  });
});

// ── getNextQuestionId ─────────────────────────────────────────────────────────

describe('getNextQuestionId', () => {
  it('returns the first unattempted question ID', () => {
    const progress: SetProgress = {
      ...createInitialSetProgress(COMPLETE_SET_35_SORTING.id, 'child-1', 'test-module'),
      attemptedQuestionIds: ['q1', 'q2'],
    };
    expect(getNextQuestionId(COMPLETE_SET_35_SORTING, progress)).toBe('q3');
  });

  it('returns null when all questions attempted', () => {
    const progress: SetProgress = {
      ...createInitialSetProgress(COMPLETE_SET_35_SORTING.id, 'child-1', 'test-module'),
      attemptedQuestionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
    };
    expect(getNextQuestionId(COMPLETE_SET_35_SORTING, progress)).toBeNull();
  });
});

// ── validateSetDefinition ─────────────────────────────────────────────────────

describe('validateSetDefinition', () => {
  it('returns no errors for a valid set', () => {
    expect(validateSetDefinition(COMPLETE_SET_35_SORTING)).toHaveLength(0);
  });

  it('flags sets with wrong question count', () => {
    const errors = validateSetDefinition(INCOMPLETE_SET);
    expect(errors.some(e => e.includes('expected 5'))).toBe(true);
  });

  it('flags sets with duplicate question IDs', () => {
    const dupSet = makeSet({
      subSkillId: 'LOGIC_SORTING', ageBand: '3-5',
      questionIds: ['q1', 'q1', 'q3', 'q4', 'q5'],
    });
    const errors = validateSetDefinition(dupSet);
    expect(errors.some(e => e.includes('duplicate'))).toBe(true);
  });

  it('flags sets with missing theme', () => {
    const noTheme = { ...COMPLETE_SET_35_SORTING, theme: '' };
    const errors = validateSetDefinition(noTheme);
    expect(errors.some(e => e.includes('missing theme'))).toBe(true);
  });

  it('flags sets with invalid age band', () => {
    const badBand = { ...COMPLETE_SET_35_SORTING, ageBand: '99-100' };
    const errors = validateSetDefinition(badBand);
    expect(errors.some(e => e.includes('invalid ageBand'))).toBe(true);
  });
});

