// @languagebee-mode
/**
 * LanguageBee — Multi-Language Progress Repository
 *
 * Extends the existing languageBeeProgressRepository with:
 * - Per-language CEFR progress tracking
 * - Level-up detection and state management
 * - Words mastered per language per level
 *
 * Storage key: `languagebee_lang_progress_v1:{profileId}`
 *
 * NON-BREAKING ADDITION:
 * This file does NOT touch existing storage keys from
 * `languageBeeProgressRepository.ts`. Both coexist independently.
 * Old file: sessions + streaks | New file: language + CEFR
 */

import { defaultLanguageCEFRProgress, shouldLevelUp, shouldLevelDown } from '../engine/adaptiveLevel';
import { CEFR_LEVELS_ORDER, CEFR_LEVEL_META } from '../domain/cefr';
import type { TargetLanguage, CEFRLevel, LanguageCEFRProgress, SupportLanguage } from '../types/languageBeeLanguage';
import { getPilotSupportLanguage, isPilotLanguage } from './pilotConfig';

// ── Storage contract ──────────────────────────────────────────────────────────

export interface LanguageProgressStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

const LANG_PROGRESS_KEY = 'languagebee_lang_progress_v1:';

// ── State shape ───────────────────────────────────────────────────────────────

export interface MultiLangProgressState {
  readonly version: 1;
  readonly profileId: string;
  /** Active target language (what the child is currently LEARNING) */
  activeLanguage: TargetLanguage;
  /**
   * Support language (the language used for help, definitions, comfort text).
   * Changed via the main language switcher.
   * Defaults to 'en'. Must never equal activeLanguage (enforced by setSupportLanguage).
   */
  supportLanguage: SupportLanguage;
  /** All languages the child has started learning */
  startedLanguages: TargetLanguage[];
  /** Per-language CEFR progress */
  languageProgress: Partial<Record<TargetLanguage, LanguageCEFRProgress>>;
  updatedAtIso: string;
}

export function defaultMultiLangState(
  profileId: string,
  firstLanguage: TargetLanguage = 'es',
): MultiLangProgressState {
  const supportLanguage = isPilotLanguage(firstLanguage)
    ? getPilotSupportLanguage(firstLanguage)
    : 'en';
  return {
    version: 1,
    profileId,
    activeLanguage: firstLanguage,
    supportLanguage,
    startedLanguages: [firstLanguage],
    languageProgress: {
      [firstLanguage]: defaultLanguageCEFRProgress(firstLanguage),
    },
    updatedAtIso: new Date().toISOString(),
  };
}

// ── Load / save ───────────────────────────────────────────────────────────────

export function loadMultiLangState(
  storage: LanguageProgressStoragePort,
  profileId: string,
): MultiLangProgressState | null {
  const raw = storage.getItem(`${LANG_PROGRESS_KEY}${profileId}`);
  if (!raw) return null;
  try {
    const state = JSON.parse(raw) as MultiLangProgressState;
    if (!isPilotLanguage(state.activeLanguage)) return state;
    return {
      ...state,
      supportLanguage: getPilotSupportLanguage(state.activeLanguage),
    };
  } catch {
    return null;
  }
}

function saveMultiLangState(
  storage: LanguageProgressStoragePort,
  state: MultiLangProgressState,
): void {
  storage.setItem(
    `${LANG_PROGRESS_KEY}${state.profileId}`,
    JSON.stringify({ ...state, updatedAtIso: new Date().toISOString() }),
  );
}

// ── Language management ───────────────────────────────────────────────────────

/** Start learning a new language — initialises A1 progress if not already started. */
export function startLanguage(
  storage: LanguageProgressStoragePort,
  state: MultiLangProgressState,
  language: TargetLanguage,
): MultiLangProgressState {
  const next = { ...state };

  if (!next.startedLanguages.includes(language)) {
    next.startedLanguages = [...next.startedLanguages, language];
    next.languageProgress = {
      ...next.languageProgress,
      [language]: defaultLanguageCEFRProgress(language),
    };
  }

  next.activeLanguage = language;
  next.supportLanguage = supportLanguageForTarget(next.supportLanguage, language);
  saveMultiLangState(storage, next);
  return next;
}

