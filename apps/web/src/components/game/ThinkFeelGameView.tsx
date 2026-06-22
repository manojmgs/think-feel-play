import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/useAuth';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useGameSetup, type PlayerStatsLike, type SkillTotalsLike } from './hooks/useGameSetup';
import { usePlaytimeTracker } from './hooks/usePlaytimeTracker';
import { useSessionSyncLifecycle } from './hooks/useSessionSyncLifecycle';
import { useGameSessionSaver } from './hooks/useGameSessionSaver';
import { useSessionEngineSync, type UseSessionEngineSyncReturn } from '@/hooks/useSessionEngineSync';
import { useFreeSessionTimeout } from '@/hooks/useFreeSessionTimeout';
import { useSessionWindow } from '@/hooks/useSessionWindow';
import ThinkFeelGameShell from './ThinkFeelGameShell';
import { LanguageSwitcherFloat } from './LanguageSwitcherFloat';
import Leaderboard from './Leaderboard';
import SkillAnalysis from './SkillAnalysis';
import LanguageSelector from './LanguageSelector';
import ComingSoonCard from './ComingSoonCard';
import type { PlayerStats, SkillTotals } from './domain/thinkFeelTypes';
import {
  ACTIVE_PLAYING_PHASES,
  PREMIUM_ROLES,
  PREMIUM_SUB_STATUS,
} from './domain/thinkFeelConstants';
import { useThinkFeelGameState } from './hooks/useThinkFeelGameState';
import { useThinkFeelProfileFlow } from './hooks/useThinkFeelProfileFlow';
import { useThinkFeelQuestionHandlers } from './hooks/useThinkFeelQuestionHandlers';
import { useThinkFeelModeHandlers } from './hooks/useThinkFeelModeHandlers';
import { useThinkFeelNavigation } from './hooks/useThinkFeelNavigation';
import { renderThinkFeelGuardView } from './renderThinkFeelGuardView';
import { buildThinkFeelShellProps } from './buildThinkFeelShellProps';

/**
 * ThinkFeelGameView — extracted orchestration surface for the root game shell.
 */
