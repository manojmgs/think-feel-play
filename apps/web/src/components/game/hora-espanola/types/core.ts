import type { SupportedLanguage } from '@/contexts/i18n';

/** Hora now delegates to the platform-wide language set. */
export type HoraUiLanguage = SupportedLanguage;
export type HoraGameMode = 'kids' | 'challenge' | 'auto';
export type HoraPlayMode = 'learn' | 'practice' | 'test';
export type HoraScreen = 'home' | 'question' | 'progress' | 'settings' | 'test-summary' | 'concept-intro' | 'reinforce';
export type DifficultyBand = 'easy' | 'medium' | 'hard';

/** All supported curriculum levels. Phase 5 adds Level 9 (Advanced Seconds). */
export type HoraLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type InteractionType = 'MCQ' | 'DRAG_CLOCK' | 'MATCH' | 'TIMELINE' | 'INPUT';

export type SkillTag =
  | 'analog-read'
  | 'digital-read'
  | 'roman-read'
  | 'analog-digital-convert'
  | 'spanish-phrase-produce'
  | 'spanish-phrase-understand'
  | 'english-phrase'
  | 'elapsed-time'
  | 'time-concept'
  | 'seconds-read'
  | 'seconds-read-advanced'  // Level 9: exact second position, patterns
  | 'seconds-elapsed';       // Level 9: elapsed seconds / stopwatch conversion

export type ErrorSubType =
  | 'minute_off_by_5'
  | 'minute_off_by_1'
  | 'hour_lagging'
  | 'hour_ahead'
  | 'roman_swap'
  | 'direction_confusion'
  | 'between_numbers_misread'
  | 'format_confusion'
  | 'leading_zero_omit'
  | 'am_pm_swap'
  | 'second_off_by_5'           // Level 9: misread at 5-second boundary
  | 'second_off_by_1'           // Level 9: off by 1–4 seconds
  | 'second_hand_confusion';    // Level 9: confused second hand with minute hand

export type ReflectionState =
  | 'idle'
  | 'notice'
  | 'explain'
  | 'fix_attempt'
  | 'transfer'
  | 'complete';

export type TimeModel = {
  hours: number;
  minutes: number;
  seconds: number;
};

export interface LocalizedText {
  en: string;
  hi?: string;
  es?: string;
  fr?: string;
  ar?: string;
  de?: string;
}

export interface HoraQuestionOption {
  id: string;
  label: LocalizedText;
  isCorrect: boolean;
}

export interface HoraQuestion {
  id: string;
  level: HoraLevel;
  difficultyBand: DifficultyBand;
  skillTag: SkillTag;
  interactionType: InteractionType;
  localizedPrompt: LocalizedText;
  canonicalTime?: TimeModel;
  options?: HoraQuestionOption[];
  toleranceRule?: {
    minuteTolerance: number;
    hourTolerance: number;
    mode: 'kids' | 'challenge' | 'always';
  };
  evaluationConfig: {
    checkHour: boolean;
    checkMinute: boolean;
    checkSecond: boolean;
    checkFormat: boolean;
    acceptBothSpanishFormats: boolean;
  };
  support?: {
    hint: LocalizedText;
    highlightHand?: 'hour' | 'minute' | 'both';
    targetLabel?: string;
  };
  display?: {
    digital12: string;
    digital24: string;
  };
}

export type HoraAnswer =
  | { type: 'time'; value: TimeModel }
  | { type: 'choice'; optionId: string }
  | { type: 'phrase'; value: string };

export interface EvaluationResult {
  correct: boolean;
  hourCorrect: boolean;
  minuteCorrect: boolean;
  secondCorrect: boolean;
  formatCorrect: boolean;
  skillTag: SkillTag;
  errorSubType?: ErrorSubType;
  partialCorrect: boolean;
  supportMessage: LocalizedText;
}

export interface Attempt {
  id: string;
  questionId: string;
  timestamp: number;
  promptShown: string;
  expectedAnswer: string;
  childAnswer: string;
  hourCorrect: boolean;
  minuteCorrect: boolean;
  secondCorrect: boolean;
  formatCorrect: boolean;
  skillTag: SkillTag;
  errorSubType?: ErrorSubType;
  responseTimeMs: number;
  confidenceFlag?: 'confident' | 'unsure' | 'skipped';
  reflectionTriggered: boolean;
  level: HoraLevel;
  mode: HoraPlayMode;
  difficultyBand: DifficultyBand;
  correct: boolean;
}

