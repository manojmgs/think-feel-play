/**
 * NBQ Engine — Unit Tests
 *
 * Tests scoring logic, ranking, weight tuning, edge cases.
 */

import { describe, it, expect } from 'vitest';
import { NextBestQuestionEngine } from '../NextBestQuestionEngine';
import type { NBQContext } from '../types';

function makeContext(overrides: Partial<NBQContext> = {}): NBQContext {
  return {
    microSkillMastery: new Map(),
    subSkillMastery: new Map([['EQ_EMPATHY', 0.5]]),
    targetBloomLevel: 'UNDERSTAND',
    currentZone: 'learning',
    recentQuestionIds: [],
    avgConfidence: 0.6,
    questionsAnsweredThisSession: 3,
    ...overrides,
  };
}

describe('NextBestQuestionEngine', () => {
  const nbq = new NextBestQuestionEngine();

  describe('scoreCandidate', () => {
    it('scores higher for bigger skill gap', () => {
      const ctx = makeContext({ subSkillMastery: new Map([['EQ_EMPATHY', 0.2]]) });
      const score = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'UNDERSTAND', 'easy', ctx);
      expect(score.skillGapScore).toBeGreaterThan(0.5);
    });

    it('scores lower for already-mastered skill', () => {
      const ctx = makeContext({ subSkillMastery: new Map([['EQ_EMPATHY', 0.95]]) });
      const score = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'UNDERSTAND', 'easy', ctx);
      expect(score.skillGapScore).toBeLessThan(0.2);
    });

    it('gives 0 novelty to recently-seen questions', () => {
      const ctx = makeContext({ recentQuestionIds: ['q1'] });
      const score = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'UNDERSTAND', 'easy', ctx);
      expect(score.noveltyScore).toBe(0);
    });

    it('gives high novelty to unseen questions', () => {
      const ctx = makeContext({ recentQuestionIds: [] });
      const score = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'UNDERSTAND', 'easy', ctx);
      expect(score.noveltyScore).toBe(1.0);
    });

    it('penalizes frustration zone', () => {
      const ctx = makeContext({ currentZone: 'frustration', avgConfidence: 0.2 });
      const score = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'UNDERSTAND', 'easy', ctx);
      expect(score.confidencePenalty).toBeGreaterThan(0.5);
    });

    it('bloom gap = 1.0 for exact match', () => {
      const ctx = makeContext({ targetBloomLevel: 'APPLY' });
      const score = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'APPLY', 'easy', ctx);
      expect(score.bloomGapScore).toBe(1.0);
    });

    it('bloom gap decreases with distance', () => {
      const ctx = makeContext({ targetBloomLevel: 'APPLY' });
      const close = nbq.scoreCandidate('q1', 'EQ_EMPATHY', [], 'UNDERSTAND', 'easy', ctx);
      const far = nbq.scoreCandidate('q2', 'EQ_EMPATHY', [], 'CREATE', 'easy', ctx);
      expect(close.bloomGapScore).toBeGreaterThan(far.bloomGapScore);
    });
  });

  describe('rankCandidates', () => {
    it('returns candidates sorted by total score descending', () => {
      const candidates = [
        { questionId: 'q1', subSkillId: 'EQ_EMPATHY', microSkillIds: [], bloomLevel: 'UNDERSTAND', difficulty: 'easy' },
        { questionId: 'q2', subSkillId: 'EQ_EMPATHY', microSkillIds: [], bloomLevel: 'CREATE', difficulty: 'easy' },
      ];
      const ctx = makeContext({ targetBloomLevel: 'UNDERSTAND' });
      const ranked = nbq.rankCandidates(candidates, ctx);

      expect(ranked[0].rank).toBe(1);
      expect(ranked[1].rank).toBe(2);
      expect(ranked[0].scores.totalScore).toBeGreaterThanOrEqual(ranked[1].scores.totalScore);
    });
  });

  describe('selectNext', () => {
    it('returns null for empty candidates', () => {
      expect(nbq.selectNext([], makeContext())).toBeNull();
    });

    it('returns best candidate', () => {
      const candidates = [
        { questionId: 'q-hard', subSkillId: 'EQ_EMPATHY', microSkillIds: [], bloomLevel: 'CREATE', difficulty: 'expert' },
        { questionId: 'q-match', subSkillId: 'EQ_EMPATHY', microSkillIds: [], bloomLevel: 'UNDERSTAND', difficulty: 'easy' },
      ];
      const best = nbq.selectNext(candidates, makeContext());
      expect(best).not.toBeNull();
      expect(best!.rank).toBe(1);
    });
  });
});

