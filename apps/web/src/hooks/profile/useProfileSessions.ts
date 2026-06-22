/**
 * useProfileSessions — Session save + skill analysis helpers.
 *
 * @module profile/useProfileSessions
 */

import { useCallback, useState } from 'react';
import { playerRepository } from '@/services/storage/playerRepository';
import type { GameSession, SkillAnalysis } from './types';
import { toGameSession } from './utils';

export function useProfileSessions() {
  const [sessions, setSessions] = useState<GameSession[]>(() => {
    return playerRepository.getSessions().map(toGameSession);
  });

  /** Save a completed game session to local storage */
  const saveGameSession = useCallback((session: {
    playerId: string;
    playerName: string;
    difficulty: 'easy' | 'medium' | 'hard';
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    skills?: Record<string, number>;
    skillTotals?: Record<string, number>;
    date?: string;
  }) => {
    const gs = toGameSession({
      id: `session_${Date.now()}`,
      playerId: session.playerId,
      playerName: session.playerName,
      date: session.date || new Date().toISOString(),
      difficulty: session.difficulty,
      score: session.score,
      correctAnswers: session.correctAnswers,
      totalQuestions: session.totalQuestions,
      skills: session.skills || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
      skillTotals: session.skillTotals || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
    });

    const existing = playerRepository.getSessions() || [];
    playerRepository.saveSessions([...existing, gs]);
    setSessions((prev) => [...prev, gs]);
    return gs;
  }, []);

  /** Compute skill analysis for a profile */
  const getSkillAnalysis = useCallback((playerId: string): SkillAnalysis | null => {
    const playerSessions = sessions.filter(s => String(s.playerId) === String(playerId));
    if (playerSessions.length === 0) return null;

    const skillTotals: Record<string, { correct: number; total: number }> = {};
    let totalScore = 0;

    for (const s of playerSessions) {
      totalScore += s.score || 0;
      const keys = Object.keys(s.skills || {});
      for (const k of keys) {
        if (!skillTotals[k]) skillTotals[k] = { correct: 0, total: 0 };
        skillTotals[k].correct += (s.skills as Record<string, number>)[k] || 0;
        skillTotals[k].total += (s.skillTotals as Record<string, number>)[k] || 0;
      }
    }

    const analysis = Object.entries(skillTotals).map(([skill, data]) => ({
      skill,
      percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
      correct: data.correct,
      total: data.total,
    }));

    return {
      analysis,
      strengths: analysis.filter(a => a.percentage >= 70),
      weaknesses: analysis.filter(a => a.percentage < 50),
      totalGames: playerSessions.length,
      totalScore,
      avgScore: Math.round(totalScore / playerSessions.length),
    };
  }, [sessions]);

  /** Leaderboard sorted by score desc (optionally filtered by difficulty) */
  const getLeaderboard = useCallback((difficulty?: 'all' | 'easy' | 'medium' | 'hard'): GameSession[] => {
    let filtered = sessions.slice();
    if (difficulty && difficulty !== 'all') {
      filtered = filtered.filter(s => s.difficulty === difficulty);
    }
    filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
    return filtered;
  }, [sessions]);

  return { sessions, setSessions, saveGameSession, getSkillAnalysis, getLeaderboard };
}

