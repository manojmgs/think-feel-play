import { useState, useEffect, useCallback } from 'react';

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

const HISTORY_KEY = 'thinkfeel_learning_history';
const MAX_SESSIONS = 5;

export const useLearningHistory = () => {
  const [sessions, setSessions] = useState<GameSessionRecord[]>([]);
  const [struggleAreas, setStruggleAreas] = useState<StruggleArea[]>([]);

  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      try {
        const parsed: GameSessionRecord[] = JSON.parse(saved);
        setSessions(parsed.slice(0, MAX_SESSIONS));
        analyzeStruggles(parsed);
      } catch (e) {
        console.warn('Failed to parse learning history:', e);
      }
    }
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

    setSessions(prev => {
      const updated = [newSession, ...prev].slice(0, MAX_SESSIONS);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      analyzeStruggles(updated);
      return updated;
    });

    return newSession;
  }, []);

  // Get skill summary across all sessions
  const getSkillSummary = useCallback(() => {
    const skills: Record<string, { correct: number; total: number }> = {};

    sessions.forEach(session => {
      session.attempts.forEach(attempt => {
        if (!skills[attempt.skill]) {
          skills[attempt.skill] = { correct: 0, total: 0 };
        }
        skills[attempt.skill].total++;
        if (attempt.correct) {
          skills[attempt.skill].correct++;
        }
      });
    });

    return Object.entries(skills).map(([skill, data]) => ({
      skill,
      correct: data.correct,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }));
  }, [sessions]);

  // Get improvement trend
  const getImprovementTrend = useCallback(() => {
    if (sessions.length < 2) return null;

    const recentScore = sessions.slice(0, 2).reduce((sum, s) => sum + (s.score / s.totalQuestions), 0) / 2;
    const olderScore = sessions.slice(2).reduce((sum, s) => sum + (s.score / s.totalQuestions), 0) / Math.max(1, sessions.slice(2).length);

    return {
      improving: recentScore >= olderScore,
      recentAvg: Math.round(recentScore * 100),
      olderAvg: Math.round(olderScore * 100),
    };
  }, [sessions]);

  return {
    sessions,
    struggleAreas,
    saveSession,
    getSkillSummary,
    getImprovementTrend,
  };
};
