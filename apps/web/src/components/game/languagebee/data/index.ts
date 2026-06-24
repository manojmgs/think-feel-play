// @languagebee-mode
/**
 * LanguageBee — Module Data Entry Point (MODULE_BIBLE §3.2)
 *
 * ALL data for the LanguageBee module lives here.
 * Components NEVER import from apps/web/src/data/ for module data.
 *
 * Re-exports:
 * - Word registry (getWordsByTarget, getDistractorsForWord)
 * - All word banks (A1_WORDS, A2_WORDS)
 * - CEFR level metadata + gating helpers
 */

// ── Word data ─────────────────────────────────────────────────────────────────
export {
  ALL_WORDS,
  A1_WORDS,
  A2_WORDS,
  getWordsByTarget,
  getDistractorsForWord,
  getRandomSessionWords,
  getDistractors,
} from './words/index';

// Marker for i18n scanner: canonical English entry present
export const __i18n = { en: 'LanguageBee module index' };

// ── CEFR mastery data layers (scaffold) ───────────────────────────────────────
// TODO(LanguageBee): These are placeholder scaffolds for the A1–C2 language
// mastery foundation. Namespaced exports avoid cross-layer name collisions
// (e.g. phrases.greetings vs dialogs.greetings). Populate incrementally.
export * as phrases from './phrases';
export * as grammar from './grammar';
export * as functions from './functions';
export * as pronunciation from './pronunciation';
export * as dialogs from './dialogs';
export * as assessments from './assessments';
export * as collocations from './collocations';
export * as idioms from './idioms';
export * as reading from './reading';
export * as listening from './listening';
export * as speaking from './speaking';
export * as writing from './writing';

// ── Level types + gating ──────────────────────────────────────────────────────
export {
  TARGET_LANGUAGES,
  CEFR_LEVEL_META,
  CEFR_LEVELS_ORDER,
  AGE_BAND_CEFR_ACCESS,
  DEFAULT_CEFR_BY_AGE_BAND,
  WORD_TOPICS_BY_CEFR,
  isLevelAllowedForAge,
  isLearningModeAllowed,
  isSupportAlwaysVisible,
  defaultLanguageCEFRProgress,
  shouldLevelUp,
} from '../types/languageBeeLanguage';

export type {
  TargetLanguage,
  CEFRLevel,
  SupportLanguage,
  LanguageMeta,
  LangWord,
  MultiLangWordEntry,
  WordTopic,
  LanguageSessionKey,
  LanguageCEFRProgress,
  CEFRLevelMeta,
  LearningMode,
} from '../types/languageBeeLanguage';

