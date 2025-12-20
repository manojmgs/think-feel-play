import { useState } from 'react';
import { gameModes, GameModeId } from '@/data/contentTemplates';

interface GameModeSelectProps {
  playerName: string;
  playerAvatar?: string;
  onSelectMode: (mode: GameModeId) => void;
  onSwitchProfile?: () => void;
  onShowLeaderboard?: () => void;
  onShowSkills?: () => void;
}

const GameModeSelect = ({
  playerName,
  playerAvatar,
  onSelectMode,
  onSwitchProfile,
  onShowLeaderboard,
  onShowSkills,
}: GameModeSelectProps) => {
  const [selectedMode, setSelectedMode] = useState<GameModeId | null>(null);

  const handleModeClick = (modeId: GameModeId) => {
    if (!gameModes.find(m => m.id === modeId)?.available) return;
    
    setSelectedMode(modeId);
    // Add slight delay for animation
    setTimeout(() => {
      onSelectMode(modeId);
    }, 300);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 safe-area-inset">
      <div className="game-card max-w-2xl w-full text-center slide-up">
        {/* Header with player info */}
        <div className="mb-6">
          {playerAvatar && (
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="text-3xl">{playerAvatar}</span>
              <span className="font-bold text-kid-base">{playerName}</span>
              {onSwitchProfile && (
                <button
                  onClick={onSwitchProfile}
                  className="text-sm text-primary underline ml-2 min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  Switch
                </button>
              )}
            </div>
          )}
          <h1 className="text-kid-2xl sm:text-kid-3xl font-black text-gradient-fun mb-2">
            Choose Your Game!
          </h1>
          <p className="text-kid-sm text-muted-foreground">
            Select a game mode to start learning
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
                ${mode.color} text-primary-foreground
                transition-all duration-300 transform
                ${selectedMode === mode.id ? 'scale-[1.02] ring-4 ring-foreground/20' : ''}
                ${mode.available ? 'hover:scale-[1.02] hover:shadow-kid-lg active:scale-[0.98] cursor-pointer' : 'opacity-50 cursor-not-allowed'}
                min-h-[120px] touch-manipulation
              `}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Coming Soon Badge */}
              {mode.comingSoon && (
                <span className="absolute top-3 right-3 bg-background/90 text-foreground text-xs font-bold px-3 py-1 rounded-full">
                  Coming Soon
                </span>
              )}

              <div className="flex items-center gap-4 sm:gap-6">
                {/* Large Icon */}
                <span className="text-5xl sm:text-6xl flex-shrink-0 emoji-bounce">
                  {mode.emoji}
                </span>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-kid-lg sm:text-kid-xl font-black mb-1 truncate">
                    {mode.title}
                  </h2>
                  <p className="text-kid-sm opacity-90 mb-1">
                    {mode.subtitle}
                  </p>
                  <p className="text-xs sm:text-sm opacity-75 line-clamp-2">
                    {mode.description}
                  </p>
                </div>

                {/* Play Arrow */}
                {mode.available && (
                  <span className="text-3xl sm:text-4xl flex-shrink-0">
                    ▶️
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Quick Actions - Sticky on mobile */}
        <div className="sticky bottom-0 bg-card/95 backdrop-blur-sm pt-4 pb-2 -mx-6 px-6 -mb-6 border-t border-border sm:relative sm:bg-transparent sm:pt-0 sm:pb-0 sm:mx-0 sm:px-0 sm:mb-0 sm:border-0">
          <div className="flex flex-wrap justify-center gap-3">
            {onShowLeaderboard && (
              <button
                onClick={onShowLeaderboard}
                className="px-4 py-3 rounded-xl border-2 border-border text-sm font-semibold min-h-[48px] min-w-[48px] hover:bg-muted transition-colors"
              >
                🏆 Leaderboard
              </button>
            )}
            {onShowSkills && (
              <button
                onClick={onShowSkills}
                className="px-4 py-3 rounded-xl border-2 border-border text-sm font-semibold min-h-[48px] min-w-[48px] hover:bg-muted transition-colors"
              >
                📊 My Skills
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GameModeSelect;
