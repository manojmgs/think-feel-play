/**
 * ISetProgressStore — Port for Question Set Progress Persistence
 *
 * Abstracts how set progress and assignments are stored.
 * Concrete adapters: LocalStorageSetProgressAdapter (offline),
 * FirestoreSetProgressAdapter (cloud sync).
 *
 * Follows DIP (SOLID-D): domain depends on this port, never on concrete storage.
 *
 * Types are minimal projections — the full domain types live in
 * @pequemente/pedagogy/question-set/types. This port uses only
 * what it needs for the persistence contract.
 */

// ── Minimal projections for the port contract ─────────────────────────────────

/** Status of a child's progress through a question set */
export type SetProgressStatus = 'not-started' | 'in-progress' | 'completed';

/**
 * Persisted set progress record.
 * Mirrors pedagogy's SetProgress but is self-contained in shared.
 */
export interface SetProgressRecord {
  readonly setId: string;
  readonly profileId: string;
  readonly moduleId: string;
  readonly status: SetProgressStatus;
  readonly currentIndex: number;
  readonly attemptedQuestionIds: readonly string[];
  readonly startedAt: number;
  readonly completedAt: number | null;
}

/**
 * Persisted set assignment record.
 * Mirrors pedagogy's SetAssignment but is self-contained in shared.
 */
export interface SetAssignmentRecord {
  readonly profileId: string;
  readonly moduleId: string;
  readonly activeSetId: string | null;
  readonly completedSetIds: readonly string[];
  readonly updatedAt: number;
}

// ── Port Interface ────────────────────────────────────────────────────────────

/**
 * Port for persisting question set progress and assignments.
 * Used by QuestionSetSelector and SetAwareContentProvider.
 *
 * All methods are async to support both local and remote storage.
 */
export interface ISetProgressStore {
  /**
   * Get the active (in-progress) set progress for a child in a module.
   * Returns null if no set is currently active.
   */
  getActiveSetProgress(profileId: string, moduleId: string): Promise<SetProgressRecord | null>;

  /**
   * Get all completed set IDs for a child in a module.
   * Used for non-repetition filtering.
   */
  getCompletedSetIds(profileId: string, moduleId: string): Promise<readonly string[]>;

  /**
   * Save or update set progress (create or overwrite).
   */
  saveSetProgress(progress: SetProgressRecord): Promise<void>;

  /**
   * Mark a set as completed and clear it as the active set.
   */
  markSetCompleted(profileId: string, setId: string): Promise<void>;

  /**
   * Get the full set assignment state for a child in a module.
   * Returns null if no assignment exists yet.
   */
  getSetAssignment(profileId: string, moduleId: string): Promise<SetAssignmentRecord | null>;

  /**
   * Save or update the set assignment.
   */
  saveSetAssignment(assignment: SetAssignmentRecord): Promise<void>;

  /**
   * Get all attempted question IDs across all sets for a child in a module.
   * Used for global non-repetition (never repeat a question even across sets).
   */
  getAllAttemptedQuestionIds(profileId: string, moduleId: string): Promise<readonly string[]>;
}
