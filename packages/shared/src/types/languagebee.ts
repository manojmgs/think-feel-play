// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * LanguageBee Type Definitions
 *
 * All types for Language Games module
 * Ensures type safety and pedagogical constraints
 *
 * @see doc/languagebee/Language_Games_Final_PRD.md
 * @see doc/languagebee/LANGUAGE_GAME_TEMPLATE.md
 */

// Bloom's Taxonomy depth axis (doc/BLOOM_TAXONOMY_LAYER.md, P0 binding).
import type { BloomLevel } from './bloom';

// Age band identity is owned by @pequemente/config/ageBands (single source of truth).
// Imported for in-file use and re-exported below — never redeclared here.
import type { AgeBand } from '@pequemente/config/ageBands';

// Note: French ('fr') staged for future release. Remove from active supported
// languages until content translations are available to avoid widespread
// missing-key compile errors. Add back 'fr' only when translation coverage is
// completed across the codebase.
export type SupportedLanguage = 'en' | 'es' | 'hi' | 'ar' | 'de';

/**
 * Target language for learning (what the child is PRACTISING).
 * Phase 1: en, es  |  Phase 2: fr, hi
 * Language-neutral — no language is privileged as anchor.
 */
// Target languages for learning. French is staged for Phase 2 but excluded
// from the active union until translations/content are available project-wide.
// Target languages for learning. French is planned and available as a
// target language even if it's not yet exposed as a UI supported language.
export type TargetLanguage = 'en' | 'es' | 'fr' | 'hi';

/**
 * Support language — the language used for help text, definitions, and UI comfort.
 * Chosen by the child/parent via the language switcher.
 * Aliases the UI-supported set (SupportedLanguage) so help text is only offered
 * in languages the shell is actually translated into — distinct from the
 * learnable TargetLanguage set.
 */
export type SupportLanguage = SupportedLanguage;

/**
 * CEFR proficiency level.
 * A child's CEFR level moves independently of their age band.
 * Age may shape presentation and scaffolding, never CEFR eligibility.
 */
export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

/**
 * Learning stages for vocabulary mastery
 * Must be completed in order (no skipping)
 */
export type LearningStage = 'recognition' | 'recall' | 'usage' | 'confidence' | 'production';

/**
 * Word categories for organization
 */
export type WordCategory =
  | 'emotion'
  | 'action'
  | 'thing'
  | 'place'
  | 'time'
  | 'person'
  | 'description';

/**
 * Content source tracking
 */
export type ContentSource = 'built-in' | 'parent' | 'teacher' | 'ai-assisted';

/**
 * Age bands with cognitive constraints.
 * Canonical source of truth: @pequemente/config/ageBands (re-exported, not redeclared).
 */
export type { AgeBand } from '@pequemente/config/ageBands';

/**
 * Game types (age-gated)
 */
export type LanguageGameType =
  | 'flashcard'
  | 'meaning-to-word'
  | 'sentence-to-word'
  | 'sentence-builder'
  | 'emotion-matching'
  | 'mixed-practice'
  | 'timed-practice'
  | 'rewrite-tone'
  | 'argument-debate'
  | 'bee-cafe' // Phase 2: consequence-based café roleplay (speaking / APPLY)
  | 'pronunciation'; // NEW: Expert-recommended (HIGHEST PRIORITY)

/**
 * BrainSkill — the cognitive faculty a game format trains.
 *
 * Foundational vocabulary (sibling of CEFRLevel/BloomLevel). Derived faithfully
 * from the PRD "Engine ↔ skill ↔ CEFR coverage" table — the union is the full
 * skill map; the GAME_TYPE → skill *mapping* is module-owned in
 * `engine/brainSkill.ts` (mirrors how `engine/bloom.ts` owns the Bloom mapping).
 */
