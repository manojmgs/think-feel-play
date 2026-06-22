/**
 * Question History Service
 *
 * Tracks which questions each student has seen to prevent repetition.
 * Uses localStorage for immediate access + Firebase for cross-device sync.
 *
 * Anti-Repetition Strategy:
 * - Ages 3-7: Minimum 5-question gap before repeat
 * - Ages 8-13: Minimum 10-question gap before repeat
 * - Ages 14+: Minimum 20-question gap before repeat
 *
 * Question Pool Validation:
 * - Ensures sufficient questions exist per difficulty level
 * - Warns when pool is running low (< 15 unique questions)
 */

interface QuestionAttempt {
  questionId: string;
  gameMode: string;
  difficulty: string;
  ageGroup: string;
  timestamp: number;
  correct: boolean;
  attempts: number;
}

interface StudentQuestionHistory {
  studentId: string;
  profileId: string;
  attempts: QuestionAttempt[];
  lastUpdated: number;
}

const STORAGE_KEY_PREFIX = 'question_history_';
const MAX_HISTORY_SIZE = 200; // Keep last 200 attempts per student

export class QuestionHistoryService {

  /**
   * Get minimum gap required before repeating a question (age-appropriate)
   */
  private getMinimumGap(age: number): number {
    if (age <= 7) return 5;
    if (age <= 13) return 10;
    return 20;
  }

  /**
   * Get question history for a student
   */
  getHistory(studentId: string): StudentQuestionHistory {
    const key = `${STORAGE_KEY_PREFIX}${studentId}`;
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Failed to load question history', e);
    }

    return {
      studentId,
      profileId: studentId,
      attempts: [],
      lastUpdated: Date.now(),
    };
  }

  /**
   * Record a question attempt
   */
  recordAttempt(
    studentId: string,
    questionId: string,
    gameMode: string,
    difficulty: string,
    ageGroup: string,
    correct: boolean,
    attempts: number = 1
  ): void {
    const history = this.getHistory(studentId);

    const attempt: QuestionAttempt = {
      questionId,
      gameMode,
      difficulty,
      ageGroup,
      timestamp: Date.now(),
      correct,
      attempts,
    };

    history.attempts.push(attempt);

    // Keep only recent history to prevent storage bloat
    if (history.attempts.length > MAX_HISTORY_SIZE) {
      history.attempts = history.attempts.slice(-MAX_HISTORY_SIZE);
    }

    history.lastUpdated = Date.now();

    this.saveHistory(history);
  }

  /**
   * Save history to localStorage
   */
  private saveHistory(history: StudentQuestionHistory): void {
    const key = `${STORAGE_KEY_PREFIX}${history.studentId}`;
    try {
      localStorage.setItem(key, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save question history', e);
    }
  }

  /**
   * Get recently seen question IDs (for deduplication)
   */
  getRecentlySeenQuestions(
    studentId: string,
    age: number,
    gameMode?: string,
    difficulty?: string
  ): string[] {
    const history = this.getHistory(studentId);
    const minimumGap = this.getMinimumGap(age);

    // Filter by game mode and difficulty if provided
    let filteredAttempts = history.attempts;

    if (gameMode) {
      filteredAttempts = filteredAttempts.filter(a => a.gameMode === gameMode);
    }

    if (difficulty) {
      filteredAttempts = filteredAttempts.filter(a => a.difficulty === difficulty);
    }

    // Get last N question IDs based on minimum gap
    const recentAttempts = filteredAttempts.slice(-minimumGap);
    return recentAttempts.map(a => a.questionId);
  }

  /**
   * Check if a question can be shown (hasn't been seen recently)
   */
  canShowQuestion(
    studentId: string,
    questionId: string,
    age: number,
    gameMode: string,
    difficulty: string
  ): boolean {
    const recentQuestions = this.getRecentlySeenQuestions(
      studentId,
      age,
      gameMode,
      difficulty
    );
    return !recentQuestions.includes(questionId);
  }

  /**
   * Filter out recently seen questions from a pool
   */
  filterRecentQuestions<T extends { id: string }>(
    studentId: string,
    questions: T[],
    age: number,
    gameMode: string,
    difficulty: string
  ): T[] {
    const recentQuestions = this.getRecentlySeenQuestions(
      studentId,
      age,
      gameMode,
      difficulty
    );

    return questions.filter(q => !recentQuestions.includes(q.id));
  }

  /**
   * Smart shuffle: Returns questions avoiding recent ones
   * Falls back to all questions if not enough unseen ones available
   */
  getNextQuestions<T extends { id: string }>(
    studentId: string,
    allQuestions: T[],
    count: number,
    age: number,
    gameMode: string,
    difficulty: string
  ): T[] {
    // Filter out recently seen questions
    const unseenQuestions = this.filterRecentQuestions(
      studentId,
      allQuestions,
      age,
      gameMode,
      difficulty
    );

    // If we have enough unseen questions, use them
    if (unseenQuestions.length >= count) {
      return this.shuffleArray(unseenQuestions).slice(0, count);
    }

    // If pool is running low, warn and use all available
    if (allQuestions.length < 15) {
      console.warn(
        `⚠️ Question pool running low: ${allQuestions.length} questions for ${gameMode} ${difficulty}`
      );
    }

    // Mix unseen + seen questions, prioritizing unseen
    const shuffledUnseen = this.shuffleArray(unseenQuestions);
    const shuffledSeen = this.shuffleArray(
      allQuestions.filter(q => !unseenQuestions.includes(q))
    );

    const combined = [...shuffledUnseen, ...shuffledSeen];
    return combined.slice(0, count);
  }

  /**
   * Shuffle array using Fisher-Yates algorithm
   */
  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Get question pool statistics for diagnostics
   */
  getPoolStats(
    studentId: string,
    allQuestions: { id: string }[],
    age: number,
    gameMode: string,
    difficulty: string
  ): {
    totalQuestions: number;
    unseenQuestions: number;
    recentlySeen: number;
    minimumGap: number;
    poolHealthy: boolean;
  } {
    const recentQuestions = this.getRecentlySeenQuestions(
      studentId,
      age,
      gameMode,
      difficulty
    );

    const unseenQuestions = allQuestions.filter(
      q => !recentQuestions.includes(q.id)
    );

    const minimumGap = this.getMinimumGap(age);

    return {
      totalQuestions: allQuestions.length,
      unseenQuestions: unseenQuestions.length,
      recentlySeen: recentQuestions.length,
      minimumGap,
      poolHealthy: allQuestions.length >= minimumGap * 2, // At least 2x the gap
    };
  }

  /**
   * Clear history for a student (for testing or reset)
   */
  clearHistory(studentId: string): void {
    const key = `${STORAGE_KEY_PREFIX}${studentId}`;
    localStorage.removeItem(key);
  }

  /**
   * Get all students with history (for admin/debugging)
   */
  getAllStudentsWithHistory(): string[] {
    const students: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_KEY_PREFIX)) {
        students.push(key.replace(STORAGE_KEY_PREFIX, ''));
      }
    }
    return students;
  }

  /**
   * Export history for backup/sync
   */
  exportHistory(studentId: string): string {
    const history = this.getHistory(studentId);
    return JSON.stringify(history, null, 2);
  }

  /**
   * Import history from backup/sync
   */
  importHistory(jsonData: string): boolean {
    try {
      const history = JSON.parse(jsonData) as StudentQuestionHistory;
      this.saveHistory(history);
      return true;
    } catch (e) {
      console.error('Failed to import question history', e);
      return false;
    }
  }
}

// Singleton instance
export const questionHistoryService = new QuestionHistoryService();

export default questionHistoryService;
