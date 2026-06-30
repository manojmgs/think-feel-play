// @languagebee-mode
/**
 * LanguageBee — Multi-Language & CEFR Types
 *
 * Extends the existing LanguageBee type system with:
 * - Target language selection (en, es — Phase 1; fr, de planned)
 * - CEFR proficiency levels (A1 → C2)
 * - Age-band × language × level content keying
 * - LocalizedString compliance for all user-facing text (MODULE_BIBLE §13.2)
 *
 * Design rules:
 * - Age band drives UI complexity and game availability (unchanged)
 * - CEFR level drives vocabulary and grammar content (new)
 * - Both move independently — a 9-year-old can be A2 in Spanish
 *
 * ⚠️ HOW TO ADD A NEW LANGUAGE:
 *   1. Add the language code to `TargetLanguage` (packages/shared/types/languagebee.ts)
 *   2. Add a `LanguageMeta` entry in `TARGET_LANGUAGES` below
 *   3. Create `data/words/<langCode>/a1Words.ts` in the module
 *   4. Re-export from `data/words/<langCode>/index.ts`
 *   5. Register in `data/words/index.ts` getWordsByTarget()
 *
 * ⚠️ HOW TO ADD A NEW LEVEL (e.g. B1 words):
 *   1. Create `data/words/<langCode>/b1Words.ts`
 *   2. Add one line to `data/words/<langCode>/index.ts` barrel
 *   3. The word bank is automatically available — no engine changes needed
 */

import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { TargetLanguage, CEFRLevel, SupportLanguage } from '@pequemente/shared/types/languagebee';

// Re-export for convenience (avoids deep imports in components)
export type { TargetLanguage, CEFRLevel, SupportLanguage };

// ── Language metadata ─────────────────────────────────────────────────────────

export interface LanguageMeta {
  readonly code: TargetLanguage;
  /** Display name in English */
  readonly name: string;
  /** Name in the language itself */
  readonly nativeName: string;
  readonly flag: string;
  /** true for languages with grammatical gender (es, fr, de) */
  readonly hasGender: boolean;
  /** true for non-Latin script languages (ar, zh, ja) — Phase 2+ */
  readonly hasScript: boolean;
  /** BCP-47 locale tag for TTS */
  readonly ttsLocale: string;
  /** CEFR levels with content available (grows as word banks are authored) */
  readonly availableLevels: CEFRLevel[];
}

/** Supported target languages with metadata — Phase 2: EN + ES + FR + HI */
export const TARGET_LANGUAGES: Record<TargetLanguage, LanguageMeta> = {
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    hasGender: false,
    hasScript: false,
    ttsLocale: 'en-GB',
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1'],
  },
  es: {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    flag: '🇪🇸',
    hasGender: true,
    hasScript: false,
    ttsLocale: 'es-ES',
    // Spanish grammar is authored A1–C2 (only category with full content today).
    // TODO(LanguageBee): this single list conflates content types. When word
    // banks lag grammar, a content-type-aware availability registry should
    // replace this flat list so we never advertise a level with no content.
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
  },
  fr: {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    flag: '🇫🇷',
    hasGender: true,
    hasScript: false,
    ttsLocale: 'fr-FR',
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1'],
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    flag: '🇮🇳',
    hasGender: true,
    hasScript: true,
    ttsLocale: 'hi-IN',
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1'],
  },
};

// ── Canonical CEFR progression (SINGLE SOURCE OF TRUTH) ──────────────────────

/**
 * THE canonical CEFR ordering, low → high. Every consumer (adaptive promotion,
 * placement, grammar selection, world registry) MUST derive ordering from this
 * array or the helpers below — never re-declare a local CEFR array. Adding a new
 * level (or reordering) is a one-line change here that propagates everywhere.
 */
export const CEFR_LEVELS_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

/** Preferred alias for the canonical order (same reference — NOT a duplicate). */
export const CEFR_ORDER: readonly CEFRLevel[] = CEFR_LEVELS_ORDER;

/** Next level up, or null at the C2 ceiling. */
export function getNextCEFRLevel(level: CEFRLevel): CEFRLevel | null {
  const idx = CEFR_LEVELS_ORDER.indexOf(level);
  return idx >= 0 ? CEFR_LEVELS_ORDER[idx + 1] ?? null : null;
}

