import { useState, useEffect, useCallback } from 'react';

export interface GameState {
  gameMode: string | null;
  phase: string;
  difficulty: string | null;
  currentQuestionIndex: number;
  player1Score: number;
  player2Score: number;
  player1Answers: any[];
  player2Answers: any[];
  isSinglePlayer: boolean;
  currentPlayer: 1 | 2;
  timestamp: number;
}

const GAME_STATE_KEY = 'thinkfeel_game_state';

const defaultGameState: GameState = {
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

export const useGameState = () => {
  const [gameState, setGameState] = useState<GameState>(defaultGameState);
  const [hasResumableGame, setHasResumableGame] = useState(false);

  // Load saved game state on mount
  useEffect(() => {
    const saved = localStorage.getItem(GAME_STATE_KEY);
    if (saved) {
      try {
        const parsed: GameState = JSON.parse(saved);
        // Only consider resumable if less than 24 hours old and was mid-game
        const isRecent = Date.now() - parsed.timestamp < 24 * 60 * 60 * 1000;
        const wasMidGame = parsed.phase === 'playing' && parsed.currentQuestionIndex > 0;
        
        if (isRecent && wasMidGame) {
          setHasResumableGame(true);
          setGameState(parsed);
        }
      } catch (e) {
        console.warn('Failed to parse saved game state:', e);
      }
    }
  }, []);

  // Save game state
  const saveGameState = useCallback((state: Partial<GameState>) => {
    setGameState(prev => {
      const updated = { ...prev, ...state, timestamp: Date.now() };
      localStorage.setItem(GAME_STATE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Clear saved game state
  const clearGameState = useCallback(() => {
    localStorage.removeItem(GAME_STATE_KEY);
    setGameState(defaultGameState);
    setHasResumableGame(false);
  }, []);

  // Resume from saved state
  const resumeGame = useCallback(() => {
    setHasResumableGame(false);
    return gameState;
  }, [gameState]);

  return {
    gameState,
    saveGameState,
    clearGameState,
    resumeGame,
    hasResumableGame,
  };
};
