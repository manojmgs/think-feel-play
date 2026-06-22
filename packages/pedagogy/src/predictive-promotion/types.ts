/**
 * Predictive Promotion — Domain Types
 *
 * Predicts band readiness BEFORE the child finishes all sets.
 *
 *   if predicted_success(next_band) > 75% → early promotion
 *
 * Benefits:
 *   - Faster learners don't get stuck
 *   - Better engagement (no boredom from repetition)
 *   - Respects Vygotsky: if the child is ready, advance
 *
 * Complements BandPromotionStrategy (which requires all sets complete).
 *
 * Pure data — no behavior, no I/O.
 */

// ── Readiness Score ──────────────────────────────────────────────────────────

/** Components that contribute to readiness prediction */
export interface ReadinessScore {
  /** What % of micro-skills for the next band are already demonstrated (0–1) */
  readonly microSkillCoverage: number;
  /** Average confidence in current-band questions (0–1) */
  readonly confidenceAvg: number;
  /** How stable is the child in the learning/comfort zone (0–1) */
  readonly zoneStability: number;
  /** Speed of progression through recent sets (0–1, 1 = very fast) */
  readonly progressionSpeed: number;
  /** Bloom level readiness for next band (0–1) */
  readonly bloomReadiness: number;
  /** Overall readiness (weighted composite, 0–1) */
  readonly overall: number;
}

/** Weights for readiness scoring */
export interface ReadinessWeights {
  readonly microSkillCoverage: number;
  readonly confidenceAvg: number;
  readonly zoneStability: number;
  readonly progressionSpeed: number;
  readonly bloomReadiness: number;
}

/** Default weights */
export const DEFAULT_READINESS_WEIGHTS: ReadinessWeights = {
  microSkillCoverage: 0.25,
  confidenceAvg: 0.25,
  zoneStability: 0.20,
  progressionSpeed: 0.15,
  bloomReadiness: 0.15,
};

// ── Promotion Prediction ─────────────────────────────────────────────────────

/** Prediction result */
export interface PromotionPrediction {
  /** Readiness score breakdown */
  readonly readiness: ReadinessScore;
  /** Predicted success rate in next band (0–1) */
  readonly predictedSuccess: number;
  /** Recommended action */
  readonly recommendation: 'promote' | 'hold' | 'needs-more-data';
  /** If promote: which band to promote to */
  readonly targetBand: string | null;
  /** Current band */
  readonly currentBand: string;
  /** Human-readable reasoning */
  readonly reason: string;
  /** Confidence in this prediction (0–1) */
  readonly confidence: number;
  /** Sets already completed in current band */
  readonly setsCompleted: number;
  /** Total sets required in current band */
  readonly totalSetsRequired: number;
}

// ── Configuration ────────────────────────────────────────────────────────────

/** Promotion prediction thresholds */
export interface PredictivePromotionConfig {
  /** Min overall readiness to recommend early promotion (0–1) */
  readonly promotionThreshold: number;
  /** Min sessions analyzed before prediction is trusted */
  readonly minSessionsForPrediction: number;
  /** Min sets completed before early promotion can trigger */
  readonly minSetsBeforeEarlyPromotion: number;
  /** Max confidence penalty for early promotion (conservative guard) */
  readonly earlyPromotionConfidencePenalty: number;
}

/** Conservative defaults (prioritize accuracy over speed) */
export const DEFAULT_PREDICTIVE_PROMOTION_CONFIG: PredictivePromotionConfig = {
  promotionThreshold: 0.75,
  minSessionsForPrediction: 3,
  minSetsBeforeEarlyPromotion: 3,
  earlyPromotionConfidencePenalty: 0.10,
};

