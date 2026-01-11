import { Button } from '@/components/ui/button';

interface DifficultySelectProps {
  player1Name: string;
  player2Name: string;
  isSinglePlayer: boolean;
  onSelectDifficulty: (difficulty: 'easy' | 'medium' | 'hard') => void;
  unlockedLevels: { easy: boolean; medium: boolean; hard: boolean };
}

const DifficultySelect = ({ 
  player1Name, 
  player2Name,
  isSinglePlayer,
  onSelectDifficulty,
  unlockedLevels 
}: DifficultySelectProps) => {
  const difficulties = [
    {
      level: 'easy' as const,
      title: 'Beginner Thinker',
      emoji: '🌱',
      description: 'Simple feelings & basic puzzles',
      time: '30 seconds per question',
      color: 'bg-success hover:bg-success/90',
      locked: !unlockedLevels.easy,
    },
    {
      level: 'medium' as const,
      title: 'Smart Thinker',
      emoji: '⭐',
      description: 'What happens next? Best choices!',
      time: '20 seconds per question',
      color: 'bg-warning hover:bg-warning/90 text-warning-foreground',
      locked: !unlockedLevels.medium,
    },
    {
      level: 'hard' as const,
      title: 'Master Thinker',
      emoji: '🏆',
      description: 'Tricky dilemmas & deep thinking',
      time: '15 seconds per question',
      color: 'bg-primary hover:bg-primary/90',
      locked: !unlockedLevels.hard,
    },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4">
      <div className="game-card max-w-3xl w-full text-center slide-up">
        <div className="mb-4 sm:mb-6">
          <span className="text-4xl sm:text-5xl emoji-bounce inline-block">🎯</span>
        </div>
        
        <h2 className="text-kid-xl sm:text-kid-2xl md:text-kid-3xl font-black text-foreground mb-2">
          Choose Your Challenge!
        </h2>
        
        {isSinglePlayer ? (
          <div className="flex justify-center gap-2 mb-6 sm:mb-8">
            <span className="player-badge player1 text-xs sm:text-sm">
              🦁 {player1Name}
            </span>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-6 sm:mb-8">
            <span className="player-badge player1 text-xs sm:text-sm">
              🦁 {player1Name}
            </span>
            <span className="text-kid-base sm:text-kid-lg font-bold text-muted-foreground">vs</span>
            <span className="player-badge player2 text-xs sm:text-sm">
              🦊 {player2Name}
            </span>
          </div>
        )}

        <div className="grid gap-3 sm:gap-4 md:gap-6">
          {difficulties.map((diff, index) => (
            <Button
              key={diff.level}
              onClick={() => {
                  // Legacy component behavior: allow clicking locked levels to potentially trigger parent handling
                  // or simply allow interaction. Main logic is in UnifiedDifficultySelect.
                  onSelectDifficulty(diff.level);
              }}
              className={`
                w-full py-4 sm:py-6 md:py-8 px-4 sm:px-6 rounded-2xl sm:rounded-3xl text-left flex items-center gap-3 sm:gap-6
                ${diff.color} transition-all h-auto min-h-0
                ${diff.locked ? 'opacity-80 active:scale-95' : 'hover:scale-[1.02] hover:shadow-kid-lg'}
              `}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-3xl sm:text-4xl md:text-5xl flex-shrink-0">{diff.locked ? '🔒' : diff.emoji}</span>
              <div className="flex-1 min-w-0">
                <h3 className="text-kid-sm sm:text-kid-base md:text-kid-lg font-black truncate">{diff.title}</h3>
                <p className="text-xs sm:text-kid-sm opacity-90 line-clamp-1">{diff.description}</p>
                <p className="text-xs font-medium opacity-75 mt-0.5 sm:mt-1 hidden xs:block">⏱️ {diff.time}</p>
              </div>
              {!diff.locked && (
                <span className="text-xl sm:text-2xl md:text-3xl flex-shrink-0">▶️</span>
              )}
            </Button>
          ))}
        </div>

        {(!unlockedLevels.medium || !unlockedLevels.hard) && (
          <p className="mt-4 sm:mt-6 text-muted-foreground text-kid-sm">
            🔓 Win games to unlock harder levels!
          </p>
        )}
      </div>
    </div>
  );
};

export default DifficultySelect;
