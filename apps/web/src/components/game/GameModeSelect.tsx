import { useState } from 'react';
import { gameModes, GameModeId } from '@/data/contentTemplates';
import FloatingElements from './FloatingElements';
import { Lock } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface GameModeSelectProps {
  playerName: string;
  playerAvatar?: string;
  onSelectMode: (mode: GameModeId) => void;
  onSwitchProfile?: () => void;
  onShowLeaderboard?: () => void;
  onShowSkills?: () => void;
  onAdminAccess?: () => void;
}

const GameModeSelect = ({
  playerName,
  playerAvatar,
  onSelectMode,
  onSwitchProfile,
  onShowLeaderboard,
  onShowSkills,
  onAdminAccess,
}: GameModeSelectProps) => {
  const [selectedMode, setSelectedMode] = useState<GameModeId | null>(null);
  const { t } = useLanguage();

  // Key-aware translate-with-fallback. `t()` returns the raw key string when a
  // translation is missing (value || enValue || key), so a plain typeof check
  // can never detect a miss. Compare against the key and use the English
  // fallback when unresolved.
  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return value === key ? fallback : value;
  };

  const handleModeClick = (modeId: GameModeId) => {
    // TODO: [Control] Check mode.requiredRole against user.role before allowing selection
    if (!gameModes.find(m => m.id === modeId)?.available) return;
    
    setSelectedMode(modeId);
    // Add slight delay for animation
    setTimeout(() => {
      onSelectMode(modeId);
    }, 400);
  };


  return (
    <div className="fixed inset-0 bg-background overflow-hidden relative">
      {/* Background & Floating Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <FloatingElements
          elements={['🎮', '🧠', '🇪🇸', '🎯', '⭐', '🌟', '💡', '📚']}
          count={12}
        />
      </div>


      {/* Scrollable Content Container */}
      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="game-card max-w-2xl w-full text-center slide-up my-auto">
            {/* Header with player info */}
            <div className="mb-6 sm:mb-8">
              {playerAvatar && (
                <div className="flex items-center justify-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-full bg-gradient-fun flex items-center justify-center shadow-kid pulse-glow">
                    <span className="text-3xl">{playerAvatar}</span>
                  </div>
                  <div className="text-left">
                    <span className="font-bold text-kid-base block">{playerName}</span>
                    {onSwitchProfile && (
                      <button
                        onClick={onSwitchProfile}
                        className="text-sm text-primary hover:underline"
                      >
                        {tr('common.switchPlayer', 'Switch player')}
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 blur-3xl -z-10" />
                <h1 className="text-kid-2xl sm:text-kid-3xl font-black text-gradient-fun mb-2">
                  {tr('game.selectMode', 'Select mode')}
                </h1>
              </div>
              <p className="text-kid-sm text-muted-foreground">
                🎯 {tr('game.selectGameModeToStart', 'Select a game mode to start')}
              </p>
            </div>

            {/* Game Mode Cards */}
            <div className="grid gap-4 sm:gap-6 mb-6">
              {gameModes.map((mode, index) => (
                <button
                  key={mode.id}
                  onClick={() => handleModeClick(mode.id)}
                  disabled={!mode.available}
                  className={`
                    relative w-full p-6 sm:p-8 rounded-3xl text-left
                    ${mode.color} text-white
                    transition-all duration-300 transform
                    stagger-item
                    ${selectedMode === mode.id 
                      ? 'scale-[1.02] ring-4 ring-white/50 shadow-kid-glow' 
                      : 'hover:scale-[1.02] hover:shadow-kid-lg active:scale-[0.98]'}
                    ${!mode.available ? 'opacity-60 cursor-not-allowed grayscale' : ''}
                  `}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-4xl sm:text-5xl mb-3 emoji-bounce">{mode.emoji}</div>
                      <h3 className="text-kid-lg sm:text-kid-xl font-black mb-1">
                        {tr(`game.gameModes.${mode.id}.title`, mode.title)}
                      </h3>
                      <p className="text-sm sm:text-base font-medium opacity-90 mb-2">
                        {tr(`game.gameModes.${mode.id}.subtitle`, mode.subtitle)}
                      </p>
                      <p className="text-xs sm:text-sm opacity-80 leading-relaxed max-w-[90%]">
                        {tr(`game.gameModes.${mode.id}.description`, mode.description)}
                      </p>
                    </div>
                    {!mode.available && (
                      <div className="bg-background/20 p-2 rounded-full backdrop-blur-sm">
                        <Lock className="w-6 h-6" />
                      </div>
                    )}
                    {mode.comingSoon && (
                      <span className="absolute top-4 right-4 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full shadow-sm transform rotate-12">
                        {tr('common.comingSoon', 'Coming soon')}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>

            {/* Admin & Parent Section */}
            <div className="mt-8 pt-6 border-t border-border/50">
              <div className="flex justify-center gap-4">
                {onAdminAccess && (
                  <button
                    onClick={onAdminAccess}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 px-4 py-2 rounded-full hover:bg-muted"
                  >
                    🔐 {tr('game.adminAccess', 'Admin access')}
                  </button>
                )}
                {onShowLeaderboard && (
                  <button
                    onClick={onShowLeaderboard}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 px-4 py-2 rounded-full hover:bg-muted"
                  >
                    🏆 {tr('game.leaderboard.title', 'Leaderboard')}
                  </button>
                )}
                {onShowSkills && (
                  <button
                    onClick={onShowSkills}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-2 px-4 py-2 rounded-full hover:bg-muted"
                  >
                    📊 {tr('game.skills', 'Skills')}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameModeSelect;