/** Next level down, or null at the A1 floor. */
export function getPreviousCEFRLevel(level: CEFRLevel): CEFRLevel | null {
  const idx = CEFR_LEVELS_ORDER.indexOf(level);
  return idx > 0 ? CEFR_LEVELS_ORDER[idx - 1] ?? null : null;
}

/** -1 if a < b, 0 if equal, 1 if a > b (by canonical CEFR rank). */
export function compareCEFRLevels(a: CEFRLevel, b: CEFRLevel): number {
  return Math.sign(CEFR_LEVELS_ORDER.indexOf(a) - CEFR_LEVELS_ORDER.indexOf(b));
}

/** True when `a` is at or below `b` in the canonical order. */
export function isCEFRAtOrBelow(a: CEFRLevel, b: CEFRLevel): boolean {
  return CEFR_LEVELS_ORDER.indexOf(a) <= CEFR_LEVELS_ORDER.indexOf(b);
}

// ── CEFR level metadata ───────────────────────────────────────────────────────

export interface CEFRLevelMeta {
  readonly level: CEFRLevel;
  /** Short human-readable label */
  readonly label: string;
  /** Topic cluster description shown in UI */
  readonly description: string;
  /** Age bands where this level is a realistic starting point */
  readonly typicalAgeBands: string[];
  /** Words to master before level-up is unlocked */
  readonly wordsToMaster: number;
  /** Minimum accuracy % across last N sessions to trigger level-up */
  readonly accuracyThreshold: number;
  /** How many consecutive sessions must pass threshold */
  readonly consecutiveSessions: number;
  /** Tailwind colour class for CEFR badge */
  readonly colorClass: string;
}

export const CEFR_LEVEL_META: Record<CEFRLevel, CEFRLevelMeta> = {
  A1: {
    level: 'A1',
    label: 'Starter',
    description: 'Colours, numbers, animals, family, greetings',
    typicalAgeBands: ['3-5', '6-7'],
    wordsToMaster: 30,
    accuracyThreshold: 75,
    consecutiveSessions: 3,
    colorClass: 'level-a1',
  },
  A2: {
    level: 'A2',
    label: 'Elementary',
    description: 'Routines, food, school, feelings, simple sentences',
    typicalAgeBands: ['6-7', '8-10'],
    wordsToMaster: 50,
    accuracyThreshold: 75,
    consecutiveSessions: 3,
    colorClass: 'level-a2',
  },
  B1: {
    level: 'B1',
    label: 'Intermediate',
    description: 'Opinions, comparisons, tenses, narrating events',
    typicalAgeBands: ['8-10', '11-13'],
    wordsToMaster: 80,
    accuracyThreshold: 80,
    consecutiveSessions: 3,
    colorClass: 'level-b1',
  },
  B2: {
    level: 'B2',
    label: 'Upper Intermediate',
    description: 'Abstract ideas, idioms, nuanced emotion, argument',
    typicalAgeBands: ['11-13', '14-18'],
    wordsToMaster: 100,
    accuracyThreshold: 80,
    consecutiveSessions: 4,
    colorClass: 'level-b2',
  },
  C1: {
    level: 'C1',
    label: 'Advanced',
    description: 'Near-native fluency, register, advanced writing',
    typicalAgeBands: ['14-18'],
    wordsToMaster: 120,
    accuracyThreshold: 85,
    consecutiveSessions: 4,
    colorClass: 'level-c1',
  },
  C2: {
    level: 'C2',
    label: 'Mastery',
    description: 'Full mastery, subtle nuance, sophisticated expression',
    typicalAgeBands: ['14-18'],
    wordsToMaster: 150,
    accuracyThreshold: 85,
    consecutiveSessions: 4,
    colorClass: 'level-c2',
  },
};

// ── Age-band × CEFR access gating ───────────────────────────────────────────

/**
 * For each age band: which CEFR levels are ACCESSIBLE (age/cognitive gate).
 * A child CANNOT access a level above their age band's ceiling.
 * They CAN always access lower levels for review.
 *
 * "Accessible" is distinct from "unlocked": accessibility is the age ceiling,
 * unlocking is what the learner has earned or placement granted within it.
 *
 * C2 is accessible ONLY for 14-18 (full mastery is not developmentally
 * appropriate before then). It is still EARNED, never directly placed
 * (see AGE_BAND_PLACEMENT_MAX).
 */
export const AGE_BAND_CEFR_ACCESS: Record<string, CEFRLevel[]> = {
  '3-5':   ['A1'],
  '6-7':   ['A1', 'A2'],
  '8-10':  ['A1', 'A2', 'B1'],
  '11-13': ['A1', 'A2', 'B1', 'B2'],
  '14-18': ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
};

