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
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="game-card max-w-3xl w-full text-center slide-up">
        <div className="mb-6">
          <span className="text-5xl emoji-bounce inline-block">🎯</span>
        </div>
        
        <h2 className="text-kid-2xl md:text-kid-3xl font-black text-foreground mb-2">
          Choose Your Challenge!
        </h2>
        
        {isSinglePlayer ? (
          <div className="flex justify-center gap-2 mb-8">
            <span className="player-badge player1 text-sm">
              🦁 {player1Name}
            </span>
          </div>
        ) : (
          <div className="flex justify-center gap-4 mb-8">
            <span className="player-badge player1 text-sm">
              🦁 {player1Name}
            </span>
            <span className="text-kid-lg font-bold text-muted-foreground">vs</span>
            <span className="player-badge player2 text-sm">
              🦊 {player2Name}
            </span>
          </div>
        )}

        <div className="grid gap-4 md:gap-6">
          {difficulties.map((diff, index) => (
            <Button
              key={diff.level}
              onClick={() => !diff.locked && onSelectDifficulty(diff.level)}
              disabled={diff.locked}
              className={`
                w-full py-8 px-6 rounded-3xl text-left flex items-center gap-6
                ${diff.color} transition-all
                ${diff.locked ? 'opacity-50 cursor-not-allowed' : 'hover:scale-[1.02] hover:shadow-kid-lg'}
              `}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-5xl">{diff.locked ? '🔒' : diff.emoji}</span>
              <div className="flex-1">
                <h3 className="text-kid-lg font-black">{diff.title}</h3>
                <p className="text-kid-sm opacity-90">{diff.description}</p>
                <p className="text-sm font-medium opacity-75 mt-1">⏱️ {diff.time}</p>
              </div>
              {!diff.locked && (
                <span className="text-3xl">▶️</span>
              )}
            </Button>
          ))}
        </div>

        {(!unlockedLevels.medium || !unlockedLevels.hard) && (
          <p className="mt-6 text-muted-foreground text-kid-sm">
            🔓 Win games to unlock harder levels!
          </p>
        )}
      </div>
    </div>
  );
};

export default DifficultySelect;
