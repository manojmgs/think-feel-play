/**
 * Question Set Management — Domain Types
 *
 * Defines the question set lifecycle for session continuity and non-repetition.
 * Sets group 5 questions per sub-skill per age band into themed, cognitively
 * consistent units.
 *
 * Pure data — no behavior, no dependencies, no I/O.
 *
 * @see ARCHITECT.md §Question Set Management
 * @see MODULE_BIBLE §Content Coverage Golden Rule
 */

// ── Question Set Definition (authored in <module>/data/sets/) ─────────────────

/**
 * A themed set of exactly 5 questions for a specific sub-skill and age band.
 * Authored per-module and registered in the module's data/sets/index.ts.
 *
 * Each set is internally consistent in:
 * - Difficulty level
 * - Theme/narrative
 * - Cognitive skill objective
 *
 * @compliance MODULE_BIBLE §Content Coverage Golden Rule — 5 Qs per set
 */
export interface QuestionSetDefinition {
  /** Unique set ID: "{moduleId}:{subSkillId}:{ageBand}:{setIndex}" */
  readonly id: string;
  /** Module this set belongs to (e.g., 'logic-detectives', 'think-feel') */
  readonly moduleId: string;
  /** Sub-skill from canonical taxonomy */
  readonly subSkillId: string;
  /** Age band this set targets */
  readonly ageBand: string;
  /** Difficulty level for the entire set */
  readonly difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  /** Set index within this sub-skill+ageBand (0-based) */
  readonly setIndex: number;
  /** Human-readable theme (e.g., "Animal Sorting Adventure") */
  readonly theme: string | import('@pequemente/shared/types/localizedString').LocalizedString;
  /**
   * Cognitive objective for this set — what the child learns.
   * Used in parent dashboard and About Game section.
   */
  readonly cognitiveObjective: string | import('@pequemente/shared/types/localizedString').LocalizedString;
  /** Exactly 5 question IDs belonging to this set */
  readonly questionIds: readonly string[];
  /**
   * Pedagogical design tags from teacher/psychologist/brain-trainer lens.
   * E.g., ['scaffolded-discovery', 'emotional-regulation', 'pattern-recognition']
   */
  readonly pedagogyTags: readonly string[];

  /**
   * Who authored this set.
   * - 'system': shipped with the app (default)
   * - 'teacher': created by a teacher via dashboard
   * - 'parent': created by a parent via dashboard
   *
   * @default 'system'
   */
  readonly source?: 'system' | 'teacher' | 'parent';

  /**
   * Profile ID of the human who created this set.
   * Only relevant when source is 'teacher' or 'parent'.
   */
  readonly createdBy?: string;

  /**
   * Selection priority — lower number = picked first.
   * Teacher sets default to 1, parent sets to 2, system sets to 0.
   * Allows fine-grained ordering when multiple sets compete.
   *
   * @default 0
   */
  readonly priority?: number;

  /**
   * If this custom set should override (replace) a specific system set,
   * specify that set's ID here. The overridden set will be excluded
   * from selection when this set is available.
   */
  readonly overridesSetId?: string | null;
}

// ── Set Progress (persisted per child per set) ────────────────────────────────

/** Status of a child's progress through a question set */
export type SetStatus = 'not-started' | 'in-progress' | 'completed';

/**
 * Tracks a child's progress through a specific question set.
 * Persisted via ISetProgressStore to survive session boundaries.
 */
export interface SetProgress {
  /** Set definition ID */
  readonly setId: string;
  /** Child profile ID */
  readonly profileId: string;
  /** Current status */
  readonly status: SetStatus;
  /** Index of the next question to serve (0-4) */
  readonly currentIndex: number;
  /** Question IDs already attempted in this set (for within-set non-repetition) */
  readonly attemptedQuestionIds: readonly string[];
  /** Epoch ms when the child started this set */
  readonly startedAt: number;
  /** Epoch ms when the child completed this set (null if in-progress) */
  readonly completedAt: number | null;
  /** Module ID for quick lookup */
  readonly moduleId: string;
}

// ── Set Assignment (what set is active + history) ─────────────────────────────

/**
 * High-level assignment state for a child in a module.
 * The orchestrator reads this to determine session continuity.
 */
export interface SetAssignment {
  /** Child profile ID */
  readonly profileId: string;
  /** Module ID */
  readonly moduleId: string;
  /** Currently active set ID (null if none assigned) */
  readonly activeSetId: string | null;
  /** All completed set IDs (for non-repetition) */
  readonly completedSetIds: readonly string[];
  /** Last updated timestamp */
  readonly updatedAt: number;
}

// ── Constants ─────────────────────────────────────────────────────────────────

/** Minimum questions per set (Golden Rule enforcement) */
export const QUESTIONS_PER_SET = 5;

/** Maximum sets a child can be assigned simultaneously */
export const MAX_CONCURRENT_SETS = 1;

// ── Helper: generate set ID ───────────────────────────────────────────────────

/**
 * Generate a deterministic set ID from its components.
 * Format: "{moduleId}:{subSkillId}:{ageBand}:{setIndex}"
 */
export function generateSetId(
  moduleId: string,
  subSkillId: string,
  ageBand: string,
  setIndex: number,
): string {
  return `${moduleId}:${subSkillId}:${ageBand}:${setIndex}`;
}

/**
 * Parse a set ID back into its components.
 * Returns null if the ID format is invalid.
 */
export function parseSetId(setId: string): {
  moduleId: string;
  subSkillId: string;
  ageBand: string;
  setIndex: number;
} | null {
  const parts = setId.split(':');
  if (parts.length !== 4) return null;
  const setIndex = parseInt(parts[3], 10);
  if (isNaN(setIndex)) return null;
  return {
    moduleId: parts[0],
    subSkillId: parts[1],
    ageBand: parts[2],
    setIndex,
  };
}

/**
 * Create initial (empty) set progress for a new set assignment.
 */
export function createInitialSetProgress(
  setId: string,
  profileId: string,
  moduleId: string,
): SetProgress {
  return {
    setId,
    profileId,
    status: 'not-started',
    currentIndex: 0,
    attemptedQuestionIds: [],
    startedAt: Date.now(),
    completedAt: null,
    moduleId,
  };
}

/**
 * Create initial (empty) set assignment for a child in a module.
 */
export function createInitialSetAssignment(
  profileId: string,
  moduleId: string,
): SetAssignment {
  return {
    profileId,
    moduleId,
    activeSetId: null,
    completedSetIds: [],
    updatedAt: Date.now(),
  };
}
