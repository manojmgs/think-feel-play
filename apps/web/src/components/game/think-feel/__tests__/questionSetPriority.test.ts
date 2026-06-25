/**
 * Question Set Priority — Unit Tests
 *
 * Tests override priority resolution, set selection, and validation.
 * Priority order: Teacher (3) > Parent (2) > System (1)
 *
 * @module think-feel/__tests__
 */

import { describe, it, expect } from 'vitest';
import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';
import {
  resolveSetPriority,
  selectNextSet,
  mergeSystemAndCustomSets,
  validateCustomSet,
  validateChoiceCount,
  getEffectivePriority,
} from '../engine/questionSetPriority';

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeSet(overrides: Partial<QuestionSetDefinition> = {}): QuestionSetDefinition {
  return {
    id: 'think-feel:EQ_EMPATHY:5-7:0',
    moduleId: 'think-feel',
    subSkillId: 'EQ_EMPATHY',
    ageBand: '6-7',
    difficulty: 'easy',
    setIndex: 0,
    theme: 'Test Theme',
    cognitiveObjective: 'Test objective',
    questionIds: ['q1', 'q2', 'q3', 'q4', 'q5'],
    pedagogyTags: ['eq-dimension'],
    source: 'system',
    ...overrides,
  };
}

// ── Tests ────────────────────────────────────────────────────────────────────