export type BrainSkill =
  | 'recognition'    // vocabulary recognition (flashcard)
  | 'listening'      // listening / phonology (pronunciation)
  | 'recall'         // active recall (meaning-to-word, matching)
  | 'grammar'        // grammar / syntax (sentence builder, fill-the-blank)
  | 'comprehension'  // reading / comprehension (Story Path)
  | 'speaking'       // speaking / interaction (Bee Café)
  | 'evaluation'     // register / evaluation (rewrite & tone)
  | 'argumentation'  // argue & debate
  | 'creation'       // creation / output (Creator Studio, 14+)
  | 'flexibility';   // cognitive flexibility (Language Switch)

/**
 * MistakeType — WHAT kind of error a child made (NOT "wrong"; mistakes are data).
 *
 * The full taxonomy is declared here, but a type is only *recorded* when a live
 * engine can detect it deterministically (see MISTAKE_TYPE_DETECTABLE_FROM).
 * Per PRD §10.1 D-M2: V1 emits only `recall` / `meaning` / `pronunciation`;
 * the richer types activate automatically when their engines ship — no migration.
 */
export type MistakeType =
  | 'recall'          // could not retrieve the word
  | 'meaning'         // confused the meaning / chose the wrong sense
  | 'pronunciation'   // form known, spoken/heard form wrong
  | 'word-order'      // syntax / sequencing error
  | 'gender-article'  // agreement: gender, article, plural
  | 'false-friend'    // misled by a similar-looking word
  | 'comprehension';  // misunderstood a passage / context

/**
 * The engine that can deterministically detect a given MistakeType.
 * Existing engines align with LanguageGameType; `bee-cafe` / `story-path`
 * are future production engines (added to LanguageGameType when built).
 */
export type MistakeDetectorEngine =
  | 'flashcard'
  | 'meaning-to-word'
  | 'pronunciation'
  | 'sentence-builder'
  | 'bee-cafe'
  | 'story-path';

/** Detector engines that exist in production today (so V1 may emit their types). */
export const V1_LIVE_DETECTOR_ENGINES: readonly MistakeDetectorEngine[] = [
  'flashcard',
  'meaning-to-word',
  'pronunciation',
] as const;

/** Each MistakeType → the engine that detects it. (AC0.4: every type declares one.) */
export const MISTAKE_TYPE_DETECTABLE_FROM: Record<MistakeType, MistakeDetectorEngine> = {
  recall:           'flashcard',
  meaning:          'meaning-to-word',
  pronunciation:    'pronunciation',
  'word-order':     'sentence-builder',
  'gender-article': 'sentence-builder',
  'false-friend':   'bee-cafe',
  comprehension:    'story-path',
};

/** True when the type's detector engine ships today (i.e. emittable in V1). */
export function isMistakeTypeDetectableInV1(type: MistakeType): boolean {
  return V1_LIVE_DETECTOR_ENGINES.includes(MISTAKE_TYPE_DETECTABLE_FROM[type]);
}

/** The V1-detectable subset — exactly `recall` / `meaning` / `pronunciation`. */
export const V1_DETECTABLE_MISTAKE_TYPES: readonly MistakeType[] = (
  Object.keys(MISTAKE_TYPE_DETECTABLE_FROM) as MistakeType[]
).filter(isMistakeTypeDetectableInV1);

/**
 * Foundation word structure
 */
export interface FoundationWord {
  id: string;
  term: string;
  definition: string;
  category?: WordCategory;
  primarySkill: string; // Maps to LOGIC or EQ sub-skill
  secondarySkill?: string;
  exampleSentence?: string;
  partOfSpeech?: 'noun' | 'verb' | 'adjective' | 'adverb' | 'preposition';
}

/**
 * Multi-language word entry
 */
export interface MultiLanguageWord extends FoundationWord {
  languageCode: SupportedLanguage;
  translations?: Partial<Record<SupportedLanguage, {
    term: string;
    definition: string;
    exampleSentence?: string;
  }>>;
}

/**
 * Word mastery tracking
 */
export interface WordMastery {
  wordId: string;
  profileId: string;
  currentStage: LearningStage;
  timesSeenRecognition: number;
  timesSeenRecall: number;
  timesSeenUsage: number;
  timesCorrect: number;
  timesIncorrect: number;
  usedInSentence: boolean;
  masteryAchieved: boolean; // ≥3 seen, ≥2 correct, ≥1 sentence
  lastPracticedAt: Date;
  firstSeenAt: Date;
}

