/**
 * Clock Master canonical types.
 *
 * Locale is intentionally a string so the module can accept any runtime
 * language code and fall back safely without hardcoding a closed union.
 */

export type ClockMasterLocale = string;
export type ClockMasterUiLanguage = string;

export type ClockMasterGameMode = 'kids' | 'challenge' | 'auto';
export type ClockMasterPlayMode = 'learn' | 'practice' | 'test';
export type ClockMasterScreen =
  | 'home'
  | 'question'
  | 'progress'
  | 'settings'
  | 'test-summary'
  | 'concept-intro'
  | 'reinforce';
export type ClockMasterDifficultyBand = 'easy' | 'medium' | 'hard';
export type ClockMasterQualityRank = 0 | 1 | 2 | 3;

export type ClockMasterLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type ClockMasterInteractionType = 'MCQ' | 'DRAG_CLOCK' | 'MATCH' | 'TIMELINE' | 'INPUT';

export type ClockMasterSkillTag =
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
  | 'seconds-read-advanced'
  | 'seconds-elapsed'
  | 'timezone-convert'
  | 'dst-awareness'
  | 'seasonal-predict';

export type ClockMasterErrorSubType =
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
  | 'second_off_by_5'
  | 'second_off_by_1'
  | 'second_hand_confusion';

export type ClockMasterReflectionState = 'idle' | 'notice' | 'explain' | 'fix_attempt' | 'transfer' | 'complete';

export interface ClockMasterTimeModel {
  hours: number;
  minutes: number;
  seconds: number;
}

export interface ClockMasterLocalizedText {
  en: string;
  hi?: string;
  es?: string;
  fr?: string;
  ar?: string;
  de?: string;
  [locale: string]: string | undefined;
}

export interface ClockMasterQuestionOption {
  id: string;
  label: ClockMasterLocalizedText;
  isCorrect: boolean;
}

export interface ClockMasterQuestion {
  id: string;
  level: ClockMasterLevel;
  difficultyBand: ClockMasterDifficultyBand;
  skillTag: ClockMasterSkillTag;
  interactionType: ClockMasterInteractionType;
  localizedPrompt: ClockMasterLocalizedText;
  canonicalTime?: ClockMasterTimeModel;
  options?: ClockMasterQuestionOption[];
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
    acceptBothSpanishFormats?: boolean;
    acceptBothTimeFormats?: boolean;
  };
  support?: {
    hint: ClockMasterLocalizedText;
    highlightHand?: 'hour' | 'minute' | 'both';
    targetLabel?: string;
  };
  display?: {
    digital12: string;
    digital24: string;
  };
  cityId?: string;
}

export type ClockMasterAnswer =
  | { type: 'time'; value: ClockMasterTimeModel }
  | { type: 'choice'; optionId: string }
  | { type: 'phrase'; value: string };

export interface ClockMasterEvaluationResult {
  qualityRank: ClockMasterQualityRank;
  correct: boolean;
  hourCorrect: boolean;
  minuteCorrect: boolean;
  secondCorrect: boolean;
  formatCorrect: boolean;
  skillTag: ClockMasterSkillTag;
  errorSubType?: ClockMasterErrorSubType;
  partialCorrect: boolean;
  supportMessage: ClockMasterLocalizedText;
}

export interface ClockMasterAttempt {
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
  skillTag: ClockMasterSkillTag;
  errorSubType?: ClockMasterErrorSubType;
  responseTimeMs: number;
  confidenceFlag?: 'confident' | 'unsure' | 'skipped';
  reflectionTriggered: boolean;
  level: ClockMasterLevel;
  mode: ClockMasterPlayMode;
  difficultyBand: ClockMasterDifficultyBand;
  correct: boolean;
}

export interface ClockMasterReflectionGateContext {
  state: ClockMasterReflectionState;
  retryCount: number;
  currentErrorSubType?: ClockMasterErrorSubType;
  currentSkillTag?: ClockMasterSkillTag;
  guidedSolutionShown: boolean;
  transferQuestionId?: string;
}

export type ClockMasterReflectionEvent =
  | { type: 'INCORRECT_ANSWER'; errorSubType?: ClockMasterErrorSubType; skillTag: ClockMasterSkillTag }
  | { type: 'OBSERVATION_SELECTED' }
  | { type: 'EXPLANATION_ACKNOWLEDGED' }
  | { type: 'RETRY_CORRECT' }
  | { type: 'RETRY_INCORRECT' }
  | { type: 'TRANSFER_READY'; questionId: string }
  | { type: 'TRANSFER_COMPLETE' }
  | { type: 'RESET' };

