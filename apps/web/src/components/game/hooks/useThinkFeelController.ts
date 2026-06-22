import { useCallback, useEffect, useMemo, useState } from 'react';

import type { GameModeId } from '@/data/contentTemplates';

import type { GamePhase } from '../domain/thinkFeelTypes';
import type { GamePhaseEvent } from '../domain/gamePhaseMachine';
import { initialGamePhase, reduceGamePhase } from '../domain/gamePhaseMachine';
import { mapGameModeToEventMode, type GameModeEventMode } from '../domain/gameModeMapping';

export interface ThinkFeelController {
  phase: GamePhase;
  dispatchPhase: (event: GamePhaseEvent) => void;

  // common navigation intents
  nav: {
    goHome: () => void;
    backToModeSelect: () => void;
    showLeaderboard: () => void;
    showSkills: () => void;
    goProfile: () => void;
    adminDetected: () => void;
    adminCancel: () => void;
    adminExit: () => void;
    startGame: () => void;
    goDifficulty: () => void;
    gameFinished: () => void;
    roundReviewDone: () => void;
    sudokuFinished: () => void;
    selectMode: (mode: GameModeId) => GameModeEventMode;
  };
}

export function useThinkFeelController(): ThinkFeelController {
  const [phase, setPhase] = useState<GamePhase>(initialGamePhase);

  const dispatchPhase = useCallback((event: GamePhaseEvent) => {
    setPhase((prev) => reduceGamePhase(prev, event));
  }, []);

  // URL-driven admin detection stays in controller layer (browser concern)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true') {
      dispatchPhase({ type: 'ADMIN_DETECTED' });
    }
  }, [dispatchPhase]);

  const nav = useMemo<ThinkFeelController['nav']>(() => {
    return {
      goHome: () => dispatchPhase({ type: 'GO_HOME' }),
      backToModeSelect: () => dispatchPhase({ type: 'BACK_TO_MODE_SELECT' }),
      showLeaderboard: () => dispatchPhase({ type: 'SHOW_LEADERBOARD' }),
      showSkills: () => dispatchPhase({ type: 'SHOW_SKILLS' }),
      goProfile: () => dispatchPhase({ type: 'GO_PROFILE' }),

      adminDetected: () => dispatchPhase({ type: 'ADMIN_DETECTED' }),
      adminCancel: () => dispatchPhase({ type: 'ADMIN_CANCEL' }),
      adminExit: () => dispatchPhase({ type: 'ADMIN_EXIT' }),

      startGame: () => dispatchPhase({ type: 'START_GAME' }),
      goDifficulty: () => dispatchPhase({ type: 'GO_DIFFICULTY' }),
      gameFinished: () => dispatchPhase({ type: 'GAME_FINISHED' }),
      roundReviewDone: () => dispatchPhase({ type: 'ROUND_REVIEW_DONE' }),
      sudokuFinished: () => dispatchPhase({ type: 'SUDOKU_FINISHED' }),

      selectMode: mapGameModeToEventMode,
    };
  }, [dispatchPhase]);

  return { phase, dispatchPhase, nav };
}