/**
 * The highest CEFR level a learner may be PLACED at directly (placement check).
 * Deliberately below the access ceiling for 14-18: C2 is mastery and must be
 * EARNED through sustained performance from C1 — never assigned by a 30-second
 * self-report. Younger bands place at their full (lower) access ceiling.
 */
export const AGE_BAND_PLACEMENT_MAX: Record<string, CEFRLevel> = {
  '3-5':   'A1',
  '6-7':   'A2',
  '8-10':  'B1',
  '11-13': 'B2',
  '14-18': 'C1',
};

/** All CEFR levels accessible (age gate) for an age band, low → high. */
export function getAccessibleCEFRLevels(ageBand: string): CEFRLevel[] {
  return AGE_BAND_CEFR_ACCESS[ageBand] ?? ['A1'];
}

/** True when a CEFR level is age-accessible for the given band. */
export function canAccessCEFRLevel(ageBand: string, level: CEFRLevel): boolean {
  return getAccessibleCEFRLevels(ageBand).includes(level);
}

/** Highest level a learner may be PLACED at directly (C1 for 14-18). */
export function getPlacementMaxCEFRLevel(ageBand: string): CEFRLevel {
  return AGE_BAND_PLACEMENT_MAX[ageBand] ?? 'A1';
}

/**
 * Highest level a learner may be PROMOTED to through performance — the full age
 * access ceiling (C2 for 14-18). Promotion can reach one level above placement
 * because the learner has demonstrably earned it.
 */
export function getPromotionMaxCEFRLevel(ageBand: string): CEFRLevel {
  const accessible = getAccessibleCEFRLevels(ageBand);
  return accessible[accessible.length - 1] ?? 'A1';
}

/** Default CEFR level when a child first picks a new language */
export const DEFAULT_CEFR_BY_AGE_BAND: Record<string, CEFRLevel> = {
  '3-5':   'A1',
  '6-7':   'A1',
  '8-10':  'A1',
  '11-13': 'A1',
  '14-18': 'A1',
};

/** Check if a CEFR level is accessible for a given age band */
export function isLevelAllowedForAge(level: CEFRLevel, ageBand: string): boolean {
  return canAccessCEFRLevel(ageBand, level);
}

// ── Word data types ──────────────────────────────────────────────────────────

/**
 * A word entry in the target language.
 *
 * MODULE_BIBLE §13.2 COMPLIANCE:
 * - `definition` MUST be a LocalizedString with en + hi + es
 * - `exampleSentence` MUST be a LocalizedString when provided
 * - NEVER use plain string for user-facing fields
 */
export interface MultiLangWordEntry {
  /** The word in the target language */
  readonly word: string;
  /**
   * Definition / meaning in all required locales.
   * REQUIRED: en, hi, es (compliance enforced by tests)
   */
  readonly definition: LocalizedString;
  /**
   * Example sentence using the word.
   * REQUIRED: en, hi, es when provided.
   */
  readonly exampleSentence?: LocalizedString;
  /** Grammatical gender (es / fr / de only) */
  readonly gender?: 'M' | 'F' | 'N';
  /** Article to show as hint (e.g. "el", "la", "der") */
  readonly article?: string;
  /** Plural form if irregular */
  readonly plural?: string;
  /** Audio asset key for TTS lookup — format: `{langCode}_{word}` */
  readonly audioKey: string;
}

/**
 * The full language-aware word record.
 * One record per word per target language per CEFR level.
 *
 * ─────────────────────────────────────────
 * HOW TO ADD A NEW WORD (< 2 minutes):
 * ─────────────────────────────────────────
 * 1. Open `data/words/a1/<topic>.ts`
 * 2. Call `concept4()` with en/es/fr/hi data
 * 3. Done — word is automatically included in all sessions
 * ─────────────────────────────────────────
 *
 * NOTE ON `english` FIELD:
 * The `english` field is kept for backward compatibility with existing game
 * components and tests. New code MUST use `translations` and `definition`
 * instead. `english` will be removed in a future major version.
 */
