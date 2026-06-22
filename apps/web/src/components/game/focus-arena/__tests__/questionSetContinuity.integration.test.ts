/**
 * Focus Arena — Set continuity + registry cross-check.
 *
 * Asserts:
 *   - Every challenge has setId + setIndex 1..5
 *   - setIndex unique within a set
 *   - All challenges in one set share subSkill + ageBand
 *   - Every question ID in a registered complete set exists in allExecChallenges
 */
import { describe, expect, it } from 'vitest';
import { allExecChallenges } from '../data';
import { getCompleteSets } from '../data/sets';

describe('Set integrity', () => {
  it('every challenge has setId + setIndex 1..5', () => {
    for (const c of allExecChallenges) {
      expect(c.setId).toBeDefined();
      expect(c.setIndex).toBeGreaterThanOrEqual(1);
      expect(c.setIndex).toBeLessThanOrEqual(5);
    }
  });

  it('setIndex unique within a set', () => {
    const map = new Map<string, number[]>();
    for (const c of allExecChallenges) {
      const arr = map.get(c.setId) ?? [];
      arr.push(c.setIndex);
      map.set(c.setId, arr);
    }
    for (const [setId, idxs] of map) {
      expect(new Set(idxs).size, `${setId} duplicate setIndex`).toBe(idxs.length);
    }
  });

  it('all challenges in one set share subSkill + ageBand', () => {
    const bySet = new Map<string, { subSkill: string; ageBand: string }>();
    for (const c of allExecChallenges) {
      const sig = bySet.get(c.setId);
      if (!sig) {
        bySet.set(c.setId, { subSkill: c.subSkill, ageBand: c.ageBand });
      } else {
        expect(sig.subSkill, `${c.setId} subSkill mismatch`).toBe(c.subSkill);
        expect(sig.ageBand, `${c.setId} ageBand mismatch`).toBe(c.ageBand);
      }
    }
  });
});

describe('Set registry ↔ challenge data cross-check', () => {
  it('every question ID in a registered complete set exists in allExecChallenges', () => {
    const authored = new Set(allExecChallenges.map(c => c.id));
    for (const set of getCompleteSets()) {
      for (const qid of set.questionIds) {
        expect(authored.has(qid), `Set "${set.id}" references missing challenge "${qid}"`).toBe(true);
      }
    }
  });

  it('complete sets have exactly 5 question IDs', () => {
    for (const set of getCompleteSets()) {
      expect(set.questionIds.length).toBe(5);
    }
  });
});

