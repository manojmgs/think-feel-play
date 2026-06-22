/**
 * useGameSessionSaver — Saves game sessions to both legacy and unified storage.
 *
 * SRP: ONLY handles session persistence. No scoring or state updates.
 * Eliminates 3× duplicated save logic from ThinkFeelGame.tsx.
 *
 * DIP: Depends on abstract save functions, not direct storage access.
 */
import { useCallback } from 'react';
import {
  UnifiedSessionService,
  createThinkFeelSession,
  createSudokuSession,
  getCurrentProfileId,
} from '@/services/game/UnifiedSessionService';
import type { EQSessionDetail } from '@/services/game/UnifiedSessionService';
import type { DifficultyLevel } from '@/data/contentTemplates';
/** Skills map shape used across Think-Feel games. */
export interface SkillMap {
  readonly emotion: number;
  readonly logic: number;
  readonly empathy: number;
  readonly 'problem-solving': number;
}
export interface LegacySessionInput {
  readonly playerId: string;
  readonly playerName: string;
  readonly difficulty: 'easy' | 'medium' | 'hard';
  readonly score: number;
  readonly correctAnswers: number;
  readonly totalQuestions: number;
  readonly skills: Record<string, number>;
  readonly skillTotals?: Record<string, number>;
}
export interface GameSessionSaverReturn {
  /** Save a Think-Feel game session to both legacy and unified storage. */
  saveThinkFeelSession: (input: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    difficulty: DifficultyLevel;
    skills: Record<string, number>;
    skillTotals?: Record<string, number>;
    /** Rich EQ answer records for parent reporting. Pass when playing dimensioned EQ mode. */
    eqDetail?: EQSessionDetail;
  }) => void;
  /** Save a Sudoku session to unified storage. */
  saveSudokuSession: (input: {
    score: number;
    correctCells: number;
    totalCells: number;
    timeSeconds: number;
    difficulty: DifficultyLevel;
  }) => void;
}
/**
 * @param profileId - Current profile ID (raw, will be resolved internally)
 * @param playerName - Display name for the player
 * @param saveLegacySession - Legacy session save function from usePlayerProfile
 */
export function useGameSessionSaver(
  profileId: string | undefined,
  playerName: string,
  saveLegacySession: (input: LegacySessionInput) => void,
): GameSessionSaverReturn {
  const saveThinkFeelSession = useCallback((input: {
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    difficulty: DifficultyLevel;
    skills: Record<string, number>;
    skillTotals?: Record<string, number>;
    eqDetail?: EQSessionDetail;
  }) => {
    if (!profileId) return;
    // Legacy storage
    saveLegacySession({
      playerId: profileId,
      playerName,
      difficulty: input.difficulty as 'easy' | 'medium' | 'hard',
      score: input.score,
      correctAnswers: input.correctAnswers,
      totalQuestions: input.totalQuestions,
      skills: input.skills,
      skillTotals: input.skillTotals,
    });
    // Unified storage (parent dashboard)
    try {
      const unifiedId = getCurrentProfileId(String(profileId));
      const session = createThinkFeelSession(unifiedId, {
        score: input.score,
        correctAnswers: input.correctAnswers,
        totalQuestions: input.totalQuestions,
        difficulty: input.difficulty as 'easy' | 'medium' | 'hard',
        skills: input.skills,
        eqDetail: input.eqDetail,
      });
      UnifiedSessionService.saveSession(session);
    } catch {
      // Silent fail - unified storage is non-critical
    }
  }, [profileId, playerName, saveLegacySession]);
  const saveSudokuSession = useCallback((input: {
    score: number;
    correctCells: number;
    totalCells: number;
    timeSeconds: number;
    difficulty: DifficultyLevel;
  }) => {
    if (!profileId) return;
    try {
      const unifiedId = getCurrentProfileId(String(profileId));
      const session = createSudokuSession(unifiedId, {
        score: input.score,
        correctCells: input.correctCells,
        totalCells: input.totalCells,
        timeSeconds: input.timeSeconds,
        difficulty: input.difficulty as 'easy' | 'medium' | 'hard',
      });
      UnifiedSessionService.saveSession(session);
    } catch {
      // Silent fail - unified storage is non-critical
    }
  }, [profileId]);
  return { saveThinkFeelSession, saveSudokuSession };
}