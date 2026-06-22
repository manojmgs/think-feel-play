/**
 * Micro-Skill Graph — Domain Types
 *
 * Sub-skills (e.g., EQ_EMPATHY) are too coarse for elite diagnosis.
 * Micro-skills decompose them into atomic cognitive capabilities:
 *
 *   EQ_EMPATHY
 *    ├─ recognize_emotion
 *    ├─ understand_cause
 *    ├─ predict_impact
 *    └─ choose_response
 *
 * This enables: "Child struggles with predicting emotional consequences"
 * instead of: "Child is weak in empathy".
 *
 * Pure data — no behavior, no I/O.
 */

import type { DifficultyLevel } from '../types/ruleEngine';

// ── Micro-Skill Definition ───────────────────────────────────────────────────

/**
 * An atomic cognitive capability within a sub-skill.
 * Each question should tag 1–3 micro-skills it exercises.
 */
export interface MicroSkill {
  /** Unique micro-skill ID (e.g., 'predict_impact') */
  readonly id: string;
  /** Parent sub-skill ID from canonical taxonomy */
  readonly parentSubSkillId: string;
  /** Bloom level this micro-skill primarily exercises */
  readonly bloomLevel: string;
  /** Typical difficulty tier */
  readonly difficulty: DifficultyLevel;
  /** Human-readable label for parent dashboard */
  readonly label: string;
  /** Prerequisite micro-skill IDs (must be attempted before this one) */
  readonly prerequisites: readonly string[];
}

// ── Graph Structures ─────────────────────────────────────────────────────────

/** A node in the micro-skill graph with adjacency info */
export interface MicroSkillNode {
  readonly skill: MicroSkill;
  /** IDs of micro-skills that depend on this one */
  readonly dependents: readonly string[];
  /** IDs of micro-skills this one depends on */
  readonly prerequisites: readonly string[];
}

/** Mastery state for a single micro-skill */
export interface MicroSkillMastery {
  readonly microSkillId: string;
  readonly accuracy: number;
  readonly totalAttempts: number;
  readonly lastPracticedAt: number;
  readonly mastered: boolean;
}

/** The complete micro-skill graph for a sub-skill or module */
export interface MicroSkillGraph {
  /** All nodes keyed by micro-skill ID */
  readonly nodes: ReadonlyMap<string, MicroSkillNode>;
  /** Parent sub-skill ID this graph belongs to */
  readonly parentSubSkillId: string;
  /** Total node count */
  readonly size: number;
}

/** Query result: which micro-skills need attention */
export interface MicroSkillDiagnosis {
  /** Micro-skills below mastery threshold */
  readonly weakMicroSkills: readonly MicroSkillNode[];
  /** Micro-skills ready to unlock (prerequisites met) */
  readonly readyToUnlock: readonly MicroSkillNode[];
  /** Micro-skills fully mastered */
  readonly mastered: readonly MicroSkillNode[];
  /** Diagnostic summary for parent dashboard */
  readonly summary: string;
}

