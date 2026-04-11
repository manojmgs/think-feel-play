// @languagebee-mode
/**
 * LanguageBee — Engine barrel.
 *
 * Re-exports pure domain logic from domain/ repositories.
 * All progress tracking, unlock logic, and session persistence live here.
 */

// ── Progress repository ─────────────────────────────────────────────────────
export {
  defaultProgressState,
  loadProgressState,
  persistProgressState,
  loadSessions,
  persistSessions,
  recordGameSession,
  getBestAccuracyForGame,
  getBestAccuracyByGameType,
  getSessionsForParentDashboard,
} from '../domain/languageBeeProgressRepository';

export type {
  LanguageBeeProgressState,
  StoredSession,
  ProgressStoragePort,
  ParentDashboardSession,
} from '../domain/languageBeeProgressRepository';

// ── Unlock repository ───────────────────────────────────────────────────────
export {
  defaultUnlockState,
  loadLanguageBeeUnlockState,
  persistLanguageBeeUnlockState,
  getHighestUnlockedBand,
  UNLOCK_REQUIREMENTS,
  recordSessionResultAndMaybeUnlock,
} from '../domain/languageBeeUnlockRepository';

export type {
  LanguageBeeKeyValueStoragePort,
} from '../domain/languageBeeUnlockRepository';

