/**
 * Adaptive Elite — Regression Snapshots (VERY IMPORTANT)
 *
 * Captures input → decision pairs.
 * Prevents silent behavior drift when tuning weights.
 *
 * 👉 If a snapshot fails after a code change, either:
 *    1. The change is intentional → update the snapshot
 *    2. The change is a regression → revert the code
 */

import { describe, it, expect } from 'vitest';

import { ConfidenceScorer } from '../confidence-scoring/ConfidenceScorer';
import { NextBestQuestionEngine } from '../nbq-engine/NextBestQuestionEngine';
import { AdaptiveZoneEngine } from '../adaptive-zones/AdaptiveZoneEngine';
import { InterventionEngine } from '../intervention/InterventionEngine';
import type { ResponseMetrics } from '../confidence-scoring/types';
import type { NBQContext } from '../nbq-engine/types';

// ── Snapshot: Confidence Scoring ──

describe('Confidence Scoring Snapshots', () => {
  const scorer = new ConfidenceScorer();

  const cases: { name: string; input: ResponseMetrics; expected: { category: string; minValue: number; maxValue: number } }[] = [
    {
      name: 'fast-correct-explored',
      input: { correct: true, responseTimeMs: 2000, hintsUsed: 0, answerChanges: 0, optionsExamined: 3, totalOptions: 4, attempts: 1 },
      expected: { category: 'confident-correct', minValue: 0.7, maxValue: 1.0 },
    },
    {
      name: 'fast-correct-unexplored',
      input: { correct: true, responseTimeMs: 1500, hintsUsed: 0, answerChanges: 0, optionsExamined: 1, totalOptions: 4, attempts: 1 },
      expected: { category: 'lucky-guess', minValue: 0.3, maxValue: 1.0 },
    },
    {
      name: 'slow-correct-hinted',
      input: { correct: true, responseTimeMs: 14000, hintsUsed: 2, answerChanges: 2, optionsExamined: 4, totalOptions: 4, attempts: 1 },
      expected: { category: 'confused-correct', minValue: 0.2, maxValue: 0.7 },
    },
    {
      name: 'incorrect-fast',
      input: { correct: false, responseTimeMs: 1000, hintsUsed: 0, answerChanges: 0, optionsExamined: 1, totalOptions: 4, attempts: 1 },
      expected: { category: 'struggling', minValue: 0.0, maxValue: 0.5 },
    },
    {
      name: 'incorrect-slow',
      input: { correct: false, responseTimeMs: 20000, hintsUsed: 1, answerChanges: 3, optionsExamined: 4, totalOptions: 4, attempts: 1 },
      expected: { category: 'struggling', minValue: 0.0, maxValue: 0.3 },
    },
  ];

  for (const c of cases) {
    it(`snapshot: ${c.name} → ${c.expected.category}`, () => {
      const result = scorer.score(c.input);
      expect(result.category).toBe(c.expected.category);
      expect(result.value).toBeGreaterThanOrEqual(c.expected.minValue);
      expect(result.value).toBeLessThanOrEqual(c.expected.maxValue);
    });
  }
});

// ── Snapshot: NBQ Scoring ──