export interface LangWord {
  readonly id: string;
  /** Target language this entry is for (what the child is LEARNING) */
  readonly language: TargetLanguage;
  /** CEFR level of this word */
  readonly cefrLevel: CEFRLevel;
  /** Age bands that should see this word */
  readonly ageBands: string[];
  /** Thematic topic cluster */
  readonly topic: WordTopic;
  /** Emoji illustrating the word — mandatory for ages 3-7 */
  readonly emoji?: string;
  /**
   * Optional set identifier for multi-set content.
   * Enables "A1 Set 1 / Set 2" expansion without conflicting IDs.
   * Format: `<level>-set<n>` e.g. 'a1-set1', 'a2-set1', 'a2-set2'
   * Undefined = default/first set.
   */
  readonly setId?: string;

  /**
   * Shared concept definition in all support languages.
   * Use `tField(word.definition, supportLanguage)` to render.
   * Contains en + hi + es (required) + fr (required for concept4 content).
   */
  readonly definition: LocalizedString;

  /**
   * Word forms in all four supported target languages.
   * Use this for compare mode and for support language display.
   * Key = language code ('en' | 'es' | 'fr' | 'hi').
   */
  readonly translations: Partial<Record<TargetLanguage, {
    readonly word: string;
    readonly audioKey: string;
  }>>;

  /**
   * Target language entry (the word being LEARNED in `language`).
   * `definition` on target is the same shared definition (for backward compat).
   */
  readonly target: MultiLangWordEntry;

  /**
   * @deprecated Use `translations.en` and `definition` instead.
   * Kept for backward compatibility with tests and existing game components.
   * New code MUST NOT use this field.
   */
  readonly english: {
    readonly word: string;
    readonly definition: LocalizedString;
    readonly audioKey: string;
  };
}

// ── Topic taxonomy (CEFR-aligned) ────────────────────────────────────────────

export type WordTopic =
  // A1 topics (ages 3-7 core)
  | 'colours'
  | 'numbers'
  | 'animals'
  | 'family'
  | 'greetings'
  | 'body'
  | 'classroom'
  | 'food-basics'
  // A2 topics (ages 5-10)
  | 'routines'
  | 'food-extended'
  | 'feelings'
  | 'school'
  | 'home'
  | 'weather'
  | 'clothes'
  | 'sports'
  // B1 topics (ages 8-13)
  | 'travel'
  | 'technology'
  | 'environment'
  | 'community'
  | 'health'
  | 'culture'
  // B2 topics (ages 11-17)
  | 'abstract-ideas'
  | 'identity'
  | 'society'
  | 'media'
  | 'relationships'
  // C1 topics (ages 14-17)
  | 'ethics'
  | 'politics'
  | 'literature'
  | 'professional';

export const WORD_TOPICS_BY_CEFR: Record<CEFRLevel, WordTopic[]> = {
  A1: ['colours', 'numbers', 'animals', 'family', 'greetings', 'body', 'classroom', 'food-basics'],
  A2: ['routines', 'food-extended', 'feelings', 'school', 'home', 'weather', 'clothes', 'sports'],
  B1: ['travel', 'technology', 'environment', 'community', 'health', 'culture'],
  B2: ['abstract-ideas', 'identity', 'society', 'media', 'relationships'],
  C1: ['ethics', 'politics', 'literature', 'professional'],
  C2: ['ethics', 'politics', 'literature', 'professional'],
};

// ── Learning mode types ───────────────────────────────────────────────────────

/**
 * Determines how much support is shown during a session.
 *
 * - learning  : target word prominent; support translation small (or always visible for 3-5)
 * - compare   : multiple languages side-by-side on demand (age >= 8 only)
 * - immersion : support hidden; revealed only on explicit "Help" tap (age >= 8 only)
 */
export type LearningMode = 'learning' | 'compare' | 'immersion';

/**
 * Returns true if the given mode is allowed for the child's age band.
 * 'learning' is always allowed.
 * 'compare' and 'immersion' require age >= 8.
 *
 * For age 3-5, the UI MUST always show support — use this guard before
 * hiding any support text.
 */
export function isLearningModeAllowed(mode: LearningMode, ageBand: string): boolean {
  if (mode === 'learning') return true;
  // compare and immersion: age 8+
  const minAge = parseInt(ageBand.split('-')[0] ?? '0', 10);
  return minAge >= 8;
}

/**
 * Returns true if support (help/translation) MUST always be visible.
 * This is the case for ages 3-5 — never hide support for young children.
 */
export function isSupportAlwaysVisible(ageBand: string): boolean {
  return ageBand === '3-5';
}

// ── Session content key ───────────────────────────────────────────────────────

/**
 * The 4-way key used to look up the right word bank and game config.
 * Passed from the LanguageBee orchestrator down to every game component.
 */
