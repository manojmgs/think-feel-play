import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type { GameModeId } from '@/data/contentTemplates';
import type { GamePhaseShell } from '../ThinkFeelGameShell';
import { DIRECT_ROUTE_MAP } from '../domain/thinkFeelConstants';
import { THINK_FEEL_GAME_CONSTANTS } from '../thinkFeelGame.constants';

interface UseThinkFeelNavigationProps {
  handleStartByAge: () => void;
  setGamePhase: Dispatch<SetStateAction<GamePhaseShell>>;
  setCurrentGameMode: Dispatch<SetStateAction<GameModeId>>;
  setPlayer1Name: Dispatch<SetStateAction<string>>;
  setPlayer2Name: Dispatch<SetStateAction<string>>;
  setIsSinglePlayer: Dispatch<SetStateAction<boolean>>;
  setShowLanguagePicker: Dispatch<SetStateAction<boolean>>;
  setSessionPaused: Dispatch<SetStateAction<boolean>>;
}

interface UseThinkFeelNavigationResult {
  handleSessionTimeout: () => void;
  handleLimitReached: () => void;
  handleSessionWindowLimitReached: () => void;
  handleSelectGameMode: (mode: GameModeId) => void;
  handleBackToModes: () => void;
  handleQuit: () => void;
  handleGoHome: () => void;
  handleSwitchProfile: () => void;
  handleShowLeaderboard: () => void;
  handleShowSkills: () => void;
  handleOpenLanguagePicker: () => void;
  handleCloseLanguagePicker: () => void;
  handleStartGame: (playerOneName: string, playerTwoName: string | null, singlePlayer: boolean) => void;
}

/**
 * Holds simple navigation-oriented callbacks for the Think & Feel shell.
 */
export function useThinkFeelNavigation({
  handleStartByAge,
  setGamePhase,
  setCurrentGameMode,
  setPlayer1Name,
  setPlayer2Name,
  setIsSinglePlayer,
  setShowLanguagePicker,
  setSessionPaused,
}: UseThinkFeelNavigationProps): UseThinkFeelNavigationResult {
  const handleSessionTimeout = useCallback(() => {
    setGamePhase('profile');
  }, [setGamePhase]);

  const handleLimitReached = useCallback(() => {
    setGamePhase('mode-select');
  }, [setGamePhase]);

  const handleSessionWindowLimitReached = useCallback(() => {
    setSessionPaused(true);
  }, [setSessionPaused]);

  const handleSelectGameMode = useCallback((mode: GameModeId) => {
    setCurrentGameMode(mode);
    setGamePhase(DIRECT_ROUTE_MAP[mode] ?? 'welcome');
  }, [setCurrentGameMode, setGamePhase]);

  const handleBackToModes = useCallback(() => {
    setGamePhase('mode-select');
  }, [setGamePhase]);

  const handleGoHome = useCallback(() => {
    setGamePhase('mode-select');
  }, [setGamePhase]);

  const handleSwitchProfile = useCallback(() => {
    setGamePhase('profile');
  }, [setGamePhase]);

  const handleShowLeaderboard = useCallback(() => {
    setGamePhase('leaderboard');
  }, [setGamePhase]);

  const handleShowSkills = useCallback(() => {
    setGamePhase('skills');
  }, [setGamePhase]);

  const handleOpenLanguagePicker = useCallback(() => {
    setShowLanguagePicker(true);
  }, [setShowLanguagePicker]);

  const handleCloseLanguagePicker = useCallback(() => {
    setShowLanguagePicker(false);
  }, [setShowLanguagePicker]);

  const handleStartGame = useCallback((playerOneName: string, playerTwoName: string | null, singlePlayer: boolean) => {
    setPlayer1Name(playerOneName);
    setPlayer2Name(playerTwoName || THINK_FEEL_GAME_CONSTANTS.defaultSecondPlayerName);
    setIsSinglePlayer(singlePlayer);
    handleStartByAge();
  }, [handleStartByAge, setIsSinglePlayer, setPlayer1Name, setPlayer2Name]);

  return {
    handleSessionTimeout,
    handleLimitReached,
    handleSessionWindowLimitReached,
    handleSelectGameMode,
    handleBackToModes,
    handleQuit: handleBackToModes,
    handleGoHome,
    handleSwitchProfile,
    handleShowLeaderboard,
    handleShowSkills,
    handleOpenLanguagePicker,
    handleCloseLanguagePicker,
    handleStartGame,
  };
}

