import { Button } from '@/components/ui/button';
import { 
  DifficultyLevel, 
  difficultyConfigs,
  GameModeId,
  thinkFeelDifficultyDescriptions,
  thinkFeelTimeLimits,
  sudokuGridSizes,
  sudokuHintsAllowed,
} from '@/data/contentTemplates';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { canAccessDifficulty } from '@/lib/accessControl';
import { toast } from 'sonner';
import { AnalyticsService } from '@/services/AnalyticsService';

interface UnifiedDifficultySelectProps {
  gameMode: GameModeId;
  playerName: string;
  player2Name?: string;
  isSinglePlayer?: boolean;
  onSelectDifficulty: (difficulty: DifficultyLevel) => void;
  onBack: () => void;
  unlockedLevels?: Record<DifficultyLevel, boolean>;
}

const getDifficultyDetails = (mode: GameModeId, level: DifficultyLevel) => {
  if (mode === 'think-feel') {
    return {
      description: thinkFeelDifficultyDescriptions[level],
      time: `${thinkFeelTimeLimits[level]}s per question`,
    };
  }
  
  if (mode === 'spanish-sudoku') {
    const gridSize = sudokuGridSizes[level];
    const hints = sudokuHintsAllowed[level];
    const descriptions: Record<DifficultyLevel, string> = {
      easy: 'Picture + Spanish word together',
      medium: 'Word + small icon, fewer hints',
      hard: 'Mostly text-based, limited hints',
      expert: 'Time challenge, minimal hints',
    };
    return {
      description: descriptions[level],
      time: `${gridSize}×${gridSize} grid • ${hints > 0 ? `${hints} hints` : 'No hints'}`,
    };
  }

  return { description: '', time: '' };
};

const UnifiedDifficultySelect = ({
  gameMode,
  playerName,
  player2Name,
  isSinglePlayer = true,
  onSelectDifficulty,
  onBack,
  unlockedLevels = { easy: true, medium: true, hard: true, expert: true },
}: UnifiedDifficultySelectProps) => {
  const { t } = useLanguage();
  const { user, upgradeToPremium } = useAuth();

  // TODO: [Access] Integrate canAccessDifficulty(user.role, level.id) here to lock premium levels for free users

  const handleDifficultySelect = (level: DifficultyLevel) => {
    if (canAccessDifficulty(user.role, level)) {
      onSelectDifficulty(level);
    } else {
      AnalyticsService.trackEvent('DIFFICULTY_LOCKED_ATTEMPT', {
        userId: user?.id,
        details: { // Wrap in details object
          difficulty: level,
          role: user.role
        }
      });
      // Friendly modal/toast logic
      toast.error('Level Locked!', {
        description: `Upgrade to Premium to play ${level} mode!`,
        action: {
          label: 'Unlock',
          onClick: () => {
             upgradeToPremium();
             toast.success('You represent Premium now! Enjoy!');
          }
        }
      });
    }
  };

  const gameTitles: Record<GameModeId, { emoji: string; title: string }> = {
    'think-feel': { emoji: '🧠❤️', title: 'Think & Feel' },
    'spanish-sudoku': { emoji: '🇪🇸🧩', title: 'Spanish Sudoku' },
    'lego': { emoji: '🧱', title: 'LEGO Builder' },
    'logic-detectives': { emoji: '🕵️‍♂️🔍', title: 'Logic Detectives' },
  };

  const { emoji, title } = gameTitles[gameMode] || { emoji: '🎮', title: 'Game' };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 safe-area-inset">
      <div className="game-card max-w-2xl w-full text-center slide-up">
        {/* Game Title */}
        <div className="mb-4 sm:mb-6">
          <span className="text-4xl sm:text-5xl emoji-bounce inline-block">{emoji}</span>
        </div>

        <h2 className="text-kid-xl sm:text-kid-2xl font-black text-foreground mb-2">
          {title}
        </h2>
        <h3 className="text-kid-lg sm:text-kid-xl font-bold text-primary mb-4">
          {t('chooseYourLevel')}
        </h3>

        {/* Player Badge */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          <span className="player-badge player1 text-xs sm:text-sm">
            🦁 {playerName}
          </span>
          {!isSinglePlayer && player2Name && (
            <>
              <span className="text-kid-base font-bold text-muted-foreground">{t('vs')}</span>
               <span className="player-badge player2 text-xs sm:text-sm">
                 🦊 {player2Name}
               </span>
             </>
           )}
         </div>

        {/* Difficulty Cards */}
        <div className="grid gap-3 sm:gap-4 mb-6">
          {difficultyConfigs.map((config, index) => {
            const details = getDifficultyDetails(gameMode, config.level);
            const isLocked = !unlockedLevels[config.level];
            const isAccessRestricted = !canAccessDifficulty(user.role, config.level);

            return (
              <Button
                key={config.level}
                onClick={() => !isLocked && handleDifficultySelect(config.level)}
                disabled={isLocked}
                className={`
                  w-full py-5 sm:py-6 px-4 sm:px-6 rounded-2xl text-left flex items-center gap-4
                  ${config.color} transition-all h-auto min-h-[80px]
                  ${isLocked ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-kid-lg active:scale-[0.98]'}
                  touch-manipulation
                `}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <span className="text-3xl sm:text-4xl flex-shrink-0">
                  {isLocked || isAccessRestricted ? '🔒' : config.emoji}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-kid-base sm:text-kid-lg font-black truncate">
                    {config.title}
                  </h4>
                  <p className="text-xs sm:text-sm opacity-90 line-clamp-1">
                    {details.description}
                  </p>
                  <p className="text-xs font-medium opacity-75 mt-1">
                    ⏱️ {details.time}
                  </p>
                  {isAccessRestricted && (
                    <p className="text-xs font-bold text-red-500 bg-white/50 px-2 py-0.5 rounded-full inline-block mt-1">
                      Premium
                    </p>
                  )}
                </div>
                {!isLocked && (
                  <span className="text-2xl sm:text-3xl flex-shrink-0">
                     {isAccessRestricted ? '⭐' : '▶️'}
                  </span>
                )}
              </Button>
            );
          })}
        </div>

        {/* Back Button - Sticky on mobile */}
        <div className="sticky bottom-0 bg-card/95 backdrop-blur-sm pt-4 pb-2 -mx-6 px-6 -mb-6 sm:relative sm:bg-transparent sm:pt-0 sm:pb-0 sm:mx-0 sm:px-0 sm:mb-0">
          <Button
            onClick={onBack}
            variant="ghost"
            className="w-full sm:w-auto min-h-[48px] text-muted-foreground"
          >
            ← {t('backToGames')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UnifiedDifficultySelect;
