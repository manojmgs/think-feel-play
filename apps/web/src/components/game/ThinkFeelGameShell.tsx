import type { ReactNode } from 'react';

/**
 * ThinkFeelGameShell
 *
 * Presentational shell extracted from `ThinkFeelGame.tsx`.
 * Keeps render logic in one place while we incrementally move state/actions into hooks.
 */

export type GamePhaseShell =
  | 'profile'
  | 'mode-select'
  | 'welcome'
  | 'difficulty'
  | 'playing'
  | 'consequence-playing'
  | 'scenario-playing'
  | 'review'
  | 'results'
  | 'leaderboard'
  | 'skills'
  | 'sudoku-playing'
  | 'sudoku-reflection'
  | 'sudoku-results'
  | 'lego-coming-soon'
  | 'lego-playing'
  | 'yoga-playing'
  | 'clock-playing'
  | 'hanoi'
  | 'santa-delivery'
  | 'language-games'
  | 'logic-detective-playing' // Logic Detectives standalone module
  | 'creative-lab-playing'    // Creative Lab standalone module
  | 'focus-arena-playing';    // Focus Arena standalone module

export interface ThinkFeelGameShellProps {
  // Chrome
  chrome: {
    soundToggle: ReactNode;
    languageToggle: ReactNode;
    quitButton: ReactNode;
  };

  // Phase + layout
  gamePhase: GamePhaseShell;
  contentPaddingClassName?: string;

  // Conditional top HUD
  scoreBoard?: ReactNode;

  // Phase nodes
  profile?: ReactNode;
  modeSelect?: ReactNode;
  welcome?: ReactNode;
  difficulty?: ReactNode;
  playing?: ReactNode;
  consequencePlaying?: ReactNode;
  review?: ReactNode;
  results?: ReactNode;
  sudokuPlaying?: ReactNode;
  sudokuReflection?: ReactNode;
  sudokuResults?: ReactNode;
  leaderboard?: ReactNode;
  skills?: ReactNode;
  legoComingSoon?: ReactNode;
  legoPlaying?: ReactNode;
  yogaPlaying?: ReactNode;
  clockPlaying?: ReactNode;
  hanoi?: ReactNode;
  santaDelivery?: ReactNode;
  scenarioPlaying?: ReactNode;
  languageGames?: ReactNode; // LanguageBee
  logicDetectivesPlaying?: ReactNode; // Logic Detectives standalone
  creativeLabPlaying?: ReactNode;  // Creative Lab standalone
  focusArenaPlaying?: ReactNode;   // Focus Arena standalone
}

export default function ThinkFeelGameShell(props: ThinkFeelGameShellProps) {
  const {
    chrome,
    gamePhase,
    scoreBoard,
    contentPaddingClassName,
    profile,
    modeSelect,
    welcome,
    difficulty,
    playing,
    consequencePlaying,
    review,
    results,
    sudokuPlaying,
    sudokuReflection,
    sudokuResults,
    leaderboard,
    skills,
    legoComingSoon,
    legoPlaying,
    yogaPlaying,
    clockPlaying,
    hanoi,
    santaDelivery,
    scenarioPlaying,
    languageGames,
    logicDetectivesPlaying,
    creativeLabPlaying,
    focusArenaPlaying,
  } = props;

  return (
    <>
      {chrome.soundToggle}
      {chrome.languageToggle}
      {chrome.quitButton}

      {gamePhase === 'playing' && scoreBoard}

      <div className={contentPaddingClassName || ''}>
        {gamePhase === 'profile' && profile}
        {gamePhase === 'mode-select' && modeSelect}
        {gamePhase === 'welcome' && welcome}
        {gamePhase === 'difficulty' && difficulty}
        {gamePhase === 'playing' && playing}
        {gamePhase === 'consequence-playing' && consequencePlaying}
        {gamePhase === 'review' && review}
        {gamePhase === 'results' && results}
        {gamePhase === 'sudoku-playing' && sudokuPlaying}
        {gamePhase === 'sudoku-reflection' && sudokuReflection}
        {gamePhase === 'sudoku-results' && sudokuResults}
        {gamePhase === 'leaderboard' && leaderboard}
        {gamePhase === 'skills' && skills}
        {gamePhase === 'lego-coming-soon' && legoComingSoon}
        {gamePhase === 'lego-playing' && legoPlaying}
        {gamePhase === 'yoga-playing' && yogaPlaying}
        {gamePhase === 'clock-playing' && clockPlaying}
        {gamePhase === 'hanoi' && hanoi}
        {gamePhase === 'santa-delivery' && santaDelivery}
        {gamePhase === 'scenario-playing' && scenarioPlaying}
        {gamePhase === 'language-games' && languageGames}
        {gamePhase === 'logic-detective-playing' && logicDetectivesPlaying}
        {gamePhase === 'creative-lab-playing' && creativeLabPlaying}
        {gamePhase === 'focus-arena-playing' && focusArenaPlaying}
      </div>
    </>
  );
}
