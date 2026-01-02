import { useState } from 'react';
import { gameModes, GameModeId } from '@/data/contentTemplates';
import FloatingElements from './FloatingElements';
import { Lock } from 'lucide-react';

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

  const handleModeClick = (modeId: GameModeId) => {
    if (!gameModes.find(m => m.id === modeId)?.available) return;
    
    setSelectedMode(modeId);
    // Add slight delay for animation
    setTimeout(() => {
      onSelectMode(modeId);
    }, 400);
  };

  const getModeGradient = (index: number) => {
    const gradients = [
      'bg-gradient-to-br from-primary via-primary to-player1',
      'bg-gradient-to-br from-secondary via-accent to-success',
      'bg-gradient-to-br from-warning via-primary to-destructive',
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 safe-area-inset relative overflow-hidden">
      <FloatingElements 
        elements={['🎮', '🧠', '🇪🇸', '🎯', '⭐', '🌟', '💡', '📚']}
        count={12}
      />
      
      <div className="game-card max-w-2xl w-full text-center slide-up relative z-10">
        {/* Header with player info */}
        <div className="mb-8">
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
                    Switch Player
                  </button>
                )}
              </div>
            </div>
          )}
          
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-secondary/30 to-accent/30 blur-3xl -z-10" />
            <h1 className="text-kid-2xl sm:text-kid-3xl font-black text-gradient-fun mb-2">
              Choose Your Game!
            </h1>
          </div>
          <p className="text-kid-sm text-muted-foreground">
            🎯 Select a game mode to start learning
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
                ${getModeGradient(index)} text-primary-foreground
                transition-all duration-300 transform
                stagger-item
                ${selectedMode === mode.id 
                  ? 'scale-[1.02] ring-4 ring-foreground/30 shadow-kid-glow' 
                  : ''}
                ${mode.available 
                  ? 'hover:scale-[1.02] hover:shadow-kid-lg active:scale-[0.98] cursor-pointer btn-bounce' 
                  : 'opacity-50 cursor-not-allowed grayscale'}
                min-h-[120px] touch-manipulation overflow-hidden
              `}
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              {/* Shimmer effect */}
              {mode.available && (
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
              )}

              {/* Coming Soon Badge */}
              {mode.comingSoon && (
                <span className="absolute top-3 right-3 bg-background/90 text-foreground text-xs font-bold px-3 py-1 rounded-full shadow-md">
                  🔜 Coming Soon
                </span>
              )}

              <div className="flex items-center gap-4 sm:gap-6 relative z-10">
                {/* Large Icon with glow */}
                <div className="relative">
                  <div className="absolute inset-0 bg-background/20 blur-xl rounded-full" />
                  <span className="text-5xl sm:text-6xl flex-shrink-0 emoji-bounce relative z-10">
                    {mode.emoji}
                  </span>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-kid-lg sm:text-kid-xl font-black mb-1 truncate drop-shadow-md">
                    {mode.title}
                  </h2>
                  <p className="text-kid-sm opacity-90 mb-1 drop-shadow">
                    {mode.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm opacity-80 line-clamp-2">
                    {mode.description}
                  </p>
                </div>

                {/* Play Arrow with animation */}
                {mode.available && (
                  <div className="relative flex-shrink-0">
                    <div className="absolute inset-0 bg-background/30 blur-lg rounded-full animate-pulse" />
                    <span className="text-3xl sm:text-4xl relative z-10">▶️</span>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Quick Actions - Sticky on mobile */}
        <div className="sticky bottom-0 bg-card/95 backdrop-blur-md pt-4 pb-2 -mx-6 px-6 -mb-6 border-t border-border sm:relative sm:bg-transparent sm:pt-0 sm:pb-0 sm:mx-0 sm:px-0 sm:mb-0 sm:border-0">
          <div className="flex flex-wrap justify-center gap-3">
            {onShowLeaderboard && (
              <button
                onClick={onShowLeaderboard}
                className="px-5 py-3 rounded-2xl border-2 border-border text-sm font-bold min-h-[52px] hover:bg-muted hover:border-primary transition-all btn-bounce flex items-center gap-2"
              >
                <span className="text-xl">🏆</span>
                Leaderboard
              </button>
            )}
            {onShowSkills && (
              <button
                onClick={onShowSkills}
                className="px-5 py-3 rounded-2xl border-2 border-border text-sm font-bold min-h-[52px] hover:bg-muted hover:border-primary transition-all btn-bounce flex items-center gap-2"
              >
                <span className="text-xl">📊</span>
                My Skills
              </button>
            )}
          </div>
        </div>

        {/* Parent/Admin Access Footer */}
        {onAdminAccess && (
          <div className="mt-8 pt-4 border-t border-border/50">
            <button
              onClick={onAdminAccess}
              className="mx-auto flex items-center gap-2 px-4 py-2 text-xs text-muted-foreground/70 hover:text-muted-foreground transition-colors rounded-lg hover:bg-muted/50"
              title="Parent/Admin Settings"
            >
              <Lock className="h-3 w-3" />
              <span>Parent Settings</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameModeSelect;