export interface ReflectionGateContext {
  state: ReflectionState;
  retryCount: number;
  currentErrorSubType?: ErrorSubType;
  currentSkillTag?: SkillTag;
  guidedSolutionShown: boolean;
  transferQuestionId?: string;
}

export type ReflectionEvent =
  | { type: 'INCORRECT_ANSWER'; errorSubType?: ErrorSubType; skillTag: SkillTag }
  | { type: 'OBSERVATION_SELECTED' }
  | { type: 'EXPLANATION_ACKNOWLEDGED' }
  | { type: 'RETRY_CORRECT' }
  | { type: 'RETRY_INCORRECT' }
  | { type: 'TRANSFER_READY'; questionId: string }
  | { type: 'TRANSFER_COMPLETE' }
  | { type: 'RESET' };

export interface SkillMasteryRecord {
  accuracy: number;
  lastNAttempts: boolean[];
  consecutiveCorrect: number;
  lastPracticed: number;
  mastered: boolean;
}

export type HoraMastery = Partial<Record<SkillTag, SkillMasteryRecord>>;

export interface HoraPersistedState {
  version: number;
  profile: {
    nickname?: string;
    mode: HoraGameMode;
    uiLang: HoraUiLanguage;
    currentLevel: HoraLevel;
  };
  mastery: HoraMastery;
  attempts: Attempt[];
  settings: {
    highContrast: boolean;
    reducedMotion: boolean;
    audioEnabled: boolean;
  };
}

export interface HoraSessionState {
  screen: HoraScreen;
  playMode: HoraPlayMode;
  level: HoraLevel;
  questionIndex: number;
  currentQuestion: HoraQuestion | null;
  pendingTransferQuestion: HoraQuestion | null;
  reflection: ReflectionGateContext;
  lastEvaluation: EvaluationResult | null;
  score: number;
  sessionStartedAt: number;
  /** Populated only in test mode for diagnostics summary */
  testAttempts?: Attempt[];
}

// ─── LEARNING CYCLE (Phase 5) ─────────────────────────────────────────────────
/**
 * A concept card describes one teachable idea.
 * The ConceptIntroScreen renders these before the first evaluation attempt.
 */
export interface ConceptCard {
  id: string;
  level: HoraLevel;
  skillTag: SkillTag;
  title: LocalizedText;
  summary: LocalizedText;
  /** Visual analogy shown on the intro screen (emoji + short metaphor). */
  analogy: LocalizedText;
  /** Bullet-point discoveries the learner should make. */
  discoverPoints: LocalizedText[];
  /** Interactive demo hint shown on the clock overlay. */
  demoHint: LocalizedText;
  /** Hand to highlight on the analog clock during intro (if any). */
  highlightHand?: 'hour' | 'minute' | 'second' | 'all';
}

/**
 * Full learning cycle states (concept → evaluate → reflect → reinforce → progress).
 * This is distinct from the error-triggered ReflectionState.
 */
export type LearningCyclePhase =
  | 'concept'      // Concept introduction screen
  | 'evaluate'     // Active question attempt
  | 'reflect'      // Reflection gate (error-triggered)
  | 'reinforce'    // Targeted reinforcement questions after reflection
  | 'progress';    // Level/concept unlocked — show celebration

export interface LearningCycleContext {
  phase: LearningCyclePhase;
  conceptId: string;
  skillTag: SkillTag;
  /** Questions answered correctly in the current reinforce run. */
  reinforceCorrect: number;
  /** Minimum correct answers needed to progress from reinforce → progress. */
  reinforceTarget: number;
  /** True once the learner has seen the concept intro at least once. */
  conceptSeen: boolean;
  /** Consecutive correct in current evaluate run. */
  evaluateStreak: number;
  /** Minimum streak to skip reinforce and go straight to progress. */
  masteryStreak: number;
}

export type LearningCycleEvent =
  | { type: 'CONCEPT_SEEN' }
  | { type: 'EVALUATE_CORRECT' }
  | { type: 'EVALUATE_INCORRECT'; errorSubType?: ErrorSubType }
  | { type: 'REFLECTION_COMPLETE' }
  | { type: 'REINFORCE_CORRECT' }
  | { type: 'REINFORCE_INCORRECT' }
  | { type: 'PROGRESS_ACKNOWLEDGED' }
  | { type: 'RESET' };
