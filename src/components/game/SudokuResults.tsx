import { Button } from '@/components/ui/button';

interface SudokuResultsProps {
  playerName: string;
  score: number;
  correctAnswers: number;
  totalCells: number;
  difficulty: string;
  onPlayAgain: () => void;
  onChangeDifficulty: () => void;
  onGoHome: () => void;
}

const SudokuResults = ({
  playerName,
  score,
  correctAnswers,
  totalCells,
  difficulty,
  onPlayAgain,
  onChangeDifficulty,
  onGoHome,
}: SudokuResultsProps) => {
  const percentage = Math.round((correctAnswers / totalCells) * 100);
  
  const getGrade = () => {
    if (percentage >= 90) return { emoji: '🏆', text: 'Master!', color: 'text-success' };
    if (percentage >= 70) return { emoji: '⭐', text: 'Great Job!', color: 'text-warning' };
    if (percentage >= 50) return { emoji: '👍', text: 'Good Try!', color: 'text-primary' };
    return { emoji: '💪', text: 'Keep Practicing!', color: 'text-muted-foreground' };
  };

  const grade = getGrade();

  return (
    <div className="min-h-screen flex items-center justify-center p-4 safe-area-inset">
      <div className="game-card max-w-md w-full text-center slide-up">
        {/* Victory Animation */}
        <div className="mb-6">
          <span className="text-6xl confetti-pop inline-block">{grade.emoji}</span>
        </div>

        <h1 className={`text-kid-2xl font-black mb-2 ${grade.color}`}>
          {grade.text}
        </h1>
        
        <p className="text-kid-lg text-muted-foreground mb-6">
          {playerName} completed the {difficulty} puzzle!
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-muted rounded-2xl p-4">
            <span className="text-2xl mb-2 block">🎯</span>
            <p className="text-kid-xl font-black">{score}</p>
            <p className="text-sm text-muted-foreground">Score</p>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <span className="text-2xl mb-2 block">✅</span>
            <p className="text-kid-xl font-black">{correctAnswers}/{totalCells}</p>
            <p className="text-sm text-muted-foreground">Cells Filled</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="h-4 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-success rounded-full transition-all duration-1000"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <p className="text-sm text-muted-foreground mt-2">{percentage}% Complete</p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={onPlayAgain}
            className="w-full py-6 rounded-2xl bg-gradient-fun text-kid-base font-bold hover:opacity-90 min-h-[56px]"
          >
            🔄 Play Again
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={onChangeDifficulty}
              variant="outline"
              className="py-4 rounded-xl min-h-[52px]"
            >
              📊 Change Level
            </Button>
            <Button
              onClick={onGoHome}
              variant="ghost"
              className="py-4 rounded-xl min-h-[52px]"
            >
              🏠 Home
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SudokuResults;
