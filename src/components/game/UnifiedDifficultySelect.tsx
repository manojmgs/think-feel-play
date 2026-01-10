import { useState } from 'react';
// Remove or keep Button if needed later, but clean up warnings
// import { Button } from '@/components/ui/button';
import { UpgradeModal } from '@/components/ui/UpgradeModal';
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
import { featureFlags } from '@/config/featureFlags'; // Import feature flags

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

const gameTitles: Record<GameModeId, { emoji: string; title: string }> = {
  'think-feel': { emoji: '🧠❤️', title: 'Think & Feel' },
  'spanish-sudoku': { emoji: '🧩', title: 'Word Sudoku' },
  'lego': { emoji: '🧱', title: 'LEGO Builder' },
  'logic-detectives': { emoji: '🕵️‍♂️🔍', title: 'Logic Detectives' },
  'yoga-kids': { emoji: '🧘‍♂️✨', title: 'Yoga Champs' },
  'clock-quest': { emoji: '⏰🧩', title: 'Clock Quest' },
};

const UnifiedDifficultySelect = ({
  gameMode,
  playerName,
  isSinglePlayer,
  onSelectDifficulty,
  onBack,
  unlockedLevels,
}: UnifiedDifficultySelectProps) => {
  const { user } = useAuth(); // Get user context using hook
  const { t, direction } = useLanguage();
  const { emoji, title } = gameTitles[gameMode] || { emoji: '🎮', title: 'Game' };
  const [showUpgradeModal, setShowUpgradeModal] = useState(false); // Hook call at top level

  // Back button handler placeholder for prop usage
  const handleBack = () => {
    onBack();
  };

  // Handle click on difficulty card
  const handleSelect = (level: DifficultyLevel) => {
    // 1. Check if allowed by role access
    const allowed = canAccessDifficulty(user, level);

    if (allowed) {
      // Access allowed normally
      onSelectDifficulty(level);
    } else {
        // Soft-gate logic
        if (featureFlags.premiumUpsell) {
            // Free users see upsell
            AnalyticsService.trackEvent('UPSELL_SHOWN', {
              userId: user.id || 'anon',
              details: {
                 attemptedLevel: level,
                 gameMode: gameMode,
                 userRole: user.role
              }
            });

             // If classroom mode is on and user is a student, we can show a specific message
            const isStudent = user.role === 'anonymous' || user.role === 'freePlayer'; // Simple check

            toast("💎 Premium Feature Preview!", {
                description: isStudent
                  ? "Great effort! Ask your teacher or parent to unlock this level."
                  : "Upgrade to Premium to play this level unlimited times!",
                action: {
                    label: "Upgrade",
                     onClick: () => {
                        // In real flow, open payment modal
                        // For now, toggle modal state if we had one here, or just toast
                         setShowUpgradeModal(true);
                     }
                }
            });

             // Allow preview play anyway? Phase 6 said "Block game start until premium".
             // Phase 7 requirements: "Free students: preview Advanced/Expert levels with 💎 icon + toast."
             // So we actually ALLOW it but show toast?
             // "Soft-gated premium attempts: free students or parents see toast when trying advanced levels."
             // AND "Do not block buttons... Soft prompts only"

             // Let's allow preview play after toast
             setTimeout(() => {
                 onSelectDifficulty(level);
             }, 1500);

        } else {
            // Strict block if no upsell flag? Or just allow?
            // Fallback to block
             toast.error("🔒 Locked Level", {
                 description: "This difficulty level is locked for your account."
             });
        }
    }
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-background via-muted to-background p-4 flex flex-col items-center animate-in fade-in duration-500 ${direction === 'rtl' ? 'rtl' : 'ltr'}`}>
      <div className="game-card w-full max-w-md mx-auto text-center slide-up px-3 sm:px-6 py-6 sm:py-8 shadow-sm">
        {/* Game Title */}
        <div className="mb-4 sm:mb-6">
          <span className="text-4xl sm:text-5xl emoji-bounce inline-block">{emoji}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-black text-foreground mb-1 leading-tight">
          {title}
        </h2>
        <h3 className="text-lg sm:text-xl font-bold text-primary mb-4">
          {t('chooseYourLevel')}
        </h3>

        {/* Player Badge */}
        <div className="flex flex-wrap justify-center gap-2 mb-6">
           {/* Add Back Button here to use onBack */}
            <div className={`w-full flex ${direction === 'rtl' ? 'justify-end' : 'justify-start'} mb-2`}>
                <button onClick={handleBack} className='text-sm text-muted-foreground hover:text-primary underline cursor-pointer'>
                    {direction === 'rtl' ? 'رجوع ←' : '← Back'}
                </button>
            </div>

          <span className="player-badge player1 text-xs sm:text-sm px-3 py-1">
            🦁 {playerName}
          </span>
          {!isSinglePlayer && (
            <span className="text-base font-bold text-muted-foreground self-center">{t('vs')}</span>
          )}
          {/* ... rest of players ... */}
         </div>

        {/* Difficulty Cards */}
        <div className="grid gap-3 mb-6 w-full">
          {difficultyConfigs.map((config) => {
            const level = config.level;
            const details = getDifficultyDetails(gameMode, level);
            const isLocked = unlockedLevels ? !unlockedLevels[level] : false;

            // Visualization of lock: blocked by Progression OR Access Control
            const isAccessDenied = !canAccessDifficulty(user, level); // Monetization check

            return (
              <div
                key={level}
                onClick={() => handleSelect(level)}
                className={`group relative overflow-hidden rounded-xl border-2 transition-all duration-300 active:scale-[0.98] cursor-pointer w-full ${direction === 'rtl' ? 'text-right' : 'text-left'}
                  ${
                    (isLocked || isAccessDenied)
                      ? 'border-gray-200 bg-gray-50/80 opacity-90'
                      : `border-transparent shadow-md hover:shadow-lg ${
                          level === 'easy' ? 'bg-green-50' :
                          level === 'medium' ? 'bg-yellow-50' :
                          level === 'hard' ? 'bg-orange-50' : 'bg-red-50'
                        }`
                  }`}
              >
                {/* Premium Badge / Upsell Indicator */}
                {isAccessDenied && featureFlags.premiumUpsell && (
                  <div className={`absolute top-2 ${direction === 'rtl' ? 'left-2' : 'right-2'} z-10`}>
                    <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm animate-pulse">
                      PREMIUM
                    </span>
                  </div>
                )}

                <div className={`p-3 sm:p-4 flex items-center gap-3 ${direction === 'rtl' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <span className="text-3xl sm:text-4xl flex-shrink-0">
                    {/* Show Gem if AccessDenied (Premium), Lock if Progression Locked */}
                    {isLocked ? '🔒' : (isAccessDenied ? '💎' : config.emoji)}
                  </span>

                  <div className="flex-1 min-w-0">
                    <h4 className="text-base sm:text-lg font-black truncate leading-tight mb-0.5 text-foreground">
                      {t(level)} {/* Use localized difficulty name */}
                    </h4>
                    <p className="text-xs sm:text-sm opacity-90 truncate text-muted-foreground">
                      {details.description}
                    </p>
                    <div className={`flex items-center gap-2 mt-1 flex-wrap ${direction === 'rtl' ? 'flex-row-reverse' : 'flex-row'}`}>
                      <p className="text-[10px] sm:text-xs font-medium opacity-75 bg-white/40 px-1.5 py-0.5 rounded">
                        ⏱️ {details.time}
                      </p>
                      {isAccessDenied && (
                        <p className="text-[10px] font-bold text-amber-600 bg-amber-100 px-1.5 py-0.5 rounded-full">
                           Upgrade
                        </p>
                      )}
                    </div>
                  </div>

                  {!isLocked && (
                    <span className={`text-xl sm:text-2xl flex-shrink-0 opacity-60 group-hover:opacity-100 transition-opacity ${direction === 'rtl' ? 'rotate-180' : ''}`}>
                       ▶️
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <UpgradeModal
         isOpen={showUpgradeModal}
         onClose={() => setShowUpgradeModal(false)}
       />
    </div>
  );
};

export default UnifiedDifficultySelect;
