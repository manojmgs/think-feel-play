/**
 * Learner Profile Engine — Domain Types
 *
 * Builds dynamic per-child profiles beyond age + performance:
 *   - Cognitive style:  fast/slow thinker, pattern/step thinker
 *   - Behavioral style: impulsive/reflective, persistent/gives-up
 *   - Emotional style:  frustration tolerance, confidence level
 *
 * Used to adapt: UI pacing, hint style, question framing.
 *
 * Example output:
 *   { learnerType: "Reflective Explorer", needs: ["challenge_boost"] }
 *
 * Pure data — no behavior, no I/O.
 */

// ── Cognitive Style ──────────────────────────────────────────────────────────

/** How the child processes information */
export type ThinkingSpeed = 'fast' | 'moderate' | 'slow';
export type ThinkingApproach = 'pattern-seeker' | 'step-by-step' | 'mixed';

export interface CognitiveStyle {
  /** Fast vs slow decision-making tendency */
  readonly thinkingSpeed: ThinkingSpeed;
  /** Pattern recognition vs sequential approach */
  readonly thinkingApproach: ThinkingApproach;
  /** Average response time across sessions (ms) */
  readonly avgResponseTimeMs: number;
  /** Confidence in this classification (0–1) */
  readonly confidence: number;
}

// ── Behavioral Style ─────────────────────────────────────────────────────────

/** How the child interacts with challenges */
export type DecisionStyle = 'impulsive' | 'reflective' | 'balanced';
export type PersistenceLevel = 'gives-up' | 'persists' | 'highly-persistent';

export interface BehavioralStyle {
  /** Impulsive (fast, few options) vs reflective (slow, many options) */
  readonly decisionStyle: DecisionStyle;
  /** How the child responds to difficulty */
  readonly persistence: PersistenceLevel;
  /** Ratio of answer changes / total answers (0–1) */
  readonly changeRate: number;
  /** Average hints used per question */
  readonly avgHintsPerQuestion: number;
  /** Confidence in this classification (0–1) */
  readonly confidence: number;
}

// ── Emotional Style ──────────────────────────────────────────────────────────

/** How the child handles emotional challenge */
export type FrustrationTolerance = 'low' | 'moderate' | 'high';
export type ConfidenceLevel = 'under-confident' | 'balanced' | 'over-confident';

export interface EmotionalStyle {
  /** How well the child tolerates difficulty before disengaging */
  readonly frustrationTolerance: FrustrationTolerance;
  /** Self-confidence in answers */
  readonly confidenceLevel: ConfidenceLevel;
  /** Engagement drop rate during hard sequences (0–1) */
  readonly engagementDropRate: number;
  /** Confidence in this classification (0–1) */
  readonly confidence: number;
}

// ── Composite Learner Profile ────────────────────────────────────────────────

/** Named learner archetype for human-readable reporting */
export type LearnerArchetype =
  | 'Careful Thinker'       // slow + reflective + high tolerance
  | 'Quick Explorer'        // fast + impulsive + moderate tolerance
  | 'Persistent Builder'    // moderate + persistent + high tolerance
  | 'Cautious Learner'      // slow + reflective + low tolerance
  | 'Confident Achiever'    // fast + reflective + high tolerance
  | 'Sensitive Explorer'    // any speed + gives-up + low tolerance
  | 'Balanced Learner';     // moderate everything

/** Adaptation needs derived from the profile */
export type AdaptationNeed =
  | 'slow_down_prompts'
  | 'speed_up_challenge'
  | 'reflection_boost'
  | 'encouragement_boost'
  | 'scaffold_heavy'
  | 'scaffold_light'
  | 'variety_increase'
  | 'consistency_increase'
  | 'challenge_boost'
  | 'simplify_first';

/**
 * Complete dynamic learner profile.
 * Rebuilt/updated after every session.
 */
export interface LearnerProfile {
  /** Child profile ID */
  readonly profileId: string;
  /** Cognitive style assessment */
  readonly cognitive: CognitiveStyle;
  /** Behavioral style assessment */
  readonly behavioral: BehavioralStyle;
  /** Emotional style assessment */
  readonly emotional: EmotionalStyle;
  /** Named archetype for reporting */
  readonly archetype: LearnerArchetype;
  /** Recommended adaptations */
  readonly needs: readonly AdaptationNeed[];
  /** Number of sessions that contributed to this profile */
  readonly sessionsAnalyzed: number;
  /** Last time this profile was updated (epoch ms) */
  readonly updatedAt: number;
  /** Overall profile confidence (0–1) — increases with more data */
  readonly profileConfidence: number;
}

