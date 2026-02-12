import { useState, useEffect, useCallback } from 'react';
import { historyRepository } from '@/services/storage/historyRepository';

export interface QuestionAttempt {
  questionId: string;
  questionText: string;
  skill: string;
  difficulty: string;
  correct: boolean;
  selectedAnswer: string;
  correctAnswer: string;
  timestamp: number;
}

export interface GameSessionRecord {
  id: string;
  date: string;
  gameMode: string;
  difficulty: string;
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  attempts: QuestionAttempt[];
  duration: number; // in seconds
}

export interface StruggleArea {
  skill: string;
  questionId: string;
  questionText: string;
  incorrectCount: number;
  lastAttempt: number;
}

const MAX_SESSIONS = 5;

export const useLearningHistory = () => {
  const [sessions, setSessions] = useState<GameSessionRecord[]>([]);
  const [struggleAreas, setStruggleAreas] = useState<StruggleArea[]>([]);

  // Load history on mount
  useEffect(() => {
    const parsed = historyRepository.getHistory();
    setSessions(parsed.slice(0, MAX_SESSIONS));
    analyzeStruggles(parsed);
  }, []);

  // Analyze struggle areas from all sessions
  const analyzeStruggles = (allSessions: GameSessionRecord[]) => {
    const questionStats: Record<string, { 
      questionId: string;
      questionText: string;
      skill: string;
      incorrect: number;
      correct: number;
      lastAttempt: number;
    }> = {};

    allSessions.forEach(session => {
      session.attempts.forEach(attempt => {
        if (!questionStats[attempt.questionId]) {
          questionStats[attempt.questionId] = {
            questionId: attempt.questionId,
            questionText: attempt.questionText,
            skill: attempt.skill,
            incorrect: 0,
            correct: 0,
            lastAttempt: attempt.timestamp,
          };
        }
        
        if (attempt.correct) {
          questionStats[attempt.questionId].correct++;
        } else {
          questionStats[attempt.questionId].incorrect++;
        }
        questionStats[attempt.questionId].lastAttempt = Math.max(
          questionStats[attempt.questionId].lastAttempt,
          attempt.timestamp
        );
      });
    });

    // Find questions with more incorrect than correct answers
    const struggles: StruggleArea[] = Object.values(questionStats)
      .filter(stat => stat.incorrect > stat.correct)
      .sort((a, b) => b.incorrect - a.incorrect)
      .slice(0, 5)
      .map(stat => ({
        skill: stat.skill,
        questionId: stat.questionId,
        questionText: stat.questionText,
        incorrectCount: stat.incorrect,
        lastAttempt: stat.lastAttempt,
      }));

    setStruggleAreas(struggles);
  };

  // Save a new game session
  const saveSession = useCallback((session: Omit<GameSessionRecord, 'id' | 'date'>) => {
    const newSession: GameSessionRecord = {
      ...session,
      id: `session_${Date.now()}`,
      date: new Date().toISOString(),
    };

    const currentHistory = historyRepository.getHistory();
    const updatedHistory = [newSession, ...currentHistory];

    // Keep only last 50 sessions to prevent storage bloat
    const trimmedHistory = updatedHistory.slice(0, 50);

    historyRepository.saveHistory(trimmedHistory);
    setSessions(trimmedHistory.slice(0, MAX_SESSIONS));
    analyzeStruggles(trimmedHistory);
  }, []);

  // Compute skill summary (aggregated over sessions)
  const getSkillSummary = () => {
    const skillMap: Record<string, { correct: number; total: number }> = {};
    sessions.forEach(s => {
      s.attempts.forEach(a => {
        if (!skillMap[a.skill]) skillMap[a.skill] = { correct: 0, total: 0 };
        if (a.correct) skillMap[a.skill].correct++;
        skillMap[a.skill].total++;
      });
    });

    return Object.keys(skillMap).map(skill => ({
      skill,
      correct: skillMap[skill].correct,
      total: skillMap[skill].total,
      percentage: Math.round((skillMap[skill].correct / Math.max(1, skillMap[skill].total)) * 100),
    }));
  };

  // Simple trend calculation: compare average of last 3 sessions vs previous 3
  const getImprovementTrend = () => {
    if (sessions.length === 0) return null;
    const scores = sessions.map(s => Math.round((s.correctAnswers / Math.max(1, s.totalQuestions)) * 100));
    const recent = scores.slice(0, 3);
    const older = scores.slice(3, 6);
    const recentAvg = recent.length ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length) : 0;
    const olderAvg = older.length ? Math.round(older.reduce((a, b) => a + b, 0) / older.length) : 0;
    return {
      improving: recentAvg >= olderAvg,
      recentAvg,
      olderAvg,
    };
  };

  return {
    sessions,
    struggleAreas,
    saveSession,
    getSkillSummary,
    getImprovementTrend,
  };
};
