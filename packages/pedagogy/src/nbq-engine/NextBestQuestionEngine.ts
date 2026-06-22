/**
 * Next Best Question Engine — Engine
 *
 * Scores and ranks question candidates using a multi-factor model:
 *   score(q) = skillGap×0.30 + bloomGap×0.20 + engagement×0.20
 *            + novelty×0.15 + confidencePenalty×0.15
 *
 * Picks the highest-scoring question:
 *   "Best question for THIS child at THIS moment"
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  NBQScoreComponents,
  NBQCandidate,
  NBQContext,
  NBQWeights,
} from './types';
import { DEFAULT_NBQ_WEIGHTS } from './types';

/** Bloom level ordering for gap calculation */
const BLOOM_ORDER = ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'];

export class NextBestQuestionEngine {
  private readonly weights: NBQWeights;

  constructor(weights: Partial<NBQWeights> = {}) {
    this.weights = { ...DEFAULT_NBQ_WEIGHTS, ...weights };
  }

  /**
   * Score a single question candidate.
   */
  scoreCandidate(
    questionId: string,
    subSkillId: string,
    microSkillIds: readonly string[],
    bloomLevel: string,
    difficulty: string,
    context: NBQContext,
  ): NBQScoreComponents {
    const skillGapScore = this.computeSkillGap(subSkillId, microSkillIds, context);
    const bloomGapScore = this.computeBloomGap(bloomLevel, context.targetBloomLevel);
    const engagementScore = this.computeEngagement(context);
    const noveltyScore = this.computeNovelty(questionId, context.recentQuestionIds);
    const confidencePenalty = this.computeConfidencePenalty(context.avgConfidence, context.currentZone);

    const totalScore =
      skillGapScore * this.weights.skillGap +
      bloomGapScore * this.weights.bloomGap +
      engagementScore * this.weights.engagement +
      noveltyScore * this.weights.novelty -
      confidencePenalty * this.weights.confidencePenalty;

    return {
      skillGapScore,
      bloomGapScore,
      engagementScore,
      noveltyScore,
      confidencePenalty,
      totalScore: Math.max(0, Math.min(1, totalScore)),
    };
  }

  /**
   * Rank multiple candidates and return sorted list.
   */
  rankCandidates(
    candidates: readonly { questionId: string; subSkillId: string; microSkillIds: readonly string[]; bloomLevel: string; difficulty: string }[],
    context: NBQContext,
  ): readonly NBQCandidate[] {
    const scored = candidates.map((c) => {
      const scores = this.scoreCandidate(c.questionId, c.subSkillId, c.microSkillIds, c.bloomLevel, c.difficulty, context);
      return { ...c, scores, rank: 0 } as NBQCandidate;
    });

    const sorted = [...scored].sort((a, b) => b.scores.totalScore - a.scores.totalScore);
    return sorted.map((c, i) => ({ ...c, rank: i + 1 }));
  }

  /**
   * Select the single best question.
   */
  selectNext(
    candidates: readonly { questionId: string; subSkillId: string; microSkillIds: readonly string[]; bloomLevel: string; difficulty: string }[],
    context: NBQContext,
  ): NBQCandidate | null {
    const ranked = this.rankCandidates(candidates, context);
    return ranked.length > 0 ? ranked[0] : null;
  }

  // ── Private Scoring Functions ──

  private computeSkillGap(
    subSkillId: string,
    microSkillIds: readonly string[],
    context: NBQContext,
  ): number {
    // Higher score = bigger gap to fill (more valuable to practice)
    const subSkillMastery = context.subSkillMastery.get(subSkillId) ?? 0;
    const subSkillGap = 1.0 - subSkillMastery;

    if (microSkillIds.length === 0) return subSkillGap;

    // Average micro-skill gap
    const microGaps = microSkillIds.map((id) => 1.0 - (context.microSkillMastery.get(id) ?? 0));
    const avgMicroGap = microGaps.reduce((a, b) => a + b, 0) / microGaps.length;

    // Weight: 40% sub-skill, 60% micro-skill (more granular = more valuable)
    return subSkillGap * 0.4 + avgMicroGap * 0.6;
  }

  private computeBloomGap(questionBloom: string, targetBloom: string): number {
    const qIdx = BLOOM_ORDER.indexOf(questionBloom);
    const tIdx = BLOOM_ORDER.indexOf(targetBloom);
    if (qIdx === -1 || tIdx === -1) return 0.5;

    // Perfect match = 1.0, one level off = 0.7, two levels = 0.4
    const distance = Math.abs(qIdx - tIdx);
    return Math.max(0, 1.0 - distance * 0.3);
  }

  private computeEngagement(context: NBQContext): number {
    // Zone-based engagement prediction
    const zoneScores: Record<string, number> = {
      comfort: 0.4,    // too easy = low engagement
      learning: 0.9,   // optimal = high engagement
      struggle: 0.6,   // hard but productive
      frustration: 0.2, // too hard = disengagement
    };
    return zoneScores[context.currentZone] ?? 0.5;
  }

  private computeNovelty(questionId: string, recentIds: readonly string[]): number {
    if (recentIds.includes(questionId)) return 0; // Already seen = 0 novelty
    // Novelty decays based on session progress
    return 1.0;
  }

  private computeConfidencePenalty(avgConfidence: number, zone: string): number {
    // Low confidence + difficult zone = high penalty (avoid frustration)
    if (zone === 'frustration') return 0.8;
    if (zone === 'struggle' && avgConfidence < 0.4) return 0.5;
    if (avgConfidence < 0.3) return 0.4;
    return 0;
  }
}

