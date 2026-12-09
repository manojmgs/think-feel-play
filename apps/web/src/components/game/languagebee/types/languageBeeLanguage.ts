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
  readonly availableLevels: readonly CEFRLevel[];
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
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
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
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    nativeName: 'हिंदी',
    flag: '🇮🇳',
    hasGender: true,
    hasScript: true,
    ttsLocale: 'hi-IN',
    availableLevels: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'],
  },
};

/**
 * Canonical list of target language codes.
 *
 * SINGLE SOURCE OF TRUTH — derived from `TARGET_LANGUAGES`. Iterate this constant
 * instead of hardcoding language arrays (`['en', 'es', …]`) so that adding a new
 * language to `TARGET_LANGUAGES` automatically flows through selectors, content
 * coverage checks, and compliance tests with no further edits (DRY / OCP).
 */
export const TARGET_LANGUAGE_CODES = Object.keys(TARGET_LANGUAGES) as TargetLanguage[];

/** True when the language advertises content for the given CEFR level. */
export function languageOffersLevel(code: TargetLanguage, level: CEFRLevel): boolean {
  return TARGET_LANGUAGES[code].availableLevels.includes(level);
}

// ── Canonical CEFR progression, metadata & access policy ─────────────────────
//
// MOVED to keep this module to type contracts only:
//   - CEFR ordering + helpers and the level metadata → `domain/cefr.ts`
//   - adaptive level-up / level-down behaviour        → `engine/adaptiveLevel.ts`
//
// Re-exported here as a thin compatibility facade so existing importers keep a
// stable path. New code SHOULD import directly from `domain/cefr` /
// `engine/adaptiveLevel`. (CEFRLevelMeta type also flows through this re-export.)
export {
  CEFR_LEVELS_ORDER,
  CEFR_ORDER,
  getNextCEFRLevel,
  getPreviousCEFRLevel,
  compareCEFRLevels,
  isCEFRAtOrBelow,
  CEFR_LEVEL_META,
  AGE_BAND_CEFR_ACCESS,
  AGE_BAND_PLACEMENT_MAX,
  getAccessibleCEFRLevels,
  canAccessCEFRLevel,
  getPlacementMaxCEFRLevel,
  getPromotionMaxCEFRLevel,
  DEFAULT_CEFR_BY_AGE_BAND,
  isLevelAllowedForAge,
  type CEFRLevelMeta,
} from '../domain/cefr';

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
    readonly article?: string;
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
  | 'professional'
  // C2 topics (ages 14-17, near-native mastery)
  | 'rhetoric'
  | 'nuance-register'
  | 'advanced-idioms'
  | 'academic-discourse'
  | 'literary-style'
  | 'satire-irony'
  | 'debate-rebuttal'
  | 'professional-negotiation'
  | 'cultural-subtext'
  | 'precision-synonyms';

export const WORD_TOPICS_BY_CEFR: Record<CEFRLevel, WordTopic[]> = {
  A1: ['colours', 'numbers', 'animals', 'family', 'greetings', 'body', 'classroom', 'food-basics'],
  A2: ['routines', 'food-extended', 'feelings', 'school', 'home', 'weather', 'clothes', 'sports'],
  B1: ['travel', 'technology', 'environment', 'community', 'health', 'culture'],
  B2: ['abstract-ideas', 'identity', 'society', 'media', 'relationships'],
  C1: ['ethics', 'politics', 'literature', 'professional'],
  C2: [
    'rhetoric', 'nuance-register', 'advanced-idioms', 'academic-discourse', 'literary-style',
    'satire-irony', 'debate-rebuttal', 'professional-negotiation', 'cultural-subtext', 'precision-synonyms',
  ],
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

// ── Adaptive CEFR engine (re-exported facade) ────────────────────────────────
//
// MOVED to `engine/adaptiveLevel.ts` so the adaptive BEHAVIOUR lives in the
// engine layer (pure functions) rather than this types module. Re-exported here
// as a thin compatibility facade; new code SHOULD import from
// `engine/adaptiveLevel` directly.
export {
  defaultLanguageCEFRProgress,
  shouldLevelUp,
  shouldLevelDown,
  LEVEL_DOWN_ACCURACY,
  LEVEL_DOWN_CONSECUTIVE_SESSIONS,
} from '../engine/adaptiveLevel';

