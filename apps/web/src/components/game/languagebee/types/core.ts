// @languagebee-mode
/**
 * LanguageBee — Module-owned types.
 *
 * Re-exports shared types from @pequemente/shared/types/languagebee
 * and adds module-specific UI types.
 */

// ── Re-export shared types ──────────────────────────────────────────────────
export type {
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
} from '@pequemente/shared/types/languagebee';

// ── Re-export domain state types ────────────────────────────────────────────
export type {
  LanguageBeeProgressState,
  StoredSession,
  ProgressStoragePort,
  ParentDashboardSession,
} from '../domain/languageBeeProgressRepository';

export type {
  LanguageBeeKeyValueStoragePort,
} from '../domain/languageBeeUnlockRepository';

// ── Module-specific types ───────────────────────────────────────────────────

/** Screens the main LanguageBee orchestrator can show. */
export type Screen = 'home' | 'game' | 'results';

/** Props for the main LanguageBee orchestrator. */
export interface LanguageBeeProps {
  readonly profileId: string;
  readonly childName: string;
  readonly ageBand: import('@pequemente/shared/types/languagebee').AgeBand;
  readonly onExit: () => void;
}

/** Game metadata for the home launcher. */
export interface GameMetadata {
  readonly id: import('@pequemente/shared/types/languagebee').LanguageGameType;
  readonly name: string;
  readonly emoji: string;
  readonly description: string;
  readonly minAge: number;
  readonly primarySkill: string;
  readonly available: boolean;
}

/** Props for the results screen. */
export interface LanguageBeeResultsProps {
  readonly results: import('@pequemente/shared/types/languagebee').LanguageGameResults;
  readonly gameName: string;
  readonly reviewWords?: readonly { readonly wordId: string; readonly word: string; readonly definition: string }[];
  readonly uiLang?: string;
  readonly onPlayAgain: () => void;
  readonly onChooseGame: () => void;
  readonly onExit: () => void;
}

/** Common props for all individual game components. */
export interface LanguageBeeGameProps {
  readonly profileId: string;
  readonly ageBand: import('@pequemente/shared/types/languagebee').AgeBand;
  readonly onComplete: (results: import('@pequemente/shared/types/languagebee').LanguageGameResults) => void;
  readonly onExit: () => void;
}