/** Switch active TARGET language (starts it if not already started). */
export function switchActiveLanguage(
  storage: LanguageProgressStoragePort,
  state: MultiLangProgressState,
  language: TargetLanguage,
): MultiLangProgressState {
  if (!state.startedLanguages.includes(language)) {
    return startLanguage(storage, state, language);
  }
  const next = {
    ...state,
    activeLanguage: language,
    supportLanguage: supportLanguageForTarget(state.supportLanguage, language),
  };
  saveMultiLangState(storage, next);
  return next;
}

function supportLanguageForTarget(
  currentSupport: SupportLanguage,
  target: TargetLanguage,
): SupportLanguage {
  if (isPilotLanguage(target)) return getPilotSupportLanguage(target);
  return currentSupport === target ? 'en' : currentSupport;
}

/**
 * Change the SUPPORT language (help/comfort language).
 * If the requested language equals the active target language,
 * falls back to English (or the next available language).
 *
 * NEVER allows supportLanguage === activeLanguage.
 */
export function setSupportLanguage(
  storage: LanguageProgressStoragePort,
  state: MultiLangProgressState,
  language: SupportLanguage,
): MultiLangProgressState {
  // Prevent support language from equalling target language
  const safe = isPilotLanguage(state.activeLanguage)
    ? getPilotSupportLanguage(state.activeLanguage)
    : language === state.activeLanguage ? 'en' : language;
  const next = { ...state, supportLanguage: safe };
  saveMultiLangState(storage, next);
  return next;
}

/**
 * Records the outcome of the quick placement check for a language and marks it
 * done so it is never re-offered. `startLevel` is the ZPD starting level the
 * placement engine recommended (already capped to the global C1 ceiling); skipping
 * the check passes 'A1'. Sets currentLevel + unlockedLevels accordingly.
 */
export function applyPlacement(
  storage: LanguageProgressStoragePort,
  state: MultiLangProgressState,
  language: TargetLanguage,
  startLevel: CEFRLevel,
): MultiLangProgressState {
  const idx = CEFR_LEVELS_ORDER.indexOf(startLevel);
  const unlocked = CEFR_LEVELS_ORDER.slice(0, idx + 1);
  const prev = state.languageProgress[language] ?? defaultLanguageCEFRProgress(language);
  const next: MultiLangProgressState = {
    ...state,
    languageProgress: {
      ...state.languageProgress,
      [language]: {
        ...prev,
        currentLevel: startLevel,
        unlockedLevels: unlocked,
        placementDone: true,
      },
    },
  };
  saveMultiLangState(storage, next);
  return next;
}

// ── Session recording & level-up ──────────────────────────────────────────────

export interface LangSessionInput {
  language: TargetLanguage;
  cefrLevel: CEFRLevel;
  ageBand: string;
  /** Number of words correctly answered (qualityRank=0) this session */
  wordsCorrect: number;
  /** Accuracy 0–100 */
  accuracyPercent: number;
}

export interface RecordSessionResult {
  state: MultiLangProgressState;
  /** true if the child levelled up during this session */
  leveledUp: boolean;
  /**
   * true if the child was gently stepped DOWN a level after sustained struggle.
   * Shame-free contract: callers MUST NOT show "you dropped a level" copy.
   */
  leveledDown: boolean;
  /** The current level (new if leveledUp/leveledDown, unchanged otherwise) */
  newLevel: CEFRLevel;
}

/**
 * Record a completed language game session.
 * Updates words-at-level, mastery score, recent accuracies.
 * Checks and applies level-up if thresholds met.
 *
 * NEVER says "wrong" or "incorrect" — uses qualityRank=0 count for progress.
 */
