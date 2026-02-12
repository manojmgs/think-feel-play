import { useCallback, useEffect, useMemo, useState } from 'react';

/**
 * Canonical game state orchestrator.
 *
 * This is the first extraction step from `ThinkFeelGame.tsx`.
 * It intentionally focuses on resumable/persisted state (formerly `useGameState.ts`).
 *
 * Next iterations will move more game-specific state + actions from `ThinkFeelGame.tsx`
 * into this hook.
 */

export interface OrchestratorSnapshot {
  gameMode: string | null;
  phase: string;
  difficulty: string | null;
  currentQuestionIndex: number;
  player1Score: number;
  player2Score: number;
  player1Answers: unknown[];
  player2Answers: unknown[];
  isSinglePlayer: boolean;
  currentPlayer: 1 | 2;
  timestamp: number;
}

const GAME_STATE_KEY = 'thinkfeel_game_state';

const defaultSnapshot: OrchestratorSnapshot = {
  gameMode: null,
  phase: 'profile',
  difficulty: null,
  currentQuestionIndex: 0,
  player1Score: 0,
  player2Score: 0,
  player1Answers: [],
  player2Answers: [],
  isSinglePlayer: true,
  currentPlayer: 1,
  timestamp: 0,
};

export interface UseGameOrchestratorResult {
  snapshot: OrchestratorSnapshot;
  hasResumableGame: boolean;
  saveSnapshot: (patch: Partial<OrchestratorSnapshot>) => void;
  clearSnapshot: () => void;
  resumeGame: () => OrchestratorSnapshot;
}

export function useGameOrchestrator(): UseGameOrchestratorResult {
  const [snapshot, setSnapshot] = useState<OrchestratorSnapshot>(defaultSnapshot);
  const [hasResumableGame, setHasResumableGame] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(GAME_STATE_KEY);
    if (!saved) return;

    try {
      const parsed: OrchestratorSnapshot = JSON.parse(saved);

      const isRecent = Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000;
      const wasMidGame = parsed.phase === 'playing' && parsed.currentQuestionIndex > 0;

      if (isRecent && wasMidGame) {
        setHasResumableGame(true);
        setSnapshot(parsed);
      }
    } catch (e) {
      console.warn('Failed to parse saved game state:', e);
    }
  }, []);

  const saveSnapshot = useCallback((patch: Partial<OrchestratorSnapshot>) => {
    setSnapshot((prev) => {
      const updated = { ...prev, ...patch, timestamp: Date.now() };
      localStorage.setItem(GAME_STATE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearSnapshot = useCallback(() => {
    localStorage.removeItem(GAME_STATE_KEY);
    setSnapshot(defaultSnapshot);
    setHasResumableGame(false);
  }, []);

  const resumeGame = useCallback(() => {
    setHasResumableGame(false);
    return snapshot;
  }, [snapshot]);

  return useMemo(
    () => ({
      snapshot,
      hasResumableGame,
      saveSnapshot,
      clearSnapshot,
      resumeGame,
    }),
    [snapshot, hasResumableGame, saveSnapshot, clearSnapshot, resumeGame]
  );
}
