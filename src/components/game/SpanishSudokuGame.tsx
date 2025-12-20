import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { 
  DifficultyLevel, 
  SpanishWord, 
  getThemesByDifficulty,
  sudokuGridSizes,
  sudokuHintsAllowed,
  SpanishTheme,
} from '@/data/contentTemplates';
import { useSoundEffects } from '@/hooks/useSoundEffects';

interface SpanishSudokuGameProps {
  difficulty: DifficultyLevel;
  playerName: string;
  onComplete: (score: number, correctAnswers: number, totalCells: number) => void;
  onQuit: () => void;
}

interface Cell {
  value: SpanishWord | null;
  isGiven: boolean;
  isSelected: boolean;
  isError: boolean;
  row: number;
  col: number;
}

// Generate a valid Sudoku solution for words
const generateSudokuSolution = (words: SpanishWord[], size: number): SpanishWord[][] => {
  const grid: SpanishWord[][] = [];
  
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
const createPuzzle = (solution: SpanishWord[][], difficulty: DifficultyLevel): Cell[][] => {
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

const SpanishSudokuGame = ({
  difficulty,
  playerName,
  onComplete,
  onQuit,
}: SpanishSudokuGameProps) => {
  const gridSize = sudokuGridSizes[difficulty];
  const maxHints = sudokuHintsAllowed[difficulty];
  
  const [theme, setTheme] = useState<SpanishTheme | null>(null);
  const [solution, setSolution] = useState<SpanishWord[][]>([]);
  const [puzzle, setPuzzle] = useState<Cell[][]>([]);
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [showWordPicker, setShowWordPicker] = useState(false);
  const [completedCells, setCompletedCells] = useState(0);
  const [totalEmptyCells, setTotalEmptyCells] = useState(0);
  const [gameStartTime] = useState(Date.now());
  
  const { playCorrect, playWrong, playClick, playVictory } = useSoundEffects();

  // Initialize game
  useEffect(() => {
    const themes = getThemesByDifficulty(difficulty);
    if (themes.length === 0) return;
    
    const selectedTheme = themes[Math.floor(Math.random() * themes.length)];
    setTheme(selectedTheme);
    
    const words = selectedTheme.words.slice(0, gridSize);
    const newSolution = generateSudokuSolution(words, gridSize);
    const newPuzzle = createPuzzle(newSolution, difficulty);
    
    setSolution(newSolution);
    setPuzzle(newPuzzle);
    
    // Count empty cells
    const emptyCells = newPuzzle.flat().filter(cell => !cell.isGiven).length;
    setTotalEmptyCells(emptyCells);
  }, [difficulty, gridSize]);

  const handleCellClick = useCallback((row: number, col: number) => {
    if (puzzle[row][col].isGiven) return;
    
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
  }, [puzzle, playClick]);

  const handleWordSelect = useCallback((word: SpanishWord) => {
    if (!selectedCell) return;
    
    const { row, col } = selectedCell;
    const correctWord = solution[row][col];
    const isCorrect = word.spanish === correctWord.spanish;
    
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
  }, [selectedCell, solution, difficulty, playCorrect, playWrong, playVictory, completedCells, totalEmptyCells, mistakes, gameStartTime, onComplete]);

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
    playCorrect();
    
    // Check for completion
    if (completedCells + 1 === totalEmptyCells) {
      playVictory();
      const score = (completedCells + 1) * 100 - mistakes * 50 - hintsUsed * 100;
      setTimeout(() => {
        onComplete(score, completedCells + 1, totalEmptyCells);
      }, 500);
    }
  }, [hintsUsed, maxHints, selectedCell, solution, completedCells, totalEmptyCells, mistakes, playCorrect, playVictory, onComplete]);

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
    <div className="min-h-screen flex flex-col p-4 safe-area-inset">
      {/* Header */}
      <div className="game-card mb-4 py-3 px-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <span className="text-2xl">{theme.emoji}</span>
            <div>
              <h2 className="font-bold text-sm sm:text-base">{theme.name}</h2>
              <p className="text-xs text-muted-foreground">
                {completedCells}/{totalEmptyCells} filled • {mistakes} mistakes
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {maxHints > 0 && (
              <span className="text-xs bg-muted px-2 py-1 rounded-full">
                💡 {maxHints - hintsUsed} hints left
              </span>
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
      </div>

      {/* Game Grid */}
      <div className="flex-1 flex items-center justify-center">
        <div 
          className="grid gap-1 p-2 bg-card rounded-2xl shadow-lg w-full max-w-md aspect-square"
          style={{
            gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          }}
        >
          {puzzle.map((row, rowIndex) =>
            row.map((cell, colIndex) => {
              const isBlockBorderRight = (colIndex + 1) % blockSize === 0 && colIndex < gridSize - 1;
              const isBlockBorderBottom = (rowIndex + 1) % blockSize === 0 && rowIndex < gridSize - 1;
              
              return (
                <button
                  key={`${rowIndex}-${colIndex}`}
                  onClick={() => handleCellClick(rowIndex, colIndex)}
                  disabled={cell.isGiven}
                  className={`
                    aspect-square rounded-lg flex flex-col items-center justify-center p-1
                    text-center transition-all touch-manipulation
                    ${cell.isGiven ? 'bg-muted cursor-default' : 'bg-background hover:bg-primary/10 cursor-pointer'}
                    ${cell.isSelected ? 'ring-2 ring-primary bg-primary/20' : ''}
                    ${cell.isError ? 'bg-destructive/30 ring-2 ring-destructive wiggle' : ''}
                    ${isBlockBorderRight ? 'mr-1' : ''}
                    ${isBlockBorderBottom ? 'mb-1' : ''}
                    border border-border
                  `}
                >
                  {cell.value ? (
                    <>
                      {/* Show emoji for easy/medium, text for hard/expert */}
                      {(difficulty === 'easy' || difficulty === 'medium') && (
                        <span className="text-lg sm:text-xl">{cell.value.emoji}</span>
                      )}
                      <span className={`font-bold leading-tight ${
                        gridSize > 6 ? 'text-[10px] sm:text-xs' : 'text-xs sm:text-sm'
                      }`}>
                        {cell.value.spanish}
                      </span>
                    </>
                  ) : (
                    <span className="text-muted-foreground text-lg">?</span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Word Picker Modal */}
      {showWordPicker && theme && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-4">
          <div className="game-card w-full max-w-md max-h-[70vh] overflow-auto slide-up">
            <h3 className="text-kid-lg font-bold text-center mb-4">
              Choose a word
            </h3>
            
            <div className="grid grid-cols-2 gap-3">
              {theme.words.slice(0, gridSize).map((word) => (
                <button
                  key={word.spanish}
                  onClick={() => handleWordSelect(word)}
                  className="p-4 rounded-xl bg-muted hover:bg-primary/20 transition-colors flex flex-col items-center gap-2 min-h-[80px] touch-manipulation"
                >
                  <span className="text-2xl">{word.emoji}</span>
                  <span className="font-bold text-sm">{word.spanish}</span>
                  {(difficulty === 'easy' || difficulty === 'medium') && (
                    <span className="text-xs text-muted-foreground">{word.english}</span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-3 mt-4">
              {maxHints > 0 && hintsUsed < maxHints && (
                <Button
                  onClick={handleHint}
                  variant="outline"
                  className="flex-1 min-h-[48px]"
                >
                  💡 Use Hint
                </Button>
              )}
              <Button
                onClick={() => {
                  setShowWordPicker(false);
                  setSelectedCell(null);
                }}
                variant="ghost"
                className="flex-1 min-h-[48px]"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SpanishSudokuGame;