export function recordLangSession(
  storage: LanguageProgressStoragePort,
  state: MultiLangProgressState,
  input: LangSessionInput,
): RecordSessionResult {
  const langProgress = state.languageProgress[input.language]
    ?? defaultLanguageCEFRProgress(input.language);

  const isCurrentLevel = input.cefrLevel === langProgress.currentLevel;

  // Only count words at current level (reviewing lower levels doesn't inflate progress)
  const updatedWords = isCurrentLevel
    ? langProgress.wordsAtLevel + input.wordsCorrect
    : langProgress.wordsAtLevel;

  // EMA-style mastery score (weight = 0.3)
  const updatedMastery = Math.round(
    langProgress.masteryScore * 0.7 + input.accuracyPercent * 0.3,
  );

  // Rolling window of last 5 session accuracies
  const updatedAccuracies = [
    ...langProgress.recentAccuracies.slice(-4),
    input.accuracyPercent,
  ];

  const updatedProgress: LanguageCEFRProgress = {
    ...langProgress,
    wordsAtLevel: updatedWords,
    masteryScore: updatedMastery,
    recentAccuracies: updatedAccuracies,
    lastPlayedIso: new Date().toISOString(),
  };

  // Adaptive outer loop: level-up on mastery, gentle level-down on sustained
  // struggle. The two are mutually exclusive (one needs high accuracy, the
  // other low), but the else-if makes that explicit and prevents both firing.
  let leveledUp = false;
  let leveledDown = false;
  let finalProgress = updatedProgress;

  if (isCurrentLevel && shouldLevelUp(updatedProgress, input.ageBand)) {
    const currentIdx = CEFR_LEVELS_ORDER.indexOf(updatedProgress.currentLevel);
    const nextLevel = CEFR_LEVELS_ORDER[currentIdx + 1];

    if (nextLevel) {
      finalProgress = {
        ...updatedProgress,
        currentLevel: nextLevel,
        unlockedLevels: [...updatedProgress.unlockedLevels, nextLevel],
        wordsAtLevel: 0,
        recentAccuracies: [],
      };
      leveledUp = true;
    }
  } else if (isCurrentLevel && shouldLevelDown(updatedProgress)) {
    const currentIdx = CEFR_LEVELS_ORDER.indexOf(updatedProgress.currentLevel);
    const prevLevel = CEFR_LEVELS_ORDER[currentIdx - 1];

    if (prevLevel) {
      // Step down to rebuild confidence. Reset the rolling window so the child
      // gets a clean run at the easier level instead of immediately re-triggering.
      finalProgress = {
        ...updatedProgress,
        currentLevel: prevLevel,
        wordsAtLevel: 0,
        recentAccuracies: [],
      };
      leveledDown = true;
    }
  }

  const nextState: MultiLangProgressState = {
    ...state,
    languageProgress: {
      ...state.languageProgress,
      [input.language]: finalProgress,
    },
  };

  saveMultiLangState(storage, nextState);

  return {
    state: nextState,
    leveledUp,
    leveledDown,
    newLevel: finalProgress.currentLevel,
  };
}

// ── Read helpers ──────────────────────────────────────────────────────────────

export function getActiveLanguageProgress(
  state: MultiLangProgressState,
): LanguageCEFRProgress | null {
  return state.languageProgress[state.activeLanguage] ?? null;
}

export function getLanguageLevel(
  state: MultiLangProgressState,
  language: TargetLanguage,
): CEFRLevel {
  return state.languageProgress[language]?.currentLevel ?? 'A1';
}

export function hasStartedLanguage(
  state: MultiLangProgressState,
  language: TargetLanguage,
): boolean {
  return state.startedLanguages.includes(language);
}

/** Returns mastery % for progress bar (0–100). */
export function getLevelMasteryPercent(
  state: MultiLangProgressState,
  language: TargetLanguage,
): number {
  const progress = state.languageProgress[language];
  if (!progress) return 0;

  const meta = CEFR_LEVEL_META[progress.currentLevel];
  return Math.min(100, Math.round((progress.wordsAtLevel / meta.wordsToMaster) * 100));
}