export function ThinkFeelGameView() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { user } = useAuth();
  const playerProfile = usePlayerProfile();
  const sound = useSoundEffects();
  const sessionSync = useSessionEngineSync();
  const { currentProfile } = playerProfile;

  const state = useThinkFeelGameState();
  const {
    gamePhase,
    setGamePhase,
    currentGameMode,
    setCurrentGameMode,
    difficulty,
    setDifficulty,
    gameSettings,
    setGameSettings,
    isSinglePlayer,
    setIsSinglePlayer,
    player1Name,
    setPlayer1Name,
    player2Name,
    setPlayer2Name,
    currentPlayer,
    setCurrentPlayer,
    questions,
    setQuestions,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    player1Answers,
    setPlayer1Answers,
    player2Answers,
    setPlayer2Answers,
    skillTotals,
    setSkillTotals,
    player1Stats,
    setPlayer1Stats,
    player2Stats,
    setPlayer2Stats,
    scenarioQuestions,
    setScenarioQuestions,
    currentScenarioIndex,
    setCurrentScenarioIndex,
    consequenceQuestions,
    setConsequenceQuestions,
    currentConsequenceIndex,
    setCurrentConsequenceIndex,
    setAbTestSessionId,
    setGameStartTs,
    showLanguagePicker,
    setShowLanguagePicker,
    showReflectionGate,
    setShowReflectionGate,
    feedback,
    sessionPaused,
    setSessionPaused,
    sudokuScore,
    setSudokuScore,
    sudokuCorrect,
    setSudokuCorrect,
    sudokuTotal,
    setSudokuTotal,
    unlockedLevels,
  } = state;

  const isPremiumUser = user?.subscriptionStatus === PREMIUM_SUB_STATUS
    || (!!user && PREMIUM_ROLES.has(user.role));
  const isInPlayingPhase = ACTIVE_PLAYING_PHASES.has(gamePhase);
  const childAge = currentProfile?.age ?? 8;
  const childName = currentProfile?.name || player1Name;

  const sessionSaver = useGameSessionSaver(
    currentProfile?.id,
    player1Name,
    playerProfile.saveGameSession,
  );

  const profileFlow = useThinkFeelProfileFlow({
    currentProfile,
    userId: user?.id,
    gamePhase,
    setGamePhase,
    setPlayer1Name,
    playerProfile,
  });

  const { handleSelectDifficulty, handleStartByAge } = useGameSetup({
    user: { id: user?.id ?? '', role: user?.role ?? '', emailOrPhone: user?.emailOrPhone },
    language,
    currentProfileId: currentProfile?.id,
    childAge,
    currentGameMode,
    isSinglePlayer,
    player1Name,
    player2Name,
    playGameStart: sound.playGameStart,
    setDifficulty,
    setGameSettings,
    setQuestions,
    setCurrentQuestionIndex,
    setCurrentPlayer,
    setPlayer1Answers: setPlayer1Answers as unknown as (a: unknown[]) => void,
    setPlayer2Answers: setPlayer2Answers as unknown as (a: unknown[]) => void,
    setSkillTotals: (totals: SkillTotalsLike) => setSkillTotals(totals as SkillTotals),
    setPlayer1Stats: (stats: PlayerStatsLike) => setPlayer1Stats(stats as PlayerStats),
    setPlayer2Stats: (stats: PlayerStatsLike) => setPlayer2Stats(stats as PlayerStats),
    setScenarioQuestionsState: setScenarioQuestions,
    setCurrentScenarioIndex,
    setConsequenceQuestionsState: setConsequenceQuestions,
    setCurrentConsequenceIndex,
    setAbTestSessionId,
    setGameStartTs,
    setGamePhase: setGamePhase as unknown as (p: string) => void,
  });

  const navigation = useThinkFeelNavigation({
    handleStartByAge,
    setGamePhase,
    setCurrentGameMode,
    setPlayer1Name,
    setPlayer2Name,
    setIsSinglePlayer,
    setShowLanguagePicker,
    setSessionPaused,
  });

  usePlaytimeTracker({
    profileId: profileFlow.profileId,
    isPlaying: isInPlayingPhase,
    onLimitReached: navigation.handleLimitReached,
  });

  useSessionSyncLifecycle(sessionSync, {
    gamePhase,
    gameMode: currentGameMode,
    profileId: String(currentProfile?.id || ''),
    age: childAge,
    language,
    maxQuestions: gameSettings.questionsPerRound || 10,
    difficulty,
  });

  useFreeSessionTimeout({
    profileId: profileFlow.profileId,
    isPremium: isPremiumUser,
    onTimeout: navigation.handleSessionTimeout,
    isActive: isInPlayingPhase,
  });

  useSessionWindow(navigation.handleSessionWindowLimitReached, {
    isActive: isInPlayingPhase && Boolean(currentProfile?.id),
  });

  const sessionSyncAdapter = sessionSync as Pick<UseSessionEngineSyncReturn, 'onAnswer'>;

  const questionHandlers = useThinkFeelQuestionHandlers({
    questions,
    currentQuestionIndex,
    currentPlayer,
    isSinglePlayer,
    difficulty,
    gameSettings,
    player1Name,
    player2Name,
    player1Stats,
    skillTotals,
    sound,
    sessionSync: sessionSyncAdapter,
    sessionSaver,
    setPlayer1Stats,
    setPlayer2Stats,
    setPlayer1Answers,
    setPlayer2Answers,
    setCurrentQuestionIndex,
    setCurrentPlayer,
    setGamePhase,
    setShowReflectionGate,
  });

  const modeHandlers = useThinkFeelModeHandlers({
    currentConsequenceIndex,
    consequenceQuestions,
    currentScenarioIndex,
    scenarioQuestions,
    player1Stats,
    skillTotals,
    difficulty,
    sound,
    sessionSync: sessionSyncAdapter,
    sessionSaver,
    setPlayer1Stats,
    setCurrentConsequenceIndex,
    setCurrentScenarioIndex,
    setSudokuScore,
    setSudokuCorrect,
    setSudokuTotal,
    setGamePhase,
  });

  if (showLanguagePicker) return <LanguageSelector onClose={navigation.handleCloseLanguagePicker} />;

  if (gamePhase === 'leaderboard') {
    return (
      <Leaderboard
        leaderboard={playerProfile.sessions}
        currentPlayerId={currentProfile?.id}
        onClose={navigation.handleGoHome}
        getLeaderboard={playerProfile.getLeaderboard}
      />
    );
  }

  if (gamePhase === 'skills') {
    const skillData = currentProfile ? playerProfile.getSkillAnalysis(currentProfile.id) : null;
    return (
      <SkillAnalysis
        playerName={childName}
        data={skillData}
        onClose={navigation.handleGoHome}
        onPlayToImprove={questionHandlers.handleChangeDifficulty}
      />
    );
  }

  if (gamePhase === 'lego-coming-soon') {
    return <ComingSoonCard title="LEGO Builder" onBack={navigation.handleBackToModes} />;
  }

  const guardView = gamePhase === 'profile'
    ? null
    : renderThinkFeelGuardView({
        currentProfile,
        language,
        player1Name,
        sessionPaused,
        shouldSkipFirstSessionGuard: profileFlow.shouldSkipFirstSessionGuard,
        setGamePhase,
        onUpgrade: () => navigate('/billing'),
      });

  if (guardView) return <>{guardView}</>;

  const shellProps = buildThinkFeelShellProps({
    gamePhase,
    profileRoutesProps: {
      profiles: playerProfile.profiles,
      avatars: playerProfile.avatars,
      onCreateProfile: profileFlow.handleCreateProfile,
      onSelectProfile: profileFlow.handleSelectProfile,
      onContinueAsGuest: profileFlow.handleContinueAsGuest,
      onBackFromProfile: () => undefined,
      currentProfileName: childName,
      currentProfileAvatar: currentProfile?.avatar,
      onSelectGameMode: navigation.handleSelectGameMode,
      onSwitchProfile: navigation.handleSwitchProfile,
      onShowLeaderboard: navigation.handleShowLeaderboard,
      onShowSkills: navigation.handleShowSkills,
      onAdminAccess: () => undefined,
      onStartGame: navigation.handleStartGame,
      multiplayerEnabled: gameSettings.multiplayerEnabled,
      currentGameMode,
      player1Name,
      player2Name,
      isSinglePlayer,
      unlockedLevels,
      onSelectDifficulty: handleSelectDifficulty,
      onBackToModeSelect: navigation.handleBackToModes,
      onPickLanguage: navigation.handleOpenLanguagePicker,
    },
    thinkFeelRoutesProps: {
      questions,
      currentQuestionIndex,
      currentPlayer,
      player1Name,
      player2Name,
      difficulty,
      gameMode: currentGameMode,
      gameSettings,
      timeLimit: gameSettings.timeLimits[difficulty as 'easy' | 'medium' | 'hard'] || 30,
      feedback,
      showReflectionGate,
      onAnswer: questionHandlers.handleAnswer,
      onQuit: navigation.handleQuit,
      onReflectionContinue: questionHandlers.handleReflectionContinue,
      playerAnswers: currentPlayer === 1 ? player1Answers : player2Answers,
      onContinueFromReview: questionHandlers.handleContinueFromReview,
      player1Stats,
      player2Stats,
      onPlayAgain: questionHandlers.handlePlayAgain,
      onChangeDifficulty: questionHandlers.handleChangeDifficulty,
      onGoHome: navigation.handleGoHome,
      isSinglePlayer,
      insightsUserId: currentProfile?.id,
      consequenceQuestions,
      currentConsequenceIndex,
      onConsequenceComplete: modeHandlers.handleConsequenceComplete,
      scenarioQuestions,
      currentScenarioIndex,
      onScenarioComplete: modeHandlers.handleScenarioComplete,
      playerAge: childAge,
    },
    sudokuRoutesProps: {
      difficulty,
      playerName: player1Name,
      sudokuScore,
      sudokuCorrect,
      sudokuTotal,
      onSudokuComplete: modeHandlers.handleSudokuComplete,
      onPlayAgain: questionHandlers.handlePlayAgain,
      onChangeDifficulty: questionHandlers.handleChangeDifficulty,
      onGoHome: navigation.handleGoHome,
    },
    miniGameRoutesProps: {
      playerName: player1Name,
      playerAge: childAge,
      profileId: currentProfile?.id,
      onGoHome: navigation.handleGoHome,
      onBackToModes: navigation.handleBackToModes,
      onYogaComplete: modeHandlers.handleYogaComplete,
      onClockComplete: modeHandlers.handleClockComplete,
    },
    player1Name,
    player2Name,
    player1Score: player1Stats.score,
    player2Score: player2Stats.score,
    currentQuestionIndex,
    totalRounds: gameSettings.questionsPerRound,
    isSinglePlayer,
    player1Skills: player1Stats.skills,
    player2Skills: player2Stats.skills,
    childName,
    childAge,
    profileId: currentProfile?.id,
    sudokuCorrect,
    sudokuTotal,
    difficulty,
    onQuit: navigation.handleQuit,
    onPickLanguage: navigation.handleOpenLanguagePicker,
    onBackToModes: navigation.handleBackToModes,
    onSudokuReflectionComplete: modeHandlers.handleSudokuReflectionComplete,
    onSkipSudokuReflection: () => setGamePhase('sudoku-results'),
  });

  return (
    <>
      <LanguageSwitcherFloat />
      <ThinkFeelGameShell {...shellProps} />
    </>
  );
}

