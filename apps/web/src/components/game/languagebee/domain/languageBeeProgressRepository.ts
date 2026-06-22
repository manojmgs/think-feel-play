// @languagebee-mode
// Enforces: LANGUAGE_AGE_RULES.md, PEDAGOGY_REFERENCE.md

import type { LanguageGameResults, LanguageGameType } from '@pequemente/shared/types/languagebee';

/**
 * Phase 1 local-first progress tracking for LanguageBee.
 *
 * Tracks:
 * - Words mastered (correct across sessions)
 * - Total sessions played
 * - Day streak (consecutive days played)
 * - Session history for parent dashboard
 */

const PROGRESS_STORAGE_KEY = 'languagebee_progress_v1:';
const SESSIONS_STORAGE_KEY = 'languagebee_sessions_v1:';

export interface LanguageBeeProgressState {
  version: 1;
  profileId: string;
  wordsMastered: number;
  totalSessions: number;
  streakDays: number;
  lastPlayedDate: string | null; // ISO date (YYYY-MM-DD)
  masteredWordIds: string[];
  updatedAtIso: string;
}

export interface StoredSession {
  sessionId: string;
  profileId: string;
  gameType: LanguageGameType;
  totalQuestions: number;
  correctAnswers: number;
  accuracyPercent: number;
  wordsLearned: string[];
  totalTimeSpent: number;
  completedAt: string; // ISO string
}

// Local port to keep this module domain-pure
export interface ProgressStoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

function isYesterday(dateStr: string): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateStr === yesterday.toISOString().split('T')[0];
}

export function defaultProgressState(profileId: string): LanguageBeeProgressState {
  return {
    version: 1,
    profileId,
    wordsMastered: 0,
    totalSessions: 0,
    streakDays: 0,
    lastPlayedDate: null,
    masteredWordIds: [],
    updatedAtIso: new Date().toISOString(),
  };
}

export function loadProgressState(
  storage: ProgressStoragePort,
  profileId: string
): LanguageBeeProgressState {
  const raw = storage.getItem(`${PROGRESS_STORAGE_KEY}${profileId}`);
  if (!raw) return defaultProgressState(profileId);

  try {
    const parsed = JSON.parse(raw) as Partial<LanguageBeeProgressState>;
    if (!parsed || parsed.version !== 1 || parsed.profileId !== profileId) {
      return defaultProgressState(profileId);
    }

    // Check and update streak
    let streakDays = parsed.streakDays ?? 0;
    const lastPlayed = parsed.lastPlayedDate;
    const today = getToday();

    if (lastPlayed) {
      if (lastPlayed === today) {
        // Already played today, keep streak
      } else if (isYesterday(lastPlayed)) {
        // Played yesterday, streak continues (will increment on next play)
      } else {
        // Streak broken
        streakDays = 0;
      }
    }

    return {
      ...defaultProgressState(profileId),
      ...parsed,
      streakDays,
      updatedAtIso: new Date().toISOString(),
    } as LanguageBeeProgressState;
  } catch {
    return defaultProgressState(profileId);
  }
}

export function persistProgressState(
  storage: ProgressStoragePort,
  state: LanguageBeeProgressState
): void {
  storage.setItem(
    `${PROGRESS_STORAGE_KEY}${state.profileId}`,
    JSON.stringify({ ...state, updatedAtIso: new Date().toISOString() })
  );
}

