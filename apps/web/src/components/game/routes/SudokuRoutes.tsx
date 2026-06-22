import type { ReactNode } from 'react';

import SudokuGame from '../SudokuGame';
import SudokuResults from '../SudokuResults';
import type { DifficultyLevel } from '@/data/contentTemplates';

export interface SudokuRoutesProps {
  difficulty: DifficultyLevel;
  playerName: string;
  sudokuScore: number;
  sudokuCorrect: number;
  sudokuTotal: number;
  onSudokuComplete: (score: number, correct: number, total: number) => void;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onGoHome: () => void;
}

export function SudokuRoutes(props: SudokuRoutesProps): { sudokuPlaying: ReactNode; sudokuResults: ReactNode } {
  const {
    difficulty,
    playerName,
    sudokuScore,
    sudokuCorrect,
    sudokuTotal,
    onSudokuComplete,
    onPlayAgain,
    onChangeDifficulty,
    onGoHome,
  } = props;

  return {
    sudokuPlaying: <SudokuGame difficulty={difficulty} onComplete={onSudokuComplete} onQuit={onGoHome} />,
    sudokuResults: (
      <SudokuResults
        playerName={playerName}
        score={sudokuScore}
        correctAnswers={sudokuCorrect}
        totalCells={sudokuTotal}
        difficulty={difficulty}
        onPlayAgain={onPlayAgain}
        onChangeDifficulty={onChangeDifficulty}
        onGoHome={onGoHome}
      />
    ),
  };
}