export interface LanguageSessionKey {
  readonly ageBand: string;
  /** The language the child is LEARNING this session */
  readonly language: TargetLanguage;
  readonly cefrLevel: CEFRLevel;
  /**
   * The language used for definitions, hints, and comfort text.
   * Defaults to 'en' if not set.
   * NEVER equals targetLanguage (game engine must handle this edge case by
   * falling back to a third language or to English).
   */
  readonly supportLanguage: SupportLanguage;
  /** Active learning mode for this session */
  readonly mode?: LearningMode;
}

// ── Per-language CEFR progress state ─────────────────────────────────────────

export interface LanguageCEFRProgress {
  readonly language: TargetLanguage;
  currentLevel: CEFRLevel;
  unlockedLevels: CEFRLevel[];
  /** Words mastered at current CEFR level */
  wordsAtLevel: number;
  /** Rolling mastery score 0–100 */
  masteryScore: number;
  /** Last N session accuracies for consecutive-session check */
  recentAccuracies: number[];
  lastPlayedIso: string | null;
  /**
   * True once the child has completed (or skipped) the quick placement check
   * for this language. Prevents re-offering. Absent on legacy records.
   */
  placementDone?: boolean;
}

export function defaultLanguageCEFRProgress(language: TargetLanguage): LanguageCEFRProgress {
  return {
    language,
    currentLevel: 'A1',
    unlockedLevels: ['A1'],
    wordsAtLevel: 0,
    masteryScore: 0,
    recentAccuracies: [],
    lastPlayedIso: null,
  };
}

// ── Level-up check utility ────────────────────────────────────────────────────

/**
 * Returns true if the given progress state qualifies for level-up.
 * Called after every session result is recorded.
 *
 * Promotion target = the next canonical level, gated by age accessibility. For
 * 14-18 this reaches C2 (the promotion ceiling); younger bands stop at their
 * lower access ceiling. C2 is therefore EARNED here, never placed.
 */
export function shouldLevelUp(
  progress: LanguageCEFRProgress,
  ageBand: string,
): boolean {
  const meta = CEFR_LEVEL_META[progress.currentLevel];

  const nextLevel = getNextCEFRLevel(progress.currentLevel);
  if (!nextLevel || !canAccessCEFRLevel(ageBand, nextLevel)) return false;

  if (progress.wordsAtLevel < meta.wordsToMaster) return false;

  const recent = progress.recentAccuracies.slice(-meta.consecutiveSessions);
  if (recent.length < meta.consecutiveSessions) return false;

  return recent.every(acc => acc >= meta.accuracyThreshold);
}

// ── Gentle level-down (ZPD protection) ───────────────────────────────────────

/**
 * Sustained-struggle thresholds for a gentle CEFR step-down.
 *
 * Pedagogy (PEDAGOGY_REFERENCE / instructions §12): keep the child in the
 * Zone of Proximal Development (~60–80% success). When a child sits far below
 * that band for several sessions, the level is *too hard* — staying there only
 * produces repeated failure and shame. We step DOWN one CEFR level (never below
 * the A1 floor) so the child rebuilds confidence before climbing again.
 *
 * The outer loop is intentionally SLOW and asymmetric: stepping down needs
 * sustained struggle (3 sessions), while in-session softening (inner loop)
 * handles short-term wobble. This avoids demotion "yo-yo".
 */
export const LEVEL_DOWN_ACCURACY = 40;
export const LEVEL_DOWN_CONSECUTIVE_SESSIONS = 3;

/**
 * Returns true if the child has struggled enough to warrant a gentle step-down.
 * Never demotes below A1. Lower CEFR levels are always age-accessible, so no
 * age-band check is required (unlike level-up).
 *
 * Shame-free contract: the caller MUST NOT surface "you dropped a level" copy.
 * The step-down is silent — the child simply sees easier, winnable words.
 */
export function shouldLevelDown(progress: LanguageCEFRProgress): boolean {
  const currentIdx = CEFR_LEVELS_ORDER.indexOf(progress.currentLevel);
  if (currentIdx <= 0) return false; // already at the A1 floor

  const recent = progress.recentAccuracies.slice(-LEVEL_DOWN_CONSECUTIVE_SESSIONS);
  if (recent.length < LEVEL_DOWN_CONSECUTIVE_SESSIONS) return false;

  return recent.every(acc => acc < LEVEL_DOWN_ACCURACY);
}

