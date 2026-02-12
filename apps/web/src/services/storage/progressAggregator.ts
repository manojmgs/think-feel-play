/**
 * Progress Aggregator - Converts localStorage data to lightweight cloud format
 *
 * Strategy: Keep Firebase Light
 * - Aggregate full session history into summary scores
 * - Calculate totals and achievements locally
 * - Only meaningful data goes to the cloud
 */

import { GameSessionRecord } from '@/hooks/useLearningHistory';
import { GameSession, PlayerProfile } from '@/hooks/usePlayerProfile';
import { CloudProgress, CloudPlayerProfile } from './cloudSyncService';

// Achievement definitions
const ACHIEVEMENTS = {
  first_game: { check: (p: CloudProgress) => p.gamesCompleted >= 1 },
  five_games: { check: (p: CloudProgress) => p.gamesCompleted >= 5 },
  ten_games: { check: (p: CloudProgress) => p.gamesCompleted >= 10 },
  twenty_five_games: { check: (p: CloudProgress) => p.gamesCompleted >= 25 },
  fifty_games: { check: (p: CloudProgress) => p.gamesCompleted >= 50 },

  // Score-based achievements
  perfect_easy: { check: (p: CloudProgress) => Object.values(p.scores).some(game => game.easy === 100) },
  perfect_medium: { check: (p: CloudProgress) => Object.values(p.scores).some(game => game.medium === 100) },
  perfect_hard: { check: (p: CloudProgress) => Object.values(p.scores).some(game => game.hard === 100) },

  // Unlock achievements
  unlocked_medium: { check: (p: CloudProgress) => p.unlockedLevels.includes('medium') },
  unlocked_hard: { check: (p: CloudProgress) => p.unlockedLevels.includes('hard') },
  unlocked_expert: { check: (p: CloudProgress) => p.unlockedLevels.includes('expert') },

  // Time-based
  one_hour: { check: (p: CloudProgress) => p.totalPlayTimeMinutes >= 60 },
  five_hours: { check: (p: CloudProgress) => p.totalPlayTimeMinutes >= 300 },
};

export const progressAggregator = {
  /**
   * Aggregate GameSessionRecords into CloudProgress.scores
   * Returns the BEST score per game per difficulty
   */
  aggregateScores(sessions: GameSessionRecord[]): Record<string, Record<string, number>> {
    const scores: Record<string, Record<string, number>> = {};

    for (const session of sessions) {
      const gameId = session.gameMode;
      const difficulty = session.difficulty;
      const score = Math.round((session.correctAnswers / session.totalQuestions) * 100);

      if (!scores[gameId]) {
        scores[gameId] = {};
      }

      // Keep the highest score
      const existingScore = scores[gameId][difficulty] || 0;
      scores[gameId][difficulty] = Math.max(score, existingScore);
    }

    return scores;
  },

  /**
   * Aggregate scores from GameSession objects (usePlayerProfile format)
   */
  aggregateFromGameSessions(sessions: GameSession[]): Record<string, Record<string, number>> {
    const scores: Record<string, Record<string, number>> = {};

    for (const session of sessions) {
      const gameId = 'thinkFeel'; // GameSession is primarily for ThinkFeel
      const difficulty = session.difficulty;
      const score = Math.round((session.correctAnswers / session.totalQuestions) * 100);

      if (!scores[gameId]) {
        scores[gameId] = {};
      }

      const existingScore = scores[gameId][difficulty] || 0;
      scores[gameId][difficulty] = Math.max(score, existingScore);
    }

    return scores;
  },

  /**
   * Calculate total play time from sessions (in minutes)
   */
  aggregatePlayTime(sessions: GameSessionRecord[]): number {
    const totalSeconds = sessions.reduce((acc, session) => acc + (session.duration || 0), 0);
    return Math.round(totalSeconds / 60);
  },

  /**
   * Count total completed games
   */
  countGamesCompleted(sessions: GameSessionRecord[]): number {
    return sessions.length;
  },

  /**
   * Derive achievements from progress data
   */
  calculateAchievements(progress: CloudProgress): string[] {
    const earned: string[] = [];

    for (const [achievementId, definition] of Object.entries(ACHIEVEMENTS)) {
      if (definition.check(progress)) {
        earned.push(achievementId);
      }
    }

    return earned;
  },

  /**
   * Determine unlocked levels based on scores
   * - Easy: Always unlocked
   * - Medium: Unlocked if any Easy score >= 70
   * - Hard: Unlocked if any Medium score >= 70
   * - Expert: Unlocked if any Hard score >= 70
   */
  determineUnlockedLevels(scores: Record<string, Record<string, number>>): string[] {
    const unlocked: Set<string> = new Set(['easy']);

    let hasEasy70 = false;
    let hasMedium70 = false;
    let hasHard70 = false;

    for (const game of Object.values(scores)) {
      if (game.easy && game.easy >= 70) hasEasy70 = true;
      if (game.medium && game.medium >= 70) hasMedium70 = true;
      if (game.hard && game.hard >= 70) hasHard70 = true;
    }

    if (hasEasy70) unlocked.add('medium');
    if (hasMedium70) unlocked.add('hard');
    if (hasHard70) unlocked.add('expert');

    return Array.from(unlocked);
  },

  /**
   * Create full CloudProgress from localStorage data
   */
  createCloudProgressFromLocal(
    historyRecords: GameSessionRecord[],
    gameSessions: GameSession[]
  ): CloudProgress {
    // Aggregate scores from both sources
    const historyScores = this.aggregateScores(historyRecords);
    const sessionScores = this.aggregateFromGameSessions(gameSessions);

    // Merge scores (max wins)
    const mergedScores: Record<string, Record<string, number>> = { ...historyScores };
    for (const [gameId, difficulties] of Object.entries(sessionScores)) {
      if (!mergedScores[gameId]) {
        mergedScores[gameId] = {};
      }
      for (const [difficulty, score] of Object.entries(difficulties)) {
        const existing = mergedScores[gameId][difficulty] || 0;
        mergedScores[gameId][difficulty] = Math.max(score, existing);
      }
    }

    // Calculate totals
    const totalPlayTime = this.aggregatePlayTime(historyRecords);
    const gamesCompleted = this.countGamesCompleted(historyRecords) + gameSessions.length;
    const unlockedLevels = this.determineUnlockedLevels(mergedScores);

    // Build progress object
    const progress: CloudProgress = {
      scores: mergedScores,
      unlockedLevels,
      totalPlayTimeMinutes: totalPlayTime,
      gamesCompleted,
      achievements: [],
      lastSyncedAt: null,
      syncVersion: 1,
    };

    // Calculate achievements based on progress
    progress.achievements = this.calculateAchievements(progress);

    return progress;
  },

  /**
   * Convert PlayerProfile to CloudPlayerProfile
   */
  toCloudProfile(profile: PlayerProfile | null): CloudPlayerProfile | null {
    if (!profile) return null;

    return {
      name: profile.name,
      avatar: profile.avatar,
    };
  },

  /**
   * Apply cloud profile to local format
   */
  fromCloudProfile(cloudProfile: CloudPlayerProfile, existingProfile: PlayerProfile | null): Partial<PlayerProfile> {
    return {
      name: cloudProfile.name,
      avatar: cloudProfile.avatar,
    };
  },
};

