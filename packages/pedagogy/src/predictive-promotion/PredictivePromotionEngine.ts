/**
 * Predictive Promotion Engine — Engine
 *
 * Predicts band readiness BEFORE child finishes all sets.
 * Faster learners don't get stuck; respects Vygotsky.
 *
 *   if predicted_success(next_band) > 75% → early promotion
 *
 * Complements BandPromotionStrategy (which requires full set completion).
 *
 * Pure logic — no I/O, no side effects.
 */

import type {
  ReadinessScore,
  ReadinessWeights,
  PromotionPrediction,
  PredictivePromotionConfig,
} from './types';
import { DEFAULT_READINESS_WEIGHTS, DEFAULT_PREDICTIVE_PROMOTION_CONFIG } from './types';
import type { ConfidenceScore } from '../confidence-scoring/types';
import type { MicroSkillGraph, MicroSkillMastery } from '../micro-skill-graph/types';
import type { ZoneState } from '../adaptive-zones/types';
import type { SkillMastery } from '../adaptive-engine/types';

/** Bloom levels per band (for readiness checking) */
const NEXT_BAND_MAP: Record<string, string> = {
  '3-5': '5-7',
  '5-7': '8-10',
  '8-10': '11-13',
  '11-13': '14-17',
};

export class PredictivePromotionEngine {
  private readonly config: PredictivePromotionConfig;
  private readonly weights: ReadinessWeights;

  constructor(
    config: Partial<PredictivePromotionConfig> = {},
    weights: Partial<ReadinessWeights> = {},
  ) {
    this.config = { ...DEFAULT_PREDICTIVE_PROMOTION_CONFIG, ...config };
    this.weights = { ...DEFAULT_READINESS_WEIGHTS, ...weights };
  }

  /**
   * Predict whether the child is ready for the next age band.
   */
  predict(
    currentBand: string,
    setsCompleted: number,
    totalSetsRequired: number,
    confidenceScores: readonly ConfidenceScore[],
    zoneState: ZoneState | null,
    masteryMap: ReadonlyMap<string, SkillMastery>,
    sessionsAnalyzed: number,
  ): PromotionPrediction {
    const targetBand = NEXT_BAND_MAP[currentBand] ?? null;

    // Guard: not enough data
    if (sessionsAnalyzed < this.config.minSessionsForPrediction) {
      return this.holdPrediction(currentBand, targetBand, setsCompleted, totalSetsRequired, 'Insufficient session data for prediction.');
    }

    // Guard: too early in current band
    if (setsCompleted < this.config.minSetsBeforeEarlyPromotion) {
      return this.holdPrediction(currentBand, targetBand, setsCompleted, totalSetsRequired, 'Not enough sets completed for early promotion.');
    }

    // Guard: no next band
    if (!targetBand) {
      return this.holdPrediction(currentBand, null, setsCompleted, totalSetsRequired, 'Already at highest age band.');
    }

    const readiness = this.computeReadiness(confidenceScores, zoneState, masteryMap);
    const predictedSuccess = readiness.overall - this.config.earlyPromotionConfidencePenalty;
    const recommendation = predictedSuccess >= this.config.promotionThreshold ? 'promote' : 'hold';

    return {
      readiness,
      predictedSuccess: Math.max(0, predictedSuccess),
      recommendation,
      targetBand: recommendation === 'promote' ? targetBand : null,
      currentBand,
      reason: this.explainPrediction(readiness, recommendation, targetBand),
      confidence: Math.min(sessionsAnalyzed / 8, 0.95),
      setsCompleted,
      totalSetsRequired,
    };
  }

  // ── Private ──

  private computeReadiness(
    confidenceScores: readonly ConfidenceScore[],
    zoneState: ZoneState | null,
    masteryMap: ReadonlyMap<string, SkillMastery>,
  ): ReadinessScore {
    const confidenceAvg = this.computeConfidenceAvg(confidenceScores);
    const zoneStability = this.computeZoneStability(zoneState);
    const progressionSpeed = this.computeProgressionSpeed(masteryMap);
    const microSkillCoverage = this.computeMicroSkillCoverage(masteryMap);
    const bloomReadiness = this.computeBloomReadiness(confidenceScores);

    const overall =
      microSkillCoverage * this.weights.microSkillCoverage +
      confidenceAvg * this.weights.confidenceAvg +
      zoneStability * this.weights.zoneStability +
      progressionSpeed * this.weights.progressionSpeed +
      bloomReadiness * this.weights.bloomReadiness;

    return { microSkillCoverage, confidenceAvg, zoneStability, progressionSpeed, bloomReadiness, overall };
  }

  private computeConfidenceAvg(scores: readonly ConfidenceScore[]): number {
    if (scores.length === 0) return 0;
    const recent = scores.slice(-10);
    return recent.reduce((s, c) => s + c.value, 0) / recent.length;
  }

  private computeZoneStability(zoneState: ZoneState | null): number {
    if (!zoneState) return 0.5;
    if (zoneState.stable && (zoneState.currentZone === 'comfort' || zoneState.currentZone === 'learning')) {
      return 0.9;
    }
    if (zoneState.currentZone === 'learning') return 0.7;
    if (zoneState.currentZone === 'comfort') return 0.8;
    return 0.3;
  }

  private computeProgressionSpeed(masteryMap: ReadonlyMap<string, SkillMastery>): number {
    const skills = Array.from(masteryMap.values());
    if (skills.length === 0) return 0;
    const mastered = skills.filter((s) => s.mastery === 'mastered' || s.mastery === 'proficient');
    return mastered.length / skills.length;
  }

  private computeMicroSkillCoverage(masteryMap: ReadonlyMap<string, SkillMastery>): number {
    // Use sub-skill accuracy as a proxy for micro-skill coverage
    const skills = Array.from(masteryMap.values());
    if (skills.length === 0) return 0;
    const avgAccuracy = skills.reduce((s, sk) => s + sk.accuracy, 0) / skills.length;
    return avgAccuracy;
  }

  private computeBloomReadiness(scores: readonly ConfidenceScore[]): number {
    // Children confident in current Bloom level → ready for next
    const confidentCount = scores.filter((s) => s.category === 'confident-correct').length;
    return Math.min(confidentCount / Math.max(scores.length, 1), 1.0);
  }

  private explainPrediction(readiness: ReadinessScore, rec: string, target: string | null): string {
    const pct = Math.round(readiness.overall * 100);
    if (rec === 'promote') {
      return `Ready for ${target} (${pct}% readiness). Strong confidence and stable learning zone.`;
    }
    return `Not yet ready (${pct}% readiness). Needs to strengthen current band skills.`;
  }

  private holdPrediction(
    current: string,
    target: string | null,
    sets: number,
    total: number,
    reason: string,
  ): PromotionPrediction {
    return {
      readiness: { microSkillCoverage: 0, confidenceAvg: 0, zoneStability: 0, progressionSpeed: 0, bloomReadiness: 0, overall: 0 },
      predictedSuccess: 0,
      recommendation: 'needs-more-data',
      targetBand: null,
      currentBand: current,
      reason,
      confidence: 0.2,
      setsCompleted: sets,
      totalSetsRequired: total,
    };
  }
}

