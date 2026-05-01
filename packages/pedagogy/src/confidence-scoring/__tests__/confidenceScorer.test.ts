/**
 * Confidence Scorer — Unit Tests
 *
 * Tests scoring logic, edge cases, weight tuning.
 */

import { describe, it, expect } from 'vitest';
import { ConfidenceScorer } from '../ConfidenceScorer';
import type { ResponseMetrics } from '../types';

function makeMetrics(overrides: Partial<ResponseMetrics> = {}): ResponseMetrics {
  return {
    correct: true,
    responseTimeMs: 5000,
    hintsUsed: 0,
    answerChanges: 0,
    optionsExamined: 3,
    totalOptions: 4,
    attempts: 1,
    ...overrides,
  };
}

describe('ConfidenceScorer', () => {
  const scorer = new ConfidenceScorer();

  describe('categorize', () => {
    it('classifies fast + correct + explored as confident-correct', () => {
      const result = scorer.score(makeMetrics({
        correct: true, responseTimeMs: 2000, optionsExamined: 3, totalOptions: 4,
      }));
      expect(result.category).toBe('confident-correct');
      expect(result.value).toBeGreaterThan(0.7);
    });

    it('classifies fast + correct + low exploration as lucky-guess', () => {
      const result = scorer.score(makeMetrics({
        correct: true, responseTimeMs: 1500, optionsExamined: 1, totalOptions: 4,
      }));
      expect(result.category).toBe('lucky-guess');
    });

    it('classifies slow + correct + hints as confused-correct', () => {
      const result = scorer.score(makeMetrics({
        correct: true, responseTimeMs: 12000, hintsUsed: 2, answerChanges: 2,
      }));
      expect(result.category).toBe('confused-correct');
    });

    it('classifies incorrect as struggling regardless of speed', () => {
      const fast = scorer.score(makeMetrics({ correct: false, responseTimeMs: 1000 }));
      const slow = scorer.score(makeMetrics({ correct: false, responseTimeMs: 20000 }));
      expect(fast.category).toBe('struggling');
      expect(slow.category).toBe('struggling');
    });
  });

  describe('components', () => {
    it('speed score = 1.0 for very fast responses', () => {
      const r = scorer.score(makeMetrics({ responseTimeMs: 500 }));
      expect(r.components.speedScore).toBe(1.0);
    });

    it('speed score approaches 0.2 for very slow responses', () => {
      const r = scorer.score(makeMetrics({ responseTimeMs: 30000 }));
      expect(r.components.speedScore).toBeLessThanOrEqual(0.2);
    });

    it('independence score = 1.0 with no hints', () => {
      const r = scorer.score(makeMetrics({ hintsUsed: 0 }));
      expect(r.components.independenceScore).toBe(1.0);
    });

    it('independence score degrades with hints', () => {
      const h1 = scorer.score(makeMetrics({ hintsUsed: 1 }));
      const h3 = scorer.score(makeMetrics({ hintsUsed: 3 }));
      expect(h1.components.independenceScore).toBeGreaterThan(h3.components.independenceScore);
    });

    it('decisiveness score = 1.0 with no answer changes', () => {
      const r = scorer.score(makeMetrics({ answerChanges: 0 }));
      expect(r.components.decisivenessScore).toBe(1.0);
    });
  });

  describe('batchScore', () => {
    it('scores multiple items', () => {
      const results = scorer.batchScore([
        makeMetrics({ correct: true }),
        makeMetrics({ correct: false }),
      ]);
      expect(results).toHaveLength(2);
      expect(results[0].category).not.toBe(results[1].category);
    });
  });

  describe('averageConfidence', () => {
    it('returns 0 for empty input', () => {
      expect(scorer.averageConfidence([])).toBe(0);
    });

    it('computes correct average', () => {
      const scores = scorer.batchScore([
        makeMetrics({ correct: true, responseTimeMs: 2000, optionsExamined: 4, totalOptions: 4 }),
        makeMetrics({ correct: true, responseTimeMs: 2000, optionsExamined: 4, totalOptions: 4 }),
      ]);
      const avg = scorer.averageConfidence(scores);
      expect(avg).toBeGreaterThan(0);
      expect(avg).toBeLessThanOrEqual(1);
    });
  });

  describe('reasoning', () => {
    it('provides human-readable explanation', () => {
      const r = scorer.score(makeMetrics());
      expect(r.reasoning).toBeTruthy();
      expect(typeof r.reasoning).toBe('string');
      expect(r.reasoning.length).toBeGreaterThan(10);
    });
  });
});

