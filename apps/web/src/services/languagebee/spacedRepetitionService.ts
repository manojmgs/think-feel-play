// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Spaced Repetition Service - LanguageBee Module
 *
 * Implements SM-2 Algorithm (Supermemo) for optimal word retention
 * Prevents 80% forgetting rate by scheduling reviews at optimal intervals
 *
 * Algorithm:
 * - Day 1: Learn word
 * - Day 3: First review (if correct)
 * - Day 7: Second review (if correct)
 * - Day 14: Third review (if correct)
 * - Day 30+: Mastery maintenance
 *
 * Expert Validation: ⭐⭐⭐⭐⭐ (Language Teacher + Psychologist)
 * Used by: Anki, Duolingo (proven effective)
 *
 * @see LANGUAGEBEE_EXPERT_ENHANCEMENT_PLAN.md
 */

export type WordStage = 'new' | 'learning' | 'review' | 'mastered';

export interface WordSchedule {
  wordId: string;
  profileId: string;
  stage: WordStage;
  interval: number; // days until next review
  easeFactor: number; // 1.3 - 2.5 (difficulty adjustment)
  nextReviewDate: Date;
  consecutiveCorrect: number;
  totalAttempts: number;
  lastAttemptDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewSession {
  wordsDue: string[];
  wordsNew: string[];
  wordsLearning: string[];
  wordsReview: string[];
  totalDueCount: number;
}

/**
 * SM-2 Algorithm Configuration
 */
const SRS_CONFIG = {
  MIN_EASE_FACTOR: 1.3,
  MAX_EASE_FACTOR: 2.5,
  DEFAULT_EASE_FACTOR: 2.5,
  EASE_FACTOR_INCREASE: 0.1,
  EASE_FACTOR_DECREASE: 0.2,
  MASTERY_THRESHOLD_CORRECT: 5,
  MASTERY_THRESHOLD_INTERVAL: 21, // days
  NEW_WORDS_PER_SESSION: 5,
  REVIEW_WORDS_PER_SESSION: 10,
};

/**
 * Calculate next review schedule based on SM-2 algorithm
 */
export function calculateNextReview(
  schedule: WordSchedule,
  correct: boolean
): WordSchedule {
  const updated = { ...schedule };
  updated.totalAttempts++;
  updated.lastAttemptDate = new Date();
  updated.updatedAt = new Date();

  if (correct) {
    updated.consecutiveCorrect++;

    // SM-2 Algorithm intervals
    if (updated.consecutiveCorrect === 1) {
      updated.interval = 1; // Review tomorrow
      updated.stage = 'learning';
    } else if (updated.consecutiveCorrect === 2) {
      updated.interval = 3; // Review in 3 days
      updated.stage = 'learning';
    } else if (updated.consecutiveCorrect === 3) {
      updated.interval = 7; // Review in 1 week
      updated.stage = 'review';
    } else {
      // Exponential growth based on ease factor
      updated.interval = Math.round(updated.interval * updated.easeFactor);
      updated.stage = 'review';
    }

    // Increase ease factor (word is getting easier)
    updated.easeFactor = Math.min(
      SRS_CONFIG.MAX_EASE_FACTOR,
      updated.easeFactor + SRS_CONFIG.EASE_FACTOR_INCREASE
    );

    // Check for mastery
    if (
      updated.consecutiveCorrect >= SRS_CONFIG.MASTERY_THRESHOLD_CORRECT &&
      updated.interval >= SRS_CONFIG.MASTERY_THRESHOLD_INTERVAL
    ) {
      updated.stage = 'mastered';
    }
  } else {
    // Reset on wrong answer
    updated.consecutiveCorrect = 0;
    updated.interval = 1; // Start over tomorrow
    updated.stage = 'learning';

    // Decrease ease factor (word is harder)
    updated.easeFactor = Math.max(
      SRS_CONFIG.MIN_EASE_FACTOR,
      updated.easeFactor - SRS_CONFIG.EASE_FACTOR_DECREASE
    );
  }

  // Calculate next review date
  updated.nextReviewDate = addDays(new Date(), updated.interval);

  return updated;
}

/**
 * Get words due for review today
 */
export function getWordsDueToday(
  schedules: WordSchedule[],
  profileId: string
): ReviewSession {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const userSchedules = schedules.filter(s => s.profileId === profileId);

  const wordsDue = userSchedules
    .filter(s => {
      const reviewDate = new Date(s.nextReviewDate);
      reviewDate.setHours(0, 0, 0, 0);
      return reviewDate <= today;
    })
    .map(s => s.wordId);

  const wordsNew = userSchedules
    .filter(s => s.stage === 'new')
    .map(s => s.wordId)
    .slice(0, SRS_CONFIG.NEW_WORDS_PER_SESSION);

  const wordsLearning = userSchedules
    .filter(s => s.stage === 'learning' && wordsDue.includes(s.wordId))
    .map(s => s.wordId);

  const wordsReview = userSchedules
    .filter(s => s.stage === 'review' && wordsDue.includes(s.wordId))
    .map(s => s.wordId);

  return {
    wordsDue,
    wordsNew,
    wordsLearning,
    wordsReview,
    totalDueCount: wordsDue.length + wordsNew.length,
  };
}

/**
 * Initialize schedule for new word
 */
export function initializeWordSchedule(
  wordId: string,
  profileId: string
): WordSchedule {
  return {
    wordId,
    profileId,
    stage: 'new',
    interval: 0,
    easeFactor: SRS_CONFIG.DEFAULT_EASE_FACTOR,
    nextReviewDate: new Date(), // Available immediately
    consecutiveCorrect: 0,
    totalAttempts: 0,
    lastAttemptDate: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

/**
 * Get learning statistics for a profile
 */
export function getLearningStats(schedules: WordSchedule[], profileId: string) {
  const userSchedules = schedules.filter(s => s.profileId === profileId);

  return {
    totalWords: userSchedules.length,
    newWords: userSchedules.filter(s => s.stage === 'new').length,
    learningWords: userSchedules.filter(s => s.stage === 'learning').length,
    reviewWords: userSchedules.filter(s => s.stage === 'review').length,
    masteredWords: userSchedules.filter(s => s.stage === 'mastered').length,
    averageEaseFactor:
      userSchedules.reduce((sum, s) => sum + s.easeFactor, 0) /
      userSchedules.length || 0,
    totalAttempts: userSchedules.reduce((sum, s) => sum + s.totalAttempts, 0),
  };
}

/**
 * Get next review date for a word
 */
export function getNextReviewInfo(schedule: WordSchedule) {
  const today = new Date();
  const reviewDate = new Date(schedule.nextReviewDate);
  const daysUntil = Math.ceil(
    (reviewDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  return {
    nextReviewDate: reviewDate,
    daysUntilReview: daysUntil,
    isDueToday: daysUntil <= 0,
    status:
      daysUntil < 0
        ? 'overdue'
        : daysUntil === 0
        ? 'due-today'
        : daysUntil <= 3
        ? 'upcoming'
        : 'future',
  };
}

/**
 * Helper: Add days to date
 */
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/**
 * LocalStorage key for Phase 1 (will move to database in Phase 2)
 */
const STORAGE_KEY = 'languagebee_word_schedules';

/**
 * Load schedules from localStorage (Phase 1)
 */
export function loadSchedulesFromStorage(profileId: string): WordSchedule[] {
  try {
    const stored = localStorage.getItem(`${STORAGE_KEY}_${profileId}`);
    if (!stored) return [];

    const schedules = JSON.parse(stored);
    // Convert date strings back to Date objects
    return schedules.map((s: any) => ({
      ...s,
      nextReviewDate: new Date(s.nextReviewDate),
      lastAttemptDate: new Date(s.lastAttemptDate),
      createdAt: new Date(s.createdAt),
      updatedAt: new Date(s.updatedAt),
    }));
  } catch (error) {
    console.error('Error loading schedules:', error);
    return [];
  }
}

/**
 * Save schedules to localStorage (Phase 1)
 */
export function saveSchedulesToStorage(
  profileId: string,
  schedules: WordSchedule[]
): void {
  try {
    localStorage.setItem(
      `${STORAGE_KEY}_${profileId}`,
      JSON.stringify(schedules)
    );
  } catch (error) {
    console.error('Error saving schedules:', error);
  }
}

/**
 * Get or create schedule for a word
 */
export function getOrCreateSchedule(
  wordId: string,
  profileId: string,
  existingSchedules: WordSchedule[]
): WordSchedule {
  const existing = existingSchedules.find(
    s => s.wordId === wordId && s.profileId === profileId
  );

  if (existing) return existing;

  return initializeWordSchedule(wordId, profileId);
}

/**
 * Update schedule after practice
 */
export function updateScheduleAfterPractice(
  wordId: string,
  profileId: string,
  correct: boolean,
  existingSchedules: WordSchedule[]
): WordSchedule[] {
  const schedule = getOrCreateSchedule(wordId, profileId, existingSchedules);
  const updatedSchedule = calculateNextReview(schedule, correct);

  // Replace or add updated schedule
  const filtered = existingSchedules.filter(
    s => !(s.wordId === wordId && s.profileId === profileId)
  );

  return [...filtered, updatedSchedule];
}
