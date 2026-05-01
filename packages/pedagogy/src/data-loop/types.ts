/**
 * Data Feedback Loop — Domain Types
 *
 * The self-learning system that makes the platform smarter over time.
 *
 * Tracks globally:
 *   - Which questions cause failure across children
 *   - Which patterns lead to improvement
 *   - Which interventions are effective
 *
 * System learns:
 *   IF kids fail pattern X → reduce difficulty → add scaffold → reorder sets
 *
 * Over time: the system becomes smarter than its initial design.
 *
 * Pure data — no behavior, no I/O.
 */

// ── Question Diagnostics ─────────────────────────────────────────────────────

/** Performance analytics for a single question across all children */
export interface QuestionDiagnostic {
  /** Question ID */
  readonly questionId: string;
  /** Sub-skill ID */
  readonly subSkillId: string;
  /** Module ID */
  readonly moduleId: string;
  /** Failure rate across all attempts (0–1) */
  readonly failureRate: number;
  /** Average response time (ms) */
  readonly avgResponseTimeMs: number;
  /** Most common wrong choice ID */
  readonly commonWrongChoiceId: string | null;
  /** Average confidence when this question is answered */
  readonly avgConfidence: number;
  /** How many children have attempted this question */
  readonly totalAttempts: number;
  /** Rage-tap signals triggered on this question */
  readonly rageTapCount: number;
  /** Whether this question is flagged for review */
  readonly flaggedForReview: boolean;
  /** Computed quality score (0–1, 1 = perfectly calibrated) */
  readonly qualityScore: number;
}

// ── Pattern Insights ─────────────────────────────────────────────────────────

/** A discovered pattern across the learner population */
export interface PatternInsight {
  /** Insight ID */
  readonly id: string;
  /** Type of pattern discovered */
  readonly type: 'failure-cluster' | 'improvement-pattern' | 'engagement-pattern' | 'difficulty-mismatch';
  /** Frequency of this pattern (how many children show it) */
  readonly frequency: number;
  /** Affected sub-skills */
  readonly affectedSubSkills: readonly string[];
  /** Human-readable description */
  readonly description: string;
  /** Confidence in this insight (0–1) */
  readonly confidence: number;
  /** Recommended system action */
  readonly recommendedAction: string;
  /** When this pattern was discovered */
  readonly discoveredAt: number;
}

// ── Intervention Effectiveness ───────────────────────────────────────────────

/** How effective a specific intervention has been */
export interface InterventionEffectiveness {
  /** Intervention action type */
  readonly action: string;
  /** Trigger type */
  readonly triggerType: string;
  /** Times this intervention was used */
  readonly usageCount: number;
  /** Success rate (improvement seen after intervention, 0–1) */
  readonly successRate: number;
  /** Average improvement in accuracy after intervention */
  readonly avgAccuracyImprovement: number;
  /** Average improvement in engagement after intervention */
  readonly avgEngagementImprovement: number;
}

// ── System Learning (composite output) ───────────────────────────────────────

/** Complete system learning state */
export interface SystemLearning {
  /** Per-question diagnostics for flagged questions */
  readonly questionDiagnostics: readonly QuestionDiagnostic[];
  /** Discovered patterns */
  readonly patternInsights: readonly PatternInsight[];
  /** Intervention effectiveness tracking */
  readonly interventionEffectiveness: readonly InterventionEffectiveness[];
  /** System-level recommended actions */
  readonly recommendedActions: readonly SystemAction[];
  /** When this learning state was last computed */
  readonly computedAt: number;
  /** Total data points analyzed */
  readonly dataPointsAnalyzed: number;
}

/** A system-level action recommendation */
export interface SystemAction {
  /** Action type */
  readonly type: 'flag-question' | 'reorder-set' | 'adjust-difficulty' | 'add-scaffold' | 'retire-question';
  /** Target entity (question ID, set ID, etc.) */
  readonly targetId: string;
  /** Priority (1 = most urgent) */
  readonly priority: number;
  /** Human-readable reason */
  readonly reason: string;
  /** Confidence in this recommendation (0–1) */
  readonly confidence: number;
}