/**
 * Language game question structure
 */
export interface LanguageGameQuestion {
  id: string;
  type: LanguageGameType;
  word: FoundationWord;
  prompt: string;
  choices?: string[];
  correctAnswer: string;
  primarySubSkill: string;
  secondarySubSkill?: string;
  ageBand: AgeBand;
  difficulty: 'easy' | 'medium' | 'hard';
  learningStage: LearningStage;
  source: ContentSource;
  createdBy?: string; // parentId or teacherId
  /** The language code of the target language the question belongs to (what the child is learning) */
  languageCode: TargetLanguage;
  /**
   * Bloom's Taxonomy depth (doc/BLOOM_TAXONOMY_LAYER.md). Optional in Phase 1;
   * derived from the game format via `bloomForGameType`. Age-gated by
   * `BLOOM_GATING_BY_AGE` — never deeper than the child's age band permits.
   */
  bloomLevel?: BloomLevel;
}

/**
 * Game session configuration
 */
export interface LanguageGameSession {
  sessionId: string;
  profileId: string;
  gameType: LanguageGameType;
  ageBand: AgeBand;
  targetWords: string[]; // word IDs
  targetSkills: string[]; // sub-skill IDs
  questionCount: number; // 4-6 for age 8
  duration: number; // 5-8 minutes in seconds
  allowTimeLimit: boolean; // only for age 8+
  startedAt: Date;
  completedAt?: Date;
}

/**
 * Question result
 *
 * MODULE_BIBLE §7 — NEVER use `isCorrect: boolean`.
 * Use `qualityRank: 0|1|2|3` (0 = best).
 * `isCorrect` is kept for backward compatibility during migration;
 * new code MUST use `qualityRank` instead.
 */
export interface QuestionResult {
  questionId: string;
  wordId: string;
  /** @deprecated Use qualityRank instead. Will be removed in next major version. */
  isCorrect: boolean;
  /**
   * Quality rank of the answer (MODULE_BIBLE Commandment #1).
   * 0 = correct/best, 1 = near-miss, 2 = wrong with context, 3 = wrong
   * For multiple-choice vocabulary: 0 = correct, 3 = wrong.
   */
  qualityRank: 0 | 1 | 2 | 3;
  timeSpent: number; // seconds
  learningStage: LearningStage;
  primarySubSkill: string;
  secondarySubSkill?: string;
  /**
   * Explicit Mistake-Garden signal for two-axis games (e.g. Bee Café), where a
   * weak `qualityRank` is NOT necessarily a plantable mistake (a gentle, shy but
   * on-target line is rank 2 yet is not an error — Commandment #4). When this
   * property is PRESENT it OVERRIDES the qualityRank-based plant gate:
   *   - a MistakeType ⇒ plant exactly this type;
   *   - null          ⇒ never a plant (on-target, regardless of qualityRank).
   * ABSENT ⇒ legacy behaviour: plant iff qualityRank ≥ 2, type via `classify`.
   */
  mistakeType?: MistakeType | null;
}

/**
 * Session results
 */
export interface LanguageGameResults {
  sessionId: string;
  profileId: string;
  gameType: LanguageGameType;
  totalQuestions: number;
  correctAnswers: number;
  accuracyPercent: number;
  totalTimeSpent: number;
  wordsLearned: string[]; // word IDs that reached mastery
  skillProgress: Record<string, {
    correct: number;
    total: number;
  }>;
  questionResults: QuestionResult[];
  completedAt: Date;
}

/**
 * Parent-provided content
 */
export interface ParentWordContent {
  id: string;
  parentId: string;
  profileId: string; // which child
  words: FoundationWord[];
  sentences?: string[];
  theme?: string;
  validationStatus: 'pending' | 'approved' | 'rejected';
  validationErrors?: string[];
  createdAt: Date;
  approvedBy?: string; // AI or admin
}

