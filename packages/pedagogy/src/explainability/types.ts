/**
 * Explainability Engine — Domain Types
 *
 * Parents don't trust black boxes.
 *
 * Generates human-readable insights:
 *   "Your child struggles with planning ahead"
 *   "Improved emotional prediction by 30%"
 *   "Thinks carefully but needs encouragement with harder challenges"
 *
 * This converts: engagement → subscription.
 *
 * Pure data — no behavior, no I/O.
 */

// ── Explainable Insights ─────────────────────────────────────────────────────

/** Categories of insights for parents */
export type InsightCategory =
  | 'strength'           // what the child excels at
  | 'growth-area'        // where the child is developing
  | 'learning-style'     // how the child learns best
  | 'progress'           // improvement over time
  | 'recommendation'     // what to do at home
  | 'milestone';         // achievement unlocked

/** A single explainable insight for the parent dashboard */
export interface ExplainableInsight {
  /** Insight category */
  readonly category: InsightCategory;
  /** Title (brief, identifiable) */
  readonly title: string;
  /** Detailed description (2–3 sentences) */
  readonly description: string;
  /** Evidence supporting this insight */
  readonly evidence: readonly InsightEvidence[];
  /** Confidence in this insight (0–1) */
  readonly confidence: number;
  /** Sub-skill(s) this insight relates to */
  readonly relatedSubSkills: readonly string[];
  /** When this insight was generated */
  readonly generatedAt: number;
  /** Priority for display (lower = more important) */
  readonly priority: number;
}

/** Evidence backing an insight */
export interface InsightEvidence {
  /** Type of evidence */
  readonly type: 'accuracy-trend' | 'confidence-pattern' | 'time-pattern' | 'behavior-pattern' | 'zone-history';
  /** Human-readable evidence statement */
  readonly statement: string;
  /** Numeric value if applicable */
  readonly value?: number;
  /** Comparison context (e.g., "vs last week") */
  readonly comparison?: string;
}

// ── Skill Narratives ─────────────────────────────────────────────────────────

/** Progress narrative for a specific sub-skill */
export interface SkillNarrative {
  /** Sub-skill ID */
  readonly subSkillId: string;
  /** Human-readable skill name */
  readonly skillName: string;
  /** Progress summary (1–2 sentences) */
  readonly progressSummary: string;
  /** Current mastery level description */
  readonly masteryDescription: string;
  /** Specific micro-skills that are strong */
  readonly strongAreas: readonly string[];
  /** Specific micro-skills that need work */
  readonly growthAreas: readonly string[];
  /** Suggested next steps for parents */
  readonly nextSteps: readonly string[];
  /** Visual progress indicator (0–1) */
  readonly progressValue: number;
  /** Trend direction */
  readonly trend: 'improving' | 'stable' | 'needs-attention';
}

// ── Parent Report ────────────────────────────────────────────────────────────

/** Complete parent-facing report */
export interface ParentReport {
  /** Child profile ID */
  readonly profileId: string;
  /** Report period */
  readonly period: ReportPeriod;
  /** Top insights (ordered by priority) */
  readonly insights: readonly ExplainableInsight[];
  /** Per-skill narratives */
  readonly narratives: readonly SkillNarrative[];
  /** Overall summary statement */
  readonly overallSummary: string;
  /** Learner archetype description */
  readonly learnerDescription: string;
  /** When this report was generated */
  readonly generatedAt: number;
  /** How many sessions this report covers */
  readonly sessionsCovered: number;
}

/** Report time period */
export interface ReportPeriod {
  readonly from: number;
  readonly to: number;
  readonly label: string; // e.g., "This Week", "Last 30 Days"
}

