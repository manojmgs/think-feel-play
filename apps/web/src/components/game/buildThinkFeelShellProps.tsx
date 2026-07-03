import type { ReactNode } from 'react';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';
import { GameTopBar } from './_platform/chrome/GameTopBar';
import { ProfileRoutes, type ProfileRoutesProps } from './routes/ProfileRoutes';
import { ThinkFeelRoutes, type ThinkFeelRoutesProps } from './routes/ThinkFeelRoutes';
import { SudokuRoutes, type SudokuRoutesProps } from './routes/SudokuRoutes';
import { MiniGameRoutes, type MiniGameRoutesProps } from './routes/MiniGameRoutes';
import { LanguageBeeRoute } from './routes/LanguageBeeRoute';
import { LogicDetectivesRoute } from './routes/LogicDetectivesRoute';
import { CreativeLabRoute } from './routes/CreativeLabRoute';
import { FocusArenaRoute } from './routes/FocusArenaRoute';
import ScoreBoard from './ScoreBoard';
import { PuzzleCompletionReflection, type PuzzleReflectionResponse } from './PuzzleCompletionReflection';
import type { ThinkFeelGameShellProps, GamePhaseShell } from './ThinkFeelGameShell';
import type { DifficultyLevel } from '@/data/contentTemplates';
import { QUIT_BUTTON_PHASES, SUDOKU_APPROX_DURATION_SEC } from './domain/thinkFeelConstants';
import type { PlayerStats } from './domain/thinkFeelTypes';

interface BuildThinkFeelShellPropsArgs {
  gamePhase: GamePhaseShell;
  profileRoutesProps: ProfileRoutesProps;
  thinkFeelRoutesProps: ThinkFeelRoutesProps;
  sudokuRoutesProps: SudokuRoutesProps;
  miniGameRoutesProps: MiniGameRoutesProps;
  player1Name: string;
  player2Name: string;
  player1Score: number;
  player2Score: number;
  currentQuestionIndex: number;
  totalRounds: number;
  isSinglePlayer: boolean;
  player1Skills: PlayerStats['skills'];
  player2Skills: PlayerStats['skills'];
  childName: string;
  childAge: number;
  profileId?: string;
  sudokuCorrect: number;
  sudokuTotal: number;
  difficulty: DifficultyLevel;
  onQuit: () => void;
  onBackToModes: () => void;
  onSudokuReflectionComplete: (response: PuzzleReflectionResponse) => void;
  onSkipSudokuReflection: () => void;
}

/**
 * Builds the presentational shell props for the Think & Feel root component.
 */
export function buildThinkFeelShellProps({
  gamePhase,
  profileRoutesProps,
  thinkFeelRoutesProps,
  sudokuRoutesProps,
  miniGameRoutesProps,
  player1Name,
  player2Name,
  player1Score,
  player2Score,
  currentQuestionIndex,
  totalRounds,
  isSinglePlayer,
  player1Skills,
  player2Skills,
  childName,
  childAge,
  profileId,
  sudokuCorrect,
  sudokuTotal,
  difficulty,
  onQuit,
  onBackToModes,
  onSudokuReflectionComplete,
  onSkipSudokuReflection,
}: BuildThinkFeelShellPropsArgs): ThinkFeelGameShellProps {
  const profileRoutes = ProfileRoutes(profileRoutesProps);
  const thinkFeelRoutes = ThinkFeelRoutes(thinkFeelRoutesProps);
  const sudokuRoutes = SudokuRoutes(sudokuRoutesProps);
  const miniGameRoutes = MiniGameRoutes(miniGameRoutesProps);

  const showQuit = QUIT_BUTTON_PHASES.has(gamePhase);
  // Language is changed via the floating LanguageSwitcherFloat (bottom-right),
  // so the top bar intentionally omits the language picker to avoid a duplicate control.
  const topBar = showQuit ? <GameTopBar onQuit={onQuit} /> : null;

  const scoreBoard: ReactNode | undefined = gamePhase === 'playing'
    ? (
      <ScoreBoard
        player1Name={player1Name}
        player2Name={player2Name}
        player1Score={player1Score}
        player2Score={player2Score}
        currentRound={currentQuestionIndex + 1}
        totalRounds={totalRounds}
        isSinglePlayer={isSinglePlayer}
        player1Skills={player1Skills as unknown as { emotion: number; logic: number; empathy: number; 'problem-solving': number }}
        player2Skills={player2Skills as unknown as { emotion: number; logic: number; empathy: number; 'problem-solving': number }}
      />
    )
    : undefined;

  return {
    chrome: { soundToggle: topBar, languageToggle: null, quitButton: null },
    gamePhase,
    scoreBoard,
    contentPaddingClassName: 'pt-16',
    profile: profileRoutes.profile,
    modeSelect: profileRoutes.modeSelect,
    welcome: profileRoutes.welcome,
    difficulty: profileRoutes.difficulty,
    playing: thinkFeelRoutes.playing,
    consequencePlaying: thinkFeelRoutes.consequencePlaying,
    review: thinkFeelRoutes.review,
    results: thinkFeelRoutes.results,
    scenarioPlaying: thinkFeelRoutes.scenarioPlaying,
    sudokuPlaying: sudokuRoutes.sudokuPlaying,
    sudokuReflection: (
      <PuzzleCompletionReflection
        result={{
          gameType: 'sudoku',
          completed: sudokuCorrect === sudokuTotal,
          score: sudokuTotal > 0 ? Math.round((sudokuCorrect / sudokuTotal) * 100) : 0,
          timeSeconds: SUDOKU_APPROX_DURATION_SEC,
          difficulty: difficulty as 'easy' | 'medium' | 'hard',
          errorsCount: sudokuTotal - sudokuCorrect,
        }}
        playerName={player1Name}
        playerAge={childAge}
        profileId={profileId || 'local'}
        onComplete={onSudokuReflectionComplete}
        onSkip={onSkipSudokuReflection}
      />
    ),
    sudokuResults: sudokuRoutes.sudokuResults,
    yogaPlaying: miniGameRoutes.yogaPlaying,
    clockPlaying: miniGameRoutes.clockPlaying,
    hanoi: miniGameRoutes.hanoi,
    santaDelivery: miniGameRoutes.santaDelivery,
    legoPlaying: miniGameRoutes.lego,
    languageGames: (
      <LanguageBeeRoute
        profileId={profileId || 'local'}
        childName={childName}
        ageBand={resolveAgeGroup(childAge)}
        onExit={onBackToModes}
      />
    ),
    logicDetectivesPlaying: (
      <LogicDetectivesRoute
        playerName={childName}
        playerAge={childAge}
        onExit={onBackToModes}
      />
    ),
    creativeLabPlaying: (
      <CreativeLabRoute
        playerName={childName}
        playerAge={childAge}
        profileId={profileId}
        onExit={onBackToModes}
      />
    ),
    focusArenaPlaying: (
      <FocusArenaRoute
        playerName={childName}
        playerAge={childAge}
        profileId={profileId}
        onExit={onBackToModes}
      />
    ),
  };
}