/**
 * AI assistance request
 */
export interface AIAssistanceRequest {
  parentId: string;
  profileId: string;
  ageBand: AgeBand;
  requestType: 'generate-sentences' | 'normalize-definitions' | 'suggest-words' | 'validate-difficulty';
  inputWords?: string[];
  inputSentences?: string[];
  targetSkill?: string;
}

/**
 * AI assistance response
 */
export interface AIAssistanceResponse {
  requestId: string;
  suggestions: {
    words?: FoundationWord[];
    sentences?: string[];
    normalizedDefinitions?: Record<string, string>;
  };
  validationResults?: {
    ageAppropriate: boolean;
    cognitiveLoadOk: boolean;
    skillsMapped: boolean;
    errors: string[];
    warnings: string[];
  };
}

/**
 * Age-band cognitive constraints
 */
export interface AgeBandConstraints {
  ageBand: AgeBand;
  maxWorkingMemory: number; // items
  allowAbstractThinking: boolean;
  allowHypotheticals: boolean;
  allowMetacognition: 'none' | 'basic' | 'advanced';
  maxSentenceWords: number;
  allowedTenses: ('present' | 'past' | 'future')[];
  allowedGameTypes: LanguageGameType[];
  sessionDurationMinutes: [number, number]; // [min, max]
  questionCountRange: [number, number]; // [min, max]
}

/**
 * Game type metadata
 */
export interface GameTypeMetadata {
  id: LanguageGameType;
  name: string;
  description: string;
  emoji: string;
  minAge: number;
  maxAge: number;
  primaryLearningStage: LearningStage;
  requiredSkills: string[];
  mobileOptimized: boolean;
  requiresKeyboard: boolean;
}

/**
 * Validation result
 */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  checkedRules: string[];
}

/**
 * Progress summary for UI
 */
export interface LanguageProgressSummary {
  profileId: string;
  totalWordsIntroduced: number;
  wordsInRecognition: number;
  wordsInRecall: number;
  wordsInUsage: number;
  wordsInConfidence: number;
  wordsMastered: number;
  masteryPercentage: number;
  skillProgress: Record<string, {
    wordsAssociated: number;
    wordsMastered: number;
    masteryPercent: number;
  }>;
  recentSessions: LanguageGameSession[];
  streakDays: number;
  lastPlayedAt?: Date;
}

/**
 * Teacher assignment for language practice
 */
export interface TeacherLanguageAssignment {
  id: string;
  teacherId: string;
  targetType: 'profile' | 'class' | 'age-group';
  targetIds: string[];
  wordIds: string[];
  gameTypes: LanguageGameType[];
  dueDate?: Date;
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'completed' | 'archived';
  createdAt: Date;
}

/**
 * Mastery analytics for insights
 */
export interface MasteryAnalytics {
  profileId: string;
  ageBand: AgeBand;
  fastLearningWords: string[]; // mastered in ≤5 exposures
  slowLearningWords: string[]; // not mastered after ≥10 exposures
  forgottenWords: string[]; // mastered but recent accuracy <50%
  recommendedFocus: string[]; // words needing more practice
  strongSkills: string[]; // sub-skills with >80% mastery
  developingSkills: string[]; // sub-skills with 50-80% mastery
  needsAttentionSkills: string[]; // sub-skills with <50% mastery
}

/**
 * Spaced Repetition (Phase 2)
 * Stores scheduling metadata for each word per profile.
 * This is the frontend domain model mirrored by the backend (MariaDB).
 */
export type WordStage = 'new' | 'learning' | 'review' | 'mastered';

export interface WordSchedule {
  wordId: string;
  profileId: number; // Note: backend uses numeric profile id
  stage: WordStage;
  interval: number; // days until next review
  easeFactor: number; // 1.3 - 2.5
  nextReviewDate: Date;
  consecutiveCorrect: number;
  totalAttempts: number;
  lastAttemptDate: Date;
  createdAt: Date;
  updatedAt: Date;
}