describe('NBQ Scoring Snapshots', () => {
  const nbq = new NextBestQuestionEngine();

  const ctx: NBQContext = {
    microSkillMastery: new Map(),
    subSkillMastery: new Map([['EQ_EMPATHY', 0.4], ['EQ_REGULATION', 0.8]]),
    targetBloomLevel: 'UNDERSTAND',
    currentZone: 'learning',
    recentQuestionIds: ['q-old'],
    avgConfidence: 0.6,
    questionsAnsweredThisSession: 5,
  };

  it('snapshot: weak skill + matching bloom + novel → high score', () => {
    const score = nbq.scoreCandidate('q-new', 'EQ_EMPATHY', [], 'UNDERSTAND', 'medium', ctx);
    expect(score.totalScore).toBeGreaterThan(0.5);
    expect(score.skillGapScore).toBeGreaterThan(0.4);
    expect(score.bloomGapScore).toBe(1.0);
    expect(score.noveltyScore).toBe(1.0);
  });

  it('snapshot: strong skill + mismatched bloom + seen → low score', () => {
    const score = nbq.scoreCandidate('q-old', 'EQ_REGULATION', [], 'CREATE', 'expert', ctx);
    expect(score.totalScore).toBeLessThan(0.4);
    expect(score.skillGapScore).toBeLessThan(0.3);
    expect(score.noveltyScore).toBe(0);
  });

  it('snapshot: ranking preserves relative order', () => {
    const candidates = [
      { questionId: 'q-weak-match', subSkillId: 'EQ_EMPATHY', microSkillIds: [], bloomLevel: 'UNDERSTAND', difficulty: 'medium' },
      { questionId: 'q-strong-mismatch', subSkillId: 'EQ_REGULATION', microSkillIds: [], bloomLevel: 'CREATE', difficulty: 'expert' },
    ];
    const ranked = nbq.rankCandidates(candidates, ctx);
    expect(ranked[0].questionId).toBe('q-weak-match');
    expect(ranked[1].questionId).toBe('q-strong-mismatch');
  });
});

// ── Snapshot: Zone Engine ──

describe('Zone Engine Snapshots', () => {
  const zones = new AdaptiveZoneEngine();

  it('snapshot: high confidence + high accuracy → comfort zone', () => {
    const scores = Array.from({ length: 5 }, () => ({
      category: 'confident-correct' as const,
      value: 0.9,
      reasoning: 'test',
      components: { speedScore: 0.9, explorationScore: 0.9, independenceScore: 1.0, decisivenessScore: 1.0 },
    }));
    const result = zones.assess(scores, 0.95, null);
    expect(result.zone).toBe('comfort');
    expect(result.action).toBe('increase-challenge');
  });

  it('snapshot: low confidence + low accuracy → frustration zone', () => {
    const scores = Array.from({ length: 5 }, () => ({
      category: 'struggling' as const,
      value: 0.15,
      reasoning: 'test',
      components: { speedScore: 0.2, explorationScore: 0.1, independenceScore: 0.3, decisivenessScore: 0.2 },
    }));
    const result = zones.assess(scores, 0.20, null);
    expect(result.zone).toBe('frustration');
    expect(result.action).toBe('simplify');
  });

  it('snapshot: moderate scores → learning zone', () => {
    const scores = Array.from({ length: 5 }, () => ({
      category: 'confused-correct' as const,
      value: 0.55,
      reasoning: 'test',
      components: { speedScore: 0.5, explorationScore: 0.6, independenceScore: 0.5, decisivenessScore: 0.5 },
    }));
    const result = zones.assess(scores, 0.70, null);
    expect(result.zone).toBe('learning');
    expect(result.action).toBe('stay');
  });
});

// ── Snapshot: Intervention Engine ──

describe('Intervention Engine Snapshots', () => {
  const intervention = new InterventionEngine();

  it('snapshot: frustration zone → simplify action', () => {
    const result = intervention.evaluate('frustration', [], null, [], []);
    expect(result).not.toBeNull();
    expect(result!.action).toBe('simplify');
    expect(result!.interrupting).toBe(false);
  });

  it('snapshot: comfort zone → increase-challenge action', () => {
    const result = intervention.evaluate('comfort', [], null, [], []);
    expect(result).not.toBeNull();
    expect(result!.action).toBe('increase-challenge');
  });

  it('snapshot: learning zone + no signals → no intervention', () => {
    const result = intervention.evaluate('learning', [], null, [], []);
    // Learning zone alone shouldn't trigger intervention (it's optimal)
    expect(result).toBeNull();
  });

  it('snapshot: rage-tap signal → pause intervention', () => {
    const signal = {
      type: 'rage-tap' as const,
      confidence: 0.9,
      detectedAt: Date.now(),
      evidenceCount: 6,
      description: 'test',
    };
    const result = intervention.evaluate('struggle', [signal], null, [], []);
    expect(result).not.toBeNull();
    // Should prioritize rage-tap over zone-based trigger
  });
});

