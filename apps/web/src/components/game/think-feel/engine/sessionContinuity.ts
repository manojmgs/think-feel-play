/**
 * Think-Feel — EQ Session Continuity Manager
 *
 * Handles session persistence: resume from last set on restart,
 * mark completed sets as mastered (never repeat), and advance to
 * the next set across restarts.
 *
 * Pure functions — storage is injected via port.
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §4
 * @see doc/UNIFIED_SESSION_ARCHITECTURE.md
 * @module think-feel/engine
 */
import type { EQQuestionDimensions, AgeBand } from '../types/dimensions';
import type { SessionSequenceState } from './sessionRules';
import { INITIAL_SESSION_STATE, SESSION_MAX_QUESTIONS } from './sessionRules';

// ── Types ───────────────────────────────────────────────────────────────────

/** Persisted state for a child's EQ session progress. */
export interface EQSessionProgress {
  /** Child profile ID */
  readonly profileId: string;
  /** Currently active set ID (null = needs assignment) */
  readonly activeSetId: string | null;
  /** All completed (mastered) set IDs — NEVER re-assigned */
  readonly completedSetIds: readonly string[];
  /** Question IDs already answered globally (cross-session non-repetition) */
  readonly answeredQuestionIds: readonly string[];
  /** Session sequencing state (within current session) */
  readonly sessionState: SessionSequenceState;
  /** Current age band */
  readonly ageBand: AgeBand;
  /** Epoch ms of last activity */
  readonly lastActivityAt: number;
  /** Session seed for randomization continuity */
  readonly sessionSeed: number;
}

/** Storage key prefix for EQ session progress. */
const STORAGE_KEY_PREFIX = 'eq_session_progress_';

/** Generate a session seed from profile + timestamp. */
function generateSessionSeed(profileId: string): number {
  let hash = 0;
  const str = `${profileId}_${Date.now()}`;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) & 0x7fffffff;
  }
  return hash;
}

// ── Factory ─────────────────────────────────────────────────────────────────

/** Create fresh session progress for a new child. */
export function createInitialEQProgress(
  profileId: string,
  ageBand: AgeBand,
): EQSessionProgress {
  return {
    profileId,
    activeSetId: null,
    completedSetIds: [],
    answeredQuestionIds: [],
    sessionState: INITIAL_SESSION_STATE,
    ageBand,
    lastActivityAt: Date.now(),
    sessionSeed: generateSessionSeed(profileId),
  };
}

// ── Continuity — Resume or Start ────────────────────────────────────────────

/**
 * Resume an existing session or start a new one.
 * If the child has an active set with unanswered questions, resume it.
 * If the active set is complete, mark it mastered and clear for next assignment.
 */
export function resumeOrStartSession(
  progress: EQSessionProgress,
  setQuestionIds: readonly string[],
): EQSessionProgress {
  // If no active set, caller must assign one first
  if (!progress.activeSetId) return progress;

  // Check if current set is done (all questions answered)
  const remaining = setQuestionIds.filter(
    id => !progress.answeredQuestionIds.includes(id),
  );

  if (remaining.length === 0) {
    // Set is mastered — mark complete, clear active
    return {
      ...progress,
      activeSetId: null,
      completedSetIds: [...progress.completedSetIds, progress.activeSetId],
      sessionState: INITIAL_SESSION_STATE,
      lastActivityAt: Date.now(),
      sessionSeed: generateSessionSeed(progress.profileId),
    };
  }

  // Resume: keep existing state
  return { ...progress, lastActivityAt: Date.now() };
}

// ── Assignment ──────────────────────────────────────────────────────────────

/**
 * Assign a new set to the child. Rejects if set was already completed.
 * Returns updated progress or null if set is already mastered.
 */
export function assignSet(
  progress: EQSessionProgress,
  setId: string,
): EQSessionProgress | null {
  if (progress.completedSetIds.includes(setId)) return null; // Never repeat mastered sets
  return {
    ...progress,
    activeSetId: setId,
    sessionState: INITIAL_SESSION_STATE,
    lastActivityAt: Date.now(),
    sessionSeed: generateSessionSeed(progress.profileId),
  };
}

// ── Answer Recording ────────────────────────────────────────────────────────

/**
 * Record that the child answered a question. Updates session state and
 * global answered list. Pure — returns new progress object.
 */
export function recordAnswer(
  progress: EQSessionProgress,
  question: EQQuestionDimensions,
  newSessionState: SessionSequenceState,
): EQSessionProgress {
  return {
    ...progress,
    answeredQuestionIds: [...progress.answeredQuestionIds, question.id],
    sessionState: newSessionState,
    lastActivityAt: Date.now(),
  };
}

// ── Mastery Check ───────────────────────────────────────────────────────────

/**
 * Check if a set is fully mastered (all 5 questions answered).
 */
export function isSetMastered(
  progress: EQSessionProgress,
  setQuestionIds: readonly string[],
): boolean {
  return setQuestionIds.every(id => progress.answeredQuestionIds.includes(id));
}

/**
 * Get the number of remaining questions in the active set.
 */
export function getRemainingInSet(
  progress: EQSessionProgress,
  setQuestionIds: readonly string[],
): number {
  return setQuestionIds.filter(
    id => !progress.answeredQuestionIds.includes(id),
  ).length;
}

// ── Serialization ───────────────────────────────────────────────────────────

/** Serialize progress for storage. */
export function serializeEQProgress(progress: EQSessionProgress): string {
  return JSON.stringify(progress);
}

/** Deserialize progress from storage. Returns null if invalid. */
export function deserializeEQProgress(raw: string | null): EQSessionProgress | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed.profileId || !parsed.ageBand) return null;
    return {
      profileId: parsed.profileId,
      activeSetId: parsed.activeSetId ?? null,
      completedSetIds: parsed.completedSetIds ?? [],
      answeredQuestionIds: parsed.answeredQuestionIds ?? [],
      sessionState: parsed.sessionState ?? INITIAL_SESSION_STATE,
      ageBand: parsed.ageBand,
      lastActivityAt: parsed.lastActivityAt ?? Date.now(),
      sessionSeed: parsed.sessionSeed ?? 0,
    };
  } catch {
    return null;
  }
}

/** Get storage key for a profile. */
export function getStorageKey(profileId: string): string {
  return `${STORAGE_KEY_PREFIX}${profileId}`;
}

