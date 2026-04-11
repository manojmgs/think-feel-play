/**
 * Sudoku — Module-owned types.
 *
 * Re-exports component prop types from the root-level SudokuGame.
 */

/** Props for the Sudoku game. */
export interface SudokuGameProps {
  readonly difficulty: import('@/data/contentTemplates').DifficultyLevel;
  readonly onComplete: (score: number, correctAnswers: number, totalCells: number) => void;
  readonly onQuit: () => void;
}

/** Props for the Sudoku results screen. */
export interface SudokuResultsProps {
  readonly playerName: string;
  readonly score: number;
  readonly correctAnswers: number;
  readonly totalCells: number;
  readonly difficulty: string;
  readonly onPlayAgain: () => void;
  readonly onChangeDifficulty: () => void;
  readonly onGoHome: () => void;
}

