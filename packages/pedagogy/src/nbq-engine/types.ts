/**
 * Next Best Question Engine — Domain Types
 *
 * Replaces rule-based selection with scored ranking:
 *
 *   score(question) =
 *     skillGapWeight     (0.30) +
 *     bloomGapWeight     (0.20) +
 *     engagementWeight   (0.20) +
 *     noveltyWeight      (0.15) +
 *     confidencePenalty   (0.15)
 *
 * Picks the highest-scoring question: "Best question for THIS
 * child at THIS moment."
 *
 * Pure data — no behavior, no I/O.
 */

// ── Score Components ─────────────────────────────────────────────────────────

/** Individual scoring components (each 0–1) */
export interface NBQScoreComponents {
  /** How much this question addresses a skill gap (higher = bigger gap to fill) */
  readonly skillGapScore: number;
  /** How well this question matches the target Bloom level (higher = better match) */
  readonly bloomGapScore: number;
  /** How likely this question keeps the child engaged (higher = more engaging) */
  readonly engagementScore: number;
  /** How novel this question is (not recently seen) (higher = more novel) */
  readonly noveltyScore: number;
  /** Penalty for low-confidence areas (higher penalty = reduce difficulty) */
  readonly confidencePenalty: number;
  /** Weighted total score */
  readonly totalScore: number;
}

/** Weight configuration for NBQ scoring */
export interface NBQWeights {
  readonly skillGap: number;
  readonly bloomGap: number;
  readonly engagement: number;
  readonly novelty: number;
  readonly confidencePenalty: number;
}

/** Default weights summing to 1.0 */
export const DEFAULT_NBQ_WEIGHTS: NBQWeights = {
  skillGap: 0.30,
  bloomGap: 0.20,
  engagement: 0.20,
  novelty: 0.15,
  confidencePenalty: 0.15,
};

// ── Candidate ────────────────────────────────────────────────────────────────

/** A question candidate with its scores */
export interface NBQCandidate {
  /** Question ID */
  readonly questionId: string;
  /** Sub-skill ID this question targets */
  readonly subSkillId: string;
  /** Micro-skills this question exercises */
  readonly microSkillIds: readonly string[];
  /** Bloom level of this question */
  readonly bloomLevel: string;
  /** Difficulty level */
  readonly difficulty: string;
  /** Breakdown of score components */
  readonly scores: NBQScoreComponents;
  /** Final rank (1 = best) */
  readonly rank: number;
}

// ── Context for NBQ scoring ──────────────────────────────────────────────────

/** Everything the NBQ engine needs to score candidates */
export interface NBQContext {
  /** Child's current micro-skill mastery */
  readonly microSkillMastery: ReadonlyMap<string, number>;
  /** Child's current sub-skill mastery (accuracy 0–1) */
  readonly subSkillMastery: ReadonlyMap<string, number>;
  /** Target Bloom level for the child's age band */
  readonly targetBloomLevel: string;
  /** Current adaptive zone */
  readonly currentZone: string;
  /** Recently served question IDs (for novelty calculation) */
  readonly recentQuestionIds: readonly string[];
  /** Child's average confidence score (0–1) */
  readonly avgConfidence: number;
  /** Number of questions answered this session */
  readonly questionsAnsweredThisSession: number;
}

