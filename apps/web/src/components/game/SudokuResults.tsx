import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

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
  const { t } = useLanguage();

  const getGrade = () => {
    if (percentage >= 90) return { emoji: '🏆', text: 'Master!', color: 'text-success', textKey: 'gradeMaster' };
    if (percentage >= 70) return { emoji: '⭐', text: 'Great Job!', color: 'text-warning', textKey: 'gradeGreatJob' };
    if (percentage >= 50) return { emoji: '👍', text: 'Good Try!', color: 'text-primary', textKey: 'gradeGoodTry' };
    return { emoji: '💪', text: 'Keep Practicing!', color: 'text-muted-foreground', textKey: 'gradeKeepPracticing' };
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
          {grade.emoji} {t(grade.textKey || 'gradeMaster')}
        </h1>
        
        <p className="text-kid-lg text-muted-foreground mb-6">
          {playerName} {t('completedThe')} {difficulty} {t('puzzle')}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-muted rounded-2xl p-4">
            <span className="text-2xl mb-2 block">🎯</span>
            <p className="text-kid-xl font-black">{score}</p>
            <p className="text-sm text-muted-foreground">{t('scoreLabel')}</p>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <span className="text-2xl mb-2 block">✅</span>
            <p className="text-kid-xl font-black">{correctAnswers}/{totalCells}</p>
            <p className="text-sm text-muted-foreground">{t('cellsFilled')}</p>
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
          <p className="text-sm text-muted-foreground mt-2">{t('percentComplete').replace('{percent}', String(percentage))}</p>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={onPlayAgain}
            className="w-full py-6 rounded-2xl bg-gradient-fun text-kid-base font-bold hover:opacity-90 min-h-[56px]"
          >
            🔄 {t('playAgain')}
          </Button>
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={onChangeDifficulty}
              variant="outline"
              className="py-4 rounded-xl min-h-[52px]"
            >
              📊 {t('changeLevel')}
            </Button>
            <Button
              onClick={onGoHome}
              variant="ghost"
              className="py-4 rounded-xl min-h-[52px]"
            >
              🏠 {t('home')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SudokuResults;
