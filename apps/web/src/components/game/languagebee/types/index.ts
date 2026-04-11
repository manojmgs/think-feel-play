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

