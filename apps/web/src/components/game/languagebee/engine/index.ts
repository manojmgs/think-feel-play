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

// ── Spaced Repetition Engine (Learn tab only — Decision D3) ─────────────────
export {
  createInitialSRState,
  applyCorrectAnswer,
  applyWrongAnswer,
  buildSessionQueue,
  applySessionResults,
  pickFormat,
  computeMasteryStats,
  getTodayISO,
  addDaysToDate,
  isDateDueOrPast,
} from './SREngine';

export type {
  BuildSessionQueueInput,
  BuildSessionQueueOutput,
  ConceptMasteryStats,
} from './SREngine';

export { SRRepository, createSRStoragePort } from '../domain/SRRepository';

export type {
  ConceptSRState,
  Concept,
  ConceptLanguageEntry,
  ConceptDefinitionsByAgeBand,
  SRStage,
  SRQualityRank,
  SRVerdict,
  SRQueueItem,
  SRConceptResult,
  SRGameFormat,
  SRStoragePort,
  SRSyncMutation,
  SRStageTransitionRule,
  TargetLanguage,
  SupportLanguage,
  CEFRLevel,
} from '../types/spacedRepetition';

export {
  SR_STAGES_ORDER,
  SR_STAGE_INTERVALS_DAYS,
  SR_STAGE_TRANSITION_RULES,
  SR_QUALITY_VERDICT,
  SR_STAGE_LABEL_KEYS,
  SR_FORMAT_ROTATION,
  SR_FORMATS_BY_AGE_BAND,
  SR_SESSION_CONFIG_BY_AGE_BAND,
  CEFR_RECOMMENDED_MIN_AGE_BAND,
} from '../types/spacedRepetition';
