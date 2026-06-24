// @languagebee-mode
/**
 * LanguageBee — Types barrel.
 *
 * Single import point: `import type { AgeBand, Screen, ... } from './types'`
 */
export type {
  // ── Shared types ──────────────────────────────────────────────────────────
  AgeBand,
  LanguageGameType,
  LanguageGameQuestion,
  LanguageGameResults,
  QuestionResult,
  WordMastery,
  FoundationWord,
  LearningStage,
  WordCategory,
  ContentSource,
  MultiLanguageWord,
  LanguageGameSession,
  ParentWordContent,
  AgeBandConstraints,
  GameTypeMetadata,
  ValidationResult,
  LanguageProgressSummary,
  MasteryAnalytics,
  WordStage,
  WordSchedule,

  // ── Domain state types ────────────────────────────────────────────────────
  LanguageBeeProgressState,
  StoredSession,
  ProgressStoragePort,
  ParentDashboardSession,
  LanguageBeeKeyValueStoragePort,

  // ── Module-specific ───────────────────────────────────────────────────────
  Screen,
  LanguageBeeProps,
  GameMetadata,
  LanguageBeeResultsProps,
  LanguageBeeGameProps,
} from './core';

// ── Spaced Repetition types (Learn tab) ──────────────────────────────────────
export type {
  TargetLanguage,
  SupportLanguage,
  CEFRLevel,
  SRStage,
  SRQualityRank,
  SRVerdict,
  SRGameFormat,
  SRQueueItem,
  SRConceptResult,
  SRStoragePort,
  SRSyncMutation,
  SRSyncQueuePort,
  SRLocalCache,
  SRServerOps,
  SRStageTransitionRule,
  SRSessionConfig,
  Concept,
  ConceptLanguageEntry,
  ConceptDefinitionsByAgeBand,
  ConceptSRState,
} from './spacedRepetition';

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
} from './spacedRepetition';

// ── Mistake Garden types (Phase 0) ───────────────────────────────────────────
export type {
  MistakeEvent,
  MistakeQualityRank,
  RecordMistakeInput,
  MistakeStoragePort,
} from './mistakes';

export { openMistakeIdentity } from './mistakes';
