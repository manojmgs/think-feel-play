// @languagebee-mode
/**
 * LanguageBee — Public API.
 *
 * Barrel export: components + public types + manifest.
 */

// ── Components ──────────────────────────────────────────────────────────────
export { LanguageBee } from './LanguageBee';
export { LanguageBeeHome } from './LanguageBeeHome';
export { LanguageBeeResults } from './LanguageBeeResults';
export { FlashcardGame } from './FlashcardGame';
export { MeaningToWordGame } from './MeaningToWordGame';
export { SentenceToWordGame } from './SentenceToWordGame';
export { PronunciationGame } from './PronunciationGame';
export { EmotionMatchingGame } from './EmotionMatchingGame';

// ── Manifest ────────────────────────────────────────────────────────────────
export { languageBeeManifest } from './manifest';

// ── Types ───────────────────────────────────────────────────────────────────
export type {
  AgeBand,
  LanguageGameType,
  LanguageGameQuestion,
  LanguageGameResults,
  QuestionResult,
  WordMastery,
  FoundationWord,
  LearningStage,
  Screen,
  LanguageBeeProps,
  GameMetadata,
  LanguageBeeResultsProps,
  LanguageBeeGameProps,
} from './types';