export function loadSessions(
  storage: ProgressStoragePort,
  profileId: string
): StoredSession[] {
  const raw = storage.getItem(`${SESSIONS_STORAGE_KEY}${profileId}`);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function persistSessions(
  storage: ProgressStoragePort,
  profileId: string,
  sessions: StoredSession[]
): void {
  // Keep only last 50 sessions to avoid storage bloat
  const trimmed = sessions.slice(-50);
  storage.setItem(`${SESSIONS_STORAGE_KEY}${profileId}`, JSON.stringify(trimmed));
}

/**
 * Record a game session and update progress stats.
 * Returns the updated progress state.
 */
export function recordGameSession(
  storage: ProgressStoragePort,
  profileId: string,
  results: LanguageGameResults
): LanguageBeeProgressState {
  // Load current state
  const progress = loadProgressState(storage, profileId);
  const sessions = loadSessions(storage, profileId);

  const today = getToday();

  // Update streak
  let newStreak = progress.streakDays;
  if (progress.lastPlayedDate !== today) {
    if (progress.lastPlayedDate === null || isYesterday(progress.lastPlayedDate)) {
      // First play or consecutive day
      newStreak = progress.streakDays + 1;
    } else {
      // Streak broken, start fresh
      newStreak = 1;
    }
  }

  // Update mastered words (words answered correctly)
  const newMasteredIds = new Set(progress.masteredWordIds);
  for (const wordId of results.wordsLearned) {
    newMasteredIds.add(wordId);
  }

  // Create session record
  const sessionRecord: StoredSession = {
    sessionId: results.sessionId,
    profileId,
    gameType: results.gameType,
    totalQuestions: results.totalQuestions,
    correctAnswers: results.correctAnswers,
    accuracyPercent: results.accuracyPercent,
    wordsLearned: results.wordsLearned,
    totalTimeSpent: results.totalTimeSpent,
    completedAt: results.completedAt instanceof Date
      ? results.completedAt.toISOString()
      : String(results.completedAt),
  };

  // Update state
  const newProgress: LanguageBeeProgressState = {
    ...progress,
    totalSessions: progress.totalSessions + 1,
    streakDays: newStreak,
    lastPlayedDate: today,
    wordsMastered: newMasteredIds.size,
    masteredWordIds: Array.from(newMasteredIds),
    updatedAtIso: new Date().toISOString(),
  };

  // Persist
  persistProgressState(storage, newProgress);
  persistSessions(storage, profileId, [...sessions, sessionRecord]);

  return newProgress;
}

/**
 * Get the best accuracy for a specific game type in the current band.
 * Used for unlock progress display.
 */
export function getBestAccuracyForGame(
  storage: ProgressStoragePort,
  profileId: string,
  gameType: LanguageGameType
): number {
  const sessions = loadSessions(storage, profileId);
  const gameSessions = sessions.filter(s => s.gameType === gameType);

  if (gameSessions.length === 0) return 0;

  return Math.max(...gameSessions.map(s => s.accuracyPercent));
}

/**
 * Get best accuracy for all game types.
 * Returns a map of gameType -> bestAccuracy
 */
export function getBestAccuracyByGameType(
  storage: ProgressStoragePort,
  profileId: string
): Partial<Record<LanguageGameType, number>> {
  const sessions = loadSessions(storage, profileId);
  const result: Partial<Record<LanguageGameType, number>> = {};

  for (const session of sessions) {
    const current = result[session.gameType] ?? 0;
    if (session.accuracyPercent > current) {
      result[session.gameType] = session.accuracyPercent;
    }
  }

  return result;
}

/**
 * Get sessions in parent dashboard format for display.
 */
export interface ParentDashboardSession {
  id: string;
  date: string;
  gameType: string;
  score: number;
  duration: number;
  skillsPracticed: string[];
}

/**
 * Convert LanguageBee sessions to parent dashboard format
 */
export function getSessionsForParentDashboard(
  storage: ProgressStoragePort,
  profileId: string
): ParentDashboardSession[] {
  const sessions = loadSessions(storage, profileId);

  // Map game types to human-readable names
  const gameTypeNames: Record<string, string> = {
    'flashcard': 'Word Match',
    'meaning-to-word': 'Word Recall',
    'sentence-to-word': 'Fill the Blank',
    'pronunciation': 'Speak & Learn',
    'emotion-matching': 'Feeling Words',
    'mixed-practice': 'Word Challenge',
  };

  return sessions.map(session => ({
    id: session.sessionId,
    date: session.completedAt,
    gameType: `languagebee-${session.gameType}`,
    score: session.accuracyPercent,
    duration: session.totalTimeSpent,
    skillsPracticed: [gameTypeNames[session.gameType] || session.gameType],
  }));
}

