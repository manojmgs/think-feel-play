import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
  DifficultyLevel,
  SudokuWord,
  getThemesByDifficulty,
  sudokuGridSizes,
  sudokuHintsAllowed,
  SudokuTheme,
} from '@/data/contentTemplates';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';
import { speakText } from '@/lib/tts';
import { useSuccessFeedback } from '@/hooks/useSuccessFeedback';
import SuccessAnimation from './SuccessAnimation';

interface SudokuGameProps {
  difficulty: DifficultyLevel;
  onComplete: (score: number, correctAnswers: number, totalCells: number) => void;
  onQuit: () => void;
}

interface Cell {
  value: SudokuWord | null;
  isGiven: boolean;
  isSelected: boolean;
  isError: boolean;
  row: number;
  col: number;
}

// Generate a valid Sudoku solution for words
const generateSudokuSolution = (words: SudokuWord[], size: number): SudokuWord[][] => {
  const grid: SudokuWord[][] = [];

  for (let row = 0; row < size; row++) {
    grid[row] = [];
    for (let col = 0; col < size; col++) {
      // Simple rotation-based valid sudoku
      const index = (row + col) % size;
      grid[row][col] = words[index];
    }
  }

  // Shuffle rows within blocks for variety
  const blockSize = size === 4 ? 2 : size === 6 ? 2 : 3;
  for (let block = 0; block < size / blockSize; block++) {
    const startRow = block * blockSize;
    for (let i = 0; i < blockSize - 1; i++) {
      if (Math.random() > 0.5) {
        const temp = grid[startRow + i];
        grid[startRow + i] = grid[startRow + i + 1];
        grid[startRow + i + 1] = temp;
      }
    }
  }

  return grid;
};

// Remove cells to create the puzzle
const createPuzzle = (solution: SudokuWord[][], difficulty: DifficultyLevel): Cell[][] => {
  const size = solution.length;
  const removeCount: Record<DifficultyLevel, number> = {
    easy: Math.floor(size * size * 0.4),    // 40% removed
    medium: Math.floor(size * size * 0.5),  // 50% removed
    hard: Math.floor(size * size * 0.6),    // 60% removed
    expert: Math.floor(size * size * 0.7),  // 70% removed
  };

  const puzzle: Cell[][] = solution.map((row, rowIndex) =>
    row.map((word, colIndex) => ({
      value: word,
      isGiven: true,
      isSelected: false,
      isError: false,
      row: rowIndex,
      col: colIndex,
    }))
  );

  // Randomly remove cells
  const cellsToRemove = removeCount[difficulty];
  let removed = 0;
  while (removed < cellsToRemove) {
    const row = Math.floor(Math.random() * size);
    const col = Math.floor(Math.random() * size);
    if (puzzle[row][col].isGiven) {
      puzzle[row][col].value = null;
      puzzle[row][col].isGiven = false;
      removed++;
    }
  }

  return puzzle;
};