export interface ClockMasterSkillMasteryRecord {
  accuracy: number;
  lastNAttempts: boolean[];
  consecutiveCorrect: number;
  lastPracticed: number;
  mastered: boolean;
}

export type ClockMasterMastery = Partial<Record<ClockMasterSkillTag, ClockMasterSkillMasteryRecord>>;

export interface ClockMasterPersistedState {
  version: number;
  profile: {
    nickname?: string;
    mode: ClockMasterGameMode;
    uiLang: ClockMasterUiLanguage;
    currentLevel: ClockMasterLevel;
  };
  mastery: ClockMasterMastery;
  attempts: ClockMasterAttempt[];
  settings: {
    highContrast: boolean;
    reducedMotion: boolean;
    audioEnabled: boolean;
  };
}

export interface ClockMasterSessionState {
  screen: ClockMasterScreen;
  playMode: ClockMasterPlayMode;
  level: ClockMasterLevel;
  questionIndex: number;
  currentQuestion: ClockMasterQuestion | null;
  pendingTransferQuestion: ClockMasterQuestion | null;
  reflection: ClockMasterReflectionGateContext;
  lastEvaluation: ClockMasterEvaluationResult | null;
  score: number;
  sessionStartedAt: number;
  testAttempts?: ClockMasterAttempt[];
}

export interface ClockMasterConceptCard {
  id: string;
  level: ClockMasterLevel;
  skillTag: ClockMasterSkillTag;
  title: ClockMasterLocalizedText;
  summary: ClockMasterLocalizedText;
  analogy: ClockMasterLocalizedText;
  discoverPoints: ClockMasterLocalizedText[];
  demoHint: ClockMasterLocalizedText;
  highlightHand?: 'hour' | 'minute' | 'second' | 'all';
}

export type ClockMasterLearningCyclePhase = 'concept' | 'evaluate' | 'reflect' | 'reinforce' | 'progress';

export interface ClockMasterLearningCycleContext {
  phase: ClockMasterLearningCyclePhase;
  conceptId: string;
  skillTag: ClockMasterSkillTag;
  reinforceCorrect: number;
  reinforceTarget: number;
  conceptSeen: boolean;
  evaluateStreak: number;
  masteryStreak: number;
}

export type ClockMasterLearningCycleEvent =
  | { type: 'CONCEPT_SEEN' }
  | { type: 'EVALUATE_CORRECT' }
  | { type: 'EVALUATE_INCORRECT'; errorSubType?: ClockMasterErrorSubType }
  | { type: 'REFLECTION_COMPLETE' }
  | { type: 'REINFORCE_CORRECT' }
  | { type: 'REINFORCE_INCORRECT' }
  | { type: 'PROGRESS_ACKNOWLEDGED' }
  | { type: 'RESET' };

export type HoraUiLanguage = ClockMasterUiLanguage;
export type HoraGameMode = ClockMasterGameMode;
export type HoraPlayMode = ClockMasterPlayMode;
export type HoraScreen = ClockMasterScreen;
export type DifficultyBand = ClockMasterDifficultyBand;
export type HoraLevel = ClockMasterLevel;
export type InteractionType = ClockMasterInteractionType;
export type SkillTag = ClockMasterSkillTag;
export type ErrorSubType = ClockMasterErrorSubType;
export type ReflectionState = ClockMasterReflectionState;
export type TimeModel = ClockMasterTimeModel;
export type LocalizedText = ClockMasterLocalizedText;
export type HoraQuestionOption = ClockMasterQuestionOption;
export type HoraQuestion = ClockMasterQuestion;
export type HoraAnswer = ClockMasterAnswer;
export type EvaluationResult = ClockMasterEvaluationResult;
export type Attempt = ClockMasterAttempt;
export type ReflectionGateContext = ClockMasterReflectionGateContext;
export type ReflectionEvent = ClockMasterReflectionEvent;
export type SkillMasteryRecord = ClockMasterSkillMasteryRecord;
export type HoraMastery = ClockMasterMastery;
export type HoraPersistedState = ClockMasterPersistedState;
export type HoraSessionState = ClockMasterSessionState;
export type ConceptCard = ClockMasterConceptCard;
export type LearningCyclePhase = ClockMasterLearningCyclePhase;
export type LearningCycleContext = ClockMasterLearningCycleContext;
export type LearningCycleEvent = ClockMasterLearningCycleEvent;
