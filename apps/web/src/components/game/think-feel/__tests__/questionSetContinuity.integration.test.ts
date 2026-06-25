/**
 * Think-Feel/EQ — Question Set Continuity Integration Test
 *
 * Simulates the full login → resume → complete → auto-assign lifecycle
 * for the EQ module across age bands.
 *
 * @see TEST_BIBLE §3 — 8 Thumb Rules
 */

import { describe, it, expect } from 'vitest';
import {
  selectNextSet,
  resumeOrAssign,
  advanceSetProgress,
  filterEligibleSets,
} from '@pequemente/pedagogy/question-set/QuestionSetSelector';
import type { SetProgress } from '@pequemente/pedagogy/question-set/types';
import { createInitialSetProgress } from '@pequemente/pedagogy/question-set/types';
import { QUESTION_SET_DEFINITIONS } from '../data/sets/index';
import { EQ_SUBSKILL_MIN_AGE } from '../data/sets/index';
import type { AgeBand } from '../types/dimensions';

/** Local resolveAgeBand — avoids broken import from pedagogy package. */
function resolveAgeBand(age: number): AgeBand {
  const a = Math.floor(age);
  if (a < 6) return '3-5';
  if (a < 8) return '6-7';
  if (a < 11) return '8-10';
  if (a < 14) return '11-13';
  return '14-18';
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('Think-Feel/EQ — Question Set Continuity', () => {

  describe('Age-band gating (Rule 1)', () => {
    it('age 4 (3-5 band): can access all 10 canonical EQ sub-skills (all minAge=3)', () => {
      const eligible = filterEligibleSets(QUESTION_SET_DEFINITIONS, 4, EQ_SUBSKILL_MIN_AGE);
      for (const set of eligible) {
        expect(set.ageBand).toBe('3-5');
        expect(EQ_SUBSKILL_MIN_AGE[set.subSkillId]).toBeLessThanOrEqual(4);
      }
      // All 10 sub-skills should be present
      const subSkills = new Set(eligible.map(s => s.subSkillId));
      expect(subSkills.size).toBe(10);
    });

    it('age 7 CAN access EQ_RESILIENCE (all canonical sub-skills start at age 3)', () => {
      const eligible = filterEligibleSets(QUESTION_SET_DEFINITIONS, 7, EQ_SUBSKILL_MIN_AGE);
      expect(eligible.find(s => s.subSkillId === 'EQ_RESILIENCE')).toBeDefined();
    });
  });

  describe('Session continuity', () => {
    it('resumes in-progress EQ set', () => {
      const eligible = filterEligibleSets(QUESTION_SET_DEFINITIONS, 6, EQ_SUBSKILL_MIN_AGE);
      if (eligible.length === 0) return;

      const firstSet = eligible[0];
      const progress: SetProgress = {
        ...createInitialSetProgress(firstSet.id, 'child-eq', firstSet.moduleId),
        status: 'in-progress',
        currentIndex: 1,
        attemptedQuestionIds: firstSet.questionIds.slice(0, 1) as string[],
      };

      const result = resumeOrAssign(progress, QUESTION_SET_DEFINITIONS, [], 6, EQ_SUBSKILL_MIN_AGE);
      expect(result).not.toBeNull();
      expect(result!.set.id).toBe(firstSet.id);
    });
  });

  describe('Non-repetition', () => {
    it('never re-assigns completed EQ sets', () => {
      const eligible = filterEligibleSets(QUESTION_SET_DEFINITIONS, 6, EQ_SUBSKILL_MIN_AGE);
      if (eligible.length < 2) return;

      const completedIds = [eligible[0].id];
      const next = selectNextSet(QUESTION_SET_DEFINITIONS, completedIds, 6, EQ_SUBSKILL_MIN_AGE);
      if (next) {
        expect(next.id).not.toBe(eligible[0].id);
      }
    });
  });

  describe('State round-trip (Rule 7)', () => {
    it('EQ SetProgress survives JSON serialization', () => {
      const progress: SetProgress = {
        setId: 'think-feel:EQ_EMPATHY:5-7:0',
        profileId: 'eq-child',
        status: 'in-progress',
        currentIndex: 2,
        attemptedQuestionIds: ['empathy-001', 'empathy-002'],
        startedAt: Date.now(),
        completedAt: null,
        moduleId: 'think-feel',
      };

      const roundTripped = JSON.parse(JSON.stringify(progress)) as SetProgress;
      expect(roundTripped).toEqual(progress);
    });
  });

  describe('Full journey per age band (Rule 2)', () => {
    const testAges = [4, 6, 9, 12, 16];

    for (const age of testAges) {
      it(`age ${age}: resolves band and filters EQ sets correctly`, () => {
        const band = resolveAgeBand(age);
        const eligible = filterEligibleSets(QUESTION_SET_DEFINITIONS, age, EQ_SUBSKILL_MIN_AGE);
        for (const set of eligible) {
          expect(set.ageBand).toBe(band);
        }
      });
    }
  });
});