describe('questionSetPriority', () => {
  // ── getEffectivePriority ──────────────────────────────────────────────

  describe('getEffectivePriority', () => {
    it('returns 3 for teacher sets', () => {
      const set = makeSet({ source: 'teacher' });
      expect(getEffectivePriority(set)).toBe(3);
    });

    it('returns 2 for parent sets', () => {
      const set = makeSet({ source: 'parent' });
      expect(getEffectivePriority(set)).toBe(2);
    });

    it('returns 1 for system sets', () => {
      const set = makeSet({ source: 'system' });
      expect(getEffectivePriority(set)).toBe(1);
    });

    it('uses explicit priority when provided', () => {
      const set = makeSet({ source: 'system', priority: 5 });
      expect(getEffectivePriority(set)).toBe(5);
    });

    it('defaults to system priority when source is undefined', () => {
      const set = makeSet({ source: undefined, priority: undefined });
      expect(getEffectivePriority(set)).toBe(1);
    });
  });

  // ── resolveSetPriority ────────────────────────────────────────────────

  describe('resolveSetPriority', () => {
    it('returns single set unchanged', () => {
      const sets = [makeSet()];
      const result = resolveSetPriority(sets);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('think-feel:EQ_EMPATHY:5-7:0');
    });

    it('teacher set overrides system set for same slot', () => {
      const systemSet = makeSet({ source: 'system', priority: 1 });
      const teacherSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:teacher',
        source: 'teacher',
        priority: 3,
      });

      const result = resolveSetPriority([systemSet, teacherSet]);
      expect(result).toHaveLength(1);
      expect(result[0].source).toBe('teacher');
    });

    it('teacher set beats parent set for same slot', () => {
      const parentSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:parent',
        source: 'parent',
        priority: 2,
      });
      const teacherSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:teacher',
        source: 'teacher',
        priority: 3,
      });

      const result = resolveSetPriority([parentSet, teacherSet]);
      expect(result).toHaveLength(1);
      expect(result[0].source).toBe('teacher');
    });

    it('parent set overrides system set', () => {
      const systemSet = makeSet({ source: 'system', priority: 1 });
      const parentSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:parent',
        source: 'parent',
        priority: 2,
      });

      const result = resolveSetPriority([systemSet, parentSet]);
      expect(result).toHaveLength(1);
      expect(result[0].source).toBe('parent');
    });

    it('handles multiple slots independently', () => {
      const sysSet0 = makeSet({ setIndex: 0 });
      const sysSet1 = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:1',
        setIndex: 1,
        source: 'system',
        priority: 1,
      });
      const teacherSet1 = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:1:teacher',
        setIndex: 1,
        source: 'teacher',
        priority: 3,
      });

      const result = resolveSetPriority([sysSet0, sysSet1, teacherSet1]);
      expect(result).toHaveLength(2);
      // Set 0 remains system
      expect(result.find(s => s.setIndex === 0)?.source).toBe('system');
      // Set 1 is teacher
      expect(result.find(s => s.setIndex === 1)?.source).toBe('teacher');
    });

    it('removes sets overridden by overridesSetId', () => {
      const systemSet = makeSet();
      const teacherSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:teacher',
        subSkillId: 'EQ_EMPATHY',
        ageBand: '6-7',
        setIndex: 0,
        source: 'teacher',
        priority: 3,
        overridesSetId: 'think-feel:EQ_EMPATHY:5-7:0',
      });

      const result = resolveSetPriority([systemSet, teacherSet]);
      // Teacher wins the slot, and overridesSetId removes the system set
      expect(result).toHaveLength(1);
      expect(result[0].source).toBe('teacher');
    });
  });

  // ── selectNextSet ─────────────────────────────────────────────────────

  describe('selectNextSet', () => {
    it('returns null when all sets completed', () => {
      const sets = [makeSet()];
      const result = selectNextSet(sets, [sets[0].id], '6-7');
      expect(result).toBeNull();
    });

    it('selects lowest setIndex first (breadth-first)', () => {
      const set0 = makeSet({ setIndex: 0 });
      const set1 = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:1',
        setIndex: 1,
      });

      const result = selectNextSet([set1, set0], [], '6-7');
      expect(result?.setIndex).toBe(0);
    });

    it('skips completed sets', () => {
      const set0 = makeSet({ setIndex: 0 });
      const set1 = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:1',
        setIndex: 1,
      });

      const result = selectNextSet([set0, set1], [set0.id], '6-7');
      expect(result?.setIndex).toBe(1);
    });

    it('filters by age band', () => {
      const set57 = makeSet({ ageBand: '6-7' });
      const set810 = makeSet({
        id: 'think-feel:EQ_EMPATHY:8-10:0',
        ageBand: '8-10',
      });

      const result = selectNextSet([set57, set810], [], '8-10');
      expect(result?.ageBand).toBe('8-10');
    });

    it('returns null when no sets for band', () => {
      const set57 = makeSet({ ageBand: '6-7' });
      const result = selectNextSet([set57], [], '8-10');
      expect(result).toBeNull();
    });
  });

  // ── mergeSystemAndCustomSets ──────────────────────────────────────────

  describe('mergeSystemAndCustomSets', () => {
    it('combines both lists', () => {
      const system = [makeSet()];
      const custom = [
        makeSet({
          id: 'think-feel:EQ_EMPATHY:5-7:0:teacher',
          source: 'teacher',
        }),
      ];

      const merged = mergeSystemAndCustomSets(system, custom);
      expect(merged).toHaveLength(2);
    });

    it('returns system only when no custom sets', () => {
      const system = [makeSet()];
      const merged = mergeSystemAndCustomSets(system, []);
      expect(merged).toHaveLength(1);
    });
  });

  // ── validateCustomSet ─────────────────────────────────────────────────

  describe('validateCustomSet', () => {
    it('valid set passes', () => {
      const set = makeSet({
        theme: 'Playground Feelings',
        subSkillId: 'EQ_EMPATHY',
        ageBand: '6-7',
        setIndex: 0,
        source: 'teacher',
      });

      const result = validateCustomSet(set, 5);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('rejects fewer than 5 questions', () => {
      const set = makeSet();
      const result = validateCustomSet(set, 3);
      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain('5 questions');
    });

    it('rejects empty theme', () => {
      const set = makeSet({ theme: '' });
      const result = validateCustomSet(set, 5);
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.includes('theme'))).toBe(true);
    });

    it('rejects invalid sub-skill', () => {
      const set = makeSet({ subSkillId: 'INVALID' });
      const result = validateCustomSet(set, 5);
      expect(result.valid).toBe(false);
    });

    it('rejects invalid age band', () => {
      const set = makeSet({ ageBand: '6-8' });
      const result = validateCustomSet(set, 5);
      expect(result.valid).toBe(false);
    });

    it('rejects setIndex > 5', () => {
      const set = makeSet({ setIndex: 6 });
      const result = validateCustomSet(set, 5);
      expect(result.valid).toBe(false);
    });
  });

  // ── validateChoiceCount ───────────────────────────────────────────────

  describe('validateChoiceCount', () => {
    it('allows 3 choices for 3-5 band', () => {
      expect(validateChoiceCount('3-5', 3)).toBeNull();
    });

    it('rejects 4 choices for 3-5 band', () => {
      expect(validateChoiceCount('3-5', 4)).not.toBeNull();
    });

    it('allows 4 choices for 5-7 band', () => {
      expect(validateChoiceCount('6-7', 4)).toBeNull();
    });

    it('rejects 5 choices for 5-7 band', () => {
      expect(validateChoiceCount('6-7', 5)).not.toBeNull();
    });

    it('rejects > 6 choices for any band', () => {
      expect(validateChoiceCount('14-18', 7)).not.toBeNull();
    });
  });

  // ── Integration: Parent uploads → Kid plays ───────────────────────────

  describe('integration: parent upload → kid session', () => {
    it('parent-uploaded set takes priority over system set in gameplay', () => {
      // System sets
      const systemSets = Array.from({ length: 6 }, (_, i) =>
        makeSet({
          id: `think-feel:EQ_EMPATHY:5-7:${i}`,
          setIndex: i,
          source: 'system',
          priority: 1,
        }),
      );

      // Parent uploads set for index 0
      const parentSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:parent',
        setIndex: 0,
        source: 'parent',
        priority: 2,
        questionIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
      });

      // Merge and resolve
      const merged = mergeSystemAndCustomSets(systemSets, [parentSet]);
      const resolved = resolveSetPriority(merged);

      // Set 0 should be the parent's version
      const slot0 = resolved.find(s => s.setIndex === 0);
      expect(slot0?.source).toBe('parent');
      expect(slot0?.questionIds).toContain('p1');

      // Other sets remain system
      const slot1 = resolved.find(s => s.setIndex === 1);
      expect(slot1?.source).toBe('system');

      // Kid's session: select next set
      const nextSet = selectNextSet(resolved, [], '6-7');
      expect(nextSet).not.toBeNull();
      expect(nextSet?.setIndex).toBe(0);
      // It's the parent's set!
      expect(nextSet?.source).toBe('parent');
    });

    it('teacher set overrides both parent and system in gameplay', () => {
      const systemSet = makeSet({ source: 'system', priority: 1 });
      const parentSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:parent',
        source: 'parent',
        priority: 2,
      });
      const teacherSet = makeSet({
        id: 'think-feel:EQ_EMPATHY:5-7:0:teacher',
        source: 'teacher',
        priority: 3,
        questionIds: ['t1', 't2', 't3', 't4', 't5'],
      });

      const merged = mergeSystemAndCustomSets([systemSet], [parentSet, teacherSet]);
      const resolved = resolveSetPriority(merged);

      expect(resolved).toHaveLength(1);
      expect(resolved[0].source).toBe('teacher');
      expect(resolved[0].questionIds).toContain('t1');
    });
  });
});

