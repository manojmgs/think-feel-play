/**
 * Creative Lab — Question Set Continuity (integration).
 *
 * Asserts:
 *   - Every prompt has a setId + setIndex
 *   - setIndex within a setId is unique 1..5
 *   - All prompts in a setId share the same subSkill + ageBand
 *   - Set registry question IDs match authored prompt IDs
 *   - Each registered complete set's question IDs exist in allCreativeQuestions
 */
import { describe, expect, it } from 'vitest';
import { allCreativeQuestions } from '../data';
import { getCompleteSets } from '../data/sets';

describe('Question set integrity', () => {
  it('every prompt has a setId', () => {
    for (const q of allCreativeQuestions) {
      expect(q.setId).toBeDefined();
      expect(q.setIndex).toBeGreaterThanOrEqual(1);
      expect(q.setIndex).toBeLessThanOrEqual(5);
    }
  });

  it('within each set, setIndex values are unique', () => {
    const bySet = new Map<string, number[]>();
    for (const q of allCreativeQuestions) {
      const arr = bySet.get(q.setId) ?? [];
      arr.push(q.setIndex);
      bySet.set(q.setId, arr);
    }
    for (const [setId, indices] of bySet) {
      const unique = new Set(indices);
      expect(unique.size, `${setId} has duplicate setIndex`).toBe(indices.length);
    }
  });

  it('all prompts in one set share subSkill + ageBand', () => {
    const bySet = new Map<string, { subSkill: string; ageBand: string }>();
    for (const q of allCreativeQuestions) {
      const sig = bySet.get(q.setId);
      if (!sig) {
        bySet.set(q.setId, { subSkill: q.subSkill, ageBand: q.ageBand });
      } else {
        expect(sig.subSkill).toBe(q.subSkill);
        expect(sig.ageBand).toBe(q.ageBand);
      }
    }
  });
});

describe('Set registry ↔ prompt data cross-check', () => {
  it('every question ID in a registered complete set exists in allCreativeQuestions', () => {
    const authored = new Set(allCreativeQuestions.map(q => q.id));
    for (const set of getCompleteSets()) {
      for (const qid of set.questionIds) {
        expect(authored.has(qid), `Set "${set.id}" references missing prompt "${qid}"`).toBe(true);
      }
    }
  });

  it('complete sets have exactly 5 question IDs', () => {
    for (const set of getCompleteSets()) {
      expect(set.questionIds.length).toBe(5);
    }
  });
});

