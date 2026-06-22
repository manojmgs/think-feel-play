/**
 * Confidence Scoring — Domain Types
 *
 * Two children both "correct" ≠ same understanding.
 * Confidence scoring derives HOW the child answered, not just WHAT.
 *
 * Categories:
 *   - confident-correct: fast, no hints, examined options → true mastery
 *   - lucky-guess: fast, few options examined, correct → surface only
 *   - confused-correct: slow, hints used, answer changes → fragile knowledge
 *   - struggling: slow or fast, incorrect, multiple attempts → needs support
 *
 * Pure data — no behavior, no I/O.
 */

// ── Response Metrics (raw input from UI) ─────────────────────────────────────

/** Raw behavioral metrics captured per question response */
export interface ResponseMetrics {
  /** Whether the answer was correct (qualityRank-based) */
  readonly correct: boolean;
  /** Time from question display to answer submission (ms) */
  readonly responseTimeMs: number;
  /** Number of hints requested */
  readonly hintsUsed: number;
  /** Number of answer changes before final submission */
  readonly answerChanges: number;
  /** Number of options the child examined/hovered */
  readonly optionsExamined: number;
  /** Total available options */
  readonly totalOptions: number;
  /** Number of attempts (1 = first try) */
  readonly attempts: number;
}

// ── Confidence Classification ────────────────────────────────────────────────

/** The four confidence categories */
export type ConfidenceCategory =
  | 'confident-correct'
  | 'lucky-guess'
  | 'confused-correct'
  | 'struggling';

/** Scored confidence result */
export interface ConfidenceScore {
  /** Category classification */
  readonly category: ConfidenceCategory;
  /** Confidence value 0–1 (1 = highly confident mastery) */
  readonly value: number;
  /** Human-readable reasoning for explainability */
  readonly reasoning: string;
  /** Sub-components that contributed to the score */
  readonly components: ConfidenceComponents;
}

/** Individual score components (0–1 each) */
export interface ConfidenceComponents {
  /** Speed factor: fast but considered = high */
  readonly speedScore: number;
  /** Exploration factor: examined options = high */
  readonly explorationScore: number;
  /** Independence factor: no hints = high */
  readonly independenceScore: number;
  /** Decisiveness factor: no answer changes = high */
  readonly decisivenessScore: number;
}

// ── Thresholds (configurable) ────────────────────────────────────────────────

/** Configurable thresholds for confidence classification */
export interface ConfidenceThresholds {
  /** Response time below this (ms) = "fast" */
  readonly fastResponseMs: number;
  /** Response time above this (ms) = "slow" */
  readonly slowResponseMs: number;
  /** Min options examined to count as "explored" */
  readonly minOptionsExamined: number;
  /** Confidence value above this = "confident" */
  readonly confidentThreshold: number;
  /** Confidence value below this = "struggling" */
  readonly strugglingThreshold: number;
}

/** Sensible defaults aligned with age-band cognitive profiles */
export const DEFAULT_CONFIDENCE_THRESHOLDS: ConfidenceThresholds = {
  fastResponseMs: 3_000,
  slowResponseMs: 15_000,
  minOptionsExamined: 2,
  confidentThreshold: 0.7,
  strugglingThreshold: 0.3,
};