const SudokuGame = ({
  difficulty,
  onComplete,
  onQuit,
}: SudokuGameProps) => {
  // Use global language context
  const { language, direction, t } = useLanguage();

  const gridSize = sudokuGridSizes[difficulty];
  const maxHints = sudokuHintsAllowed[difficulty];

  const [theme, setTheme] = useState<SudokuTheme | null>(null);
  const [showThemePicker, setShowThemePicker] = useState(true);
  const [solution, setSolution] = useState<SudokuWord[][]>([]);
  const [puzzle, setPuzzle] = useState<Cell[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [showWordPicker, setShowWordPicker] = useState(false);
  const [completedCells, setCompletedCells] = useState(0);
  const [totalEmptyCells, setTotalEmptyCells] = useState(0);
  const [gameStartTime] = useState(Date.now());

  const { playCorrect, playWrong, playVictory, playPop, playClick } = useSoundEffects();
  const { feedback, triggerFeedback } = useSuccessFeedback();

  const size = sudokuGridSizes[difficulty];
  const totalCells = size * size;

  const availableThemes = getThemesByDifficulty(difficulty);

  // Start game with selected theme
  const startWithTheme = useCallback((selectedTheme: SudokuTheme) => {
    setTheme(selectedTheme);
    setShowThemePicker(false);

    const words = selectedTheme.words.slice(0, gridSize);
    const newSolution = generateSudokuSolution(words, gridSize);
    const newPuzzle = createPuzzle(newSolution, difficulty);

    setSolution(newSolution);
    setPuzzle(newPuzzle);

    // Count empty cells
    const emptyCells = newPuzzle.flat().filter(cell => !cell.isGiven).length;
    setTotalEmptyCells(emptyCells);
  }, [difficulty, gridSize]);

  // Pick random theme shortcut
  const startRandom = useCallback(() => {
    if (availableThemes.length === 0) return;
    const randomTheme = availableThemes[Math.floor(Math.random() * availableThemes.length)];
    startWithTheme(randomTheme);
  }, [availableThemes, startWithTheme]);

  // Game is initialized when user picks a theme via startWithTheme()

  const handleCellClick = useCallback((row: number, col: number) => {
    if (puzzle[row][col].isGiven) {
        // Feature: Listen & Learn
        const word = puzzle[row][col].value;
        if(word) {
            speakText(word.text[language], language);
        }
        return;
    }

    playClick();
    setSelectedCell({ row, col });
    setShowWordPicker(true);

    // Update selection state
    setPuzzle(prev => prev.map((r, ri) =>
      r.map((c, ci) => ({
        ...c,
        isSelected: ri === row && ci === col,
      }))
    ));
  }, [puzzle, playClick, language]);

  const handleWordSelect = useCallback((word: SudokuWord) => {
    if (!selectedCell) return;

    const { row, col } = selectedCell;
    const correctWord = solution[row][col];
    const isCorrect = word.id === correctWord.id;

    // Speak the word on selection
    speakText(word.text[language], language);

    if (isCorrect) {
      playCorrect();
      setCompletedCells(prev => prev + 1);
    } else {
      playWrong();
      setMistakes(prev => prev + 1);

      // Auto-highlight mistakes for easy mode
      if (difficulty === 'easy') {
        setPuzzle(prev => prev.map((r, ri) =>
          r.map((c, ci) => ({
            ...c,
            isError: ri === row && ci === col,
          }))
        ));

        // Clear error after 1 second
        setTimeout(() => {
          setPuzzle(prev => prev.map(r =>
            r.map(c => ({ ...c, isError: false }))
          ));
        }, 1000);
        return;
      }
    }

    setPuzzle(prev => prev.map((r, ri) =>
      r.map((c, ci) => ({
        ...c,
        value: ri === row && ci === col ? word : c.value,
        isSelected: false,
        isError: false,
      }))
    ));

    setSelectedCell(null);
    setShowWordPicker(false);

    // Check for completion
    if (isCorrect && completedCells + 1 === totalEmptyCells) {
      playVictory();
      const timeBonus = Math.max(0, 1000 - Math.floor((Date.now() - gameStartTime) / 1000) * 10);
      const score = (completedCells + 1) * 100 - mistakes * 50 + timeBonus;
      setTimeout(() => {
        onComplete(score, completedCells + 1, totalEmptyCells);
      }, 500);
    }
  }, [selectedCell, solution, difficulty, playCorrect, playWrong, playVictory, completedCells, totalEmptyCells, mistakes, gameStartTime, onComplete, language]);

  const handleHint = useCallback(() => {
    if (hintsUsed >= maxHints || !selectedCell) return;

    const { row, col } = selectedCell;
    const correctWord = solution[row][col];

    setPuzzle(prev => prev.map((r, ri) =>
      r.map((c, ci) => ({
        ...c,
        value: ri === row && ci === col ? correctWord : c.value,
        isSelected: false,
      }))
    ));

    setHintsUsed(prev => prev + 1);
    setCompletedCells(prev => prev + 1);
    setSelectedCell(null);
    setShowWordPicker(false);

    // Speak the hinted word
    speakText(correctWord.text[language], language);
    playCorrect();

    // Check for completion
    if (completedCells + 1 === totalEmptyCells) {
      playVictory();
      const score = (completedCells + 1) * 100 - mistakes * 50 - hintsUsed * 100;
      setTimeout(() => {
        onComplete(score, completedCells + 1, totalEmptyCells);
      }, 500);
    }
  }, [hintsUsed, maxHints, selectedCell, solution, completedCells, totalEmptyCells, mistakes, playCorrect, playVictory, onComplete, language]);

  if (showThemePicker) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-teal-50 to-white">
        <div className="text-center mb-6">
          <span className="text-5xl inline-block mb-2">🧩</span>
          <h2 className="text-2xl font-black text-slate-800">{t('choosePuzzleTheme') || 'Choose a Word Theme'}</h2>
          <p className="text-sm text-slate-500 mt-1">{t('pickThemeDescription') || 'Pick the words you want to practice!'}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md mb-6">
          {availableThemes.map((th) => (
            <button
              key={th.id}
              onClick={() => startWithTheme(th)}
              className="flex items-center gap-3 p-4 rounded-2xl bg-white border-2 border-gray-100 hover:border-primary hover:shadow-lg transition-all text-left group"
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{th.emoji}</span>
              <div>
                <p className="font-bold text-slate-800">{th.name[language] || th.name.en}</p>
                <p className="text-xs text-slate-400">{th.words.length} {t('words') || 'words'}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="flex gap-3">
          <Button
            variant="default"
            className="rounded-2xl px-6"
            onClick={startRandom}
          >
            🎲 {t('randomTheme') || 'Surprise Me!'}
          </Button>
          <Button
            variant="ghost"
            className="rounded-2xl px-6"
            onClick={onQuit}
          >
            ← {t('goBack') || 'Back'}
          </Button>
        </div>
      </div>
    );
  }

  if (!theme || puzzle.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <span className="text-4xl emoji-bounce inline-block">🧩</span>
          <p className="text-kid-lg mt-4">Loading puzzle...</p>
        </div>
      </div>
    );
  }

  const blockSize = gridSize === 4 ? 2 : gridSize === 6 ? 2 : 3;

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-50 to-white overflow-hidden pb-safe">
      <SuccessAnimation feedback={feedback} />

      {/* Header */}
      <div className="flex justify-between items-center p-4 bg-white shadow-sm safe-area-top">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{theme.emoji}</span>
          <div>
            <h2 className="font-bold text-sm sm:text-base">{theme.name[language]}</h2>
            <p className="text-xs text-muted-foreground">
              {completedCells}/{totalEmptyCells} {t('cellsFilled')} • {mistakes} mistakes
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {maxHints > 0 && (
            <Button
              onClick={handleHint}
              disabled={hintsUsed >= maxHints || !selectedCell}
              variant="outline"
              size="sm"
              className="text-xs bg-muted/50"
            >
              💡 {maxHints - hintsUsed}
            </Button>
          )}
          <Button
            onClick={onQuit}
            variant="ghost"
            size="sm"
            className="min-h-[44px] min-w-[44px]"
          >
            ✕
          </Button>
        </div>
      </div>

      {/* Game Grid */}
      <div className="flex-1 flex items-center justify-center relative">
        <div
          className="grid gap-1 p-2 bg-card rounded-2xl shadow-lg w-full max-w-md aspect-square relative z-10"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          }}
        >
          {puzzle.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              // Adjust layout logic for RTL if needed, but grid usually stays grid
              const isBlockBorderRight = (colIndex + 1) % blockSize === 0 && colIndex < gridSize - 1;
              const isBlockBorderBottom = (rowIndex + 1) % blockSize === 0 && rowIndex < gridSize - 1;

              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  className={`
                    relative rounded-lg flex items-center justify-center
                    text-lg sm:text-2xl transition-all duration-200
                    ${cell.isSelected ? 'bg-primary text-primary-foreground scale-105 shadow-lg z-10' : 
                      cell.isGiven ? 'bg-muted/50 font-bold' : 
                      'bg-background hover:bg-muted/30'}
                    ${cell.isError ? 'bg-destructive text-destructive-foreground animate-shake' : ''}
                    ${isBlockBorderRight ? 'mr-1' : ''}
                    ${isBlockBorderBottom ? 'mb-1' : ''}
                  `}
                >
                    {/* Display Emoji and Text based on language */}
                  {cell.value ? (
                    <div className="flex flex-col items-center justify-center leading-none">
                      <span className="text-lg sm:text-2xl mb-1">{cell.value.emoji}</span>
                      {/* Show text only on larger cells or simplify for visual load */}
                      <span className={`text-[0.6rem] sm:text-xs truncate max-w-full px-1 ${language === 'ar' ? 'font-arabic' : ''} ${language === 'hi' ? 'font-hindi' : ''}`}>
                         {cell.value.text[language]}
                      </span>
                    </div>
                  ) : (
                    <span className="opacity-0">.</span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Floating Word Picker Overlay */}
         {showWordPicker && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm rounded-2xl">
            <div className="bg-card p-4 rounded-xl shadow-2xl animate-in zoom-in-95 max-w-xs w-full">
              <h3 className="text-center font-bold mb-3">{t('chooseYourLevel')} Word</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {theme.words.map((word) => (
                  <button
                    key={word.id}
                    onClick={() => handleWordSelect(word)}
                    className="p-2 rounded-lg bg-background hover:bg-muted border border-border flex flex-col items-center gap-1 transition-colors"
                  >
                    <span className="text-2xl">{word.emoji}</span>
                    <span className={`text-xs text-center ${language === 'ar' ? 'font-arabic' : ''}`}>{word.text[language]}</span>
                  </button>
                ))}
              </div>
              <Button
                variant="ghost"
                className="w-full mt-4 text-xs"
                onClick={() => setShowWordPicker(false)}
              >
                {t('cancel')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SudokuGame;
