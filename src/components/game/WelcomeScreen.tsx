import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface WelcomeScreenProps {
  onStartGame: (player1Name: string, player2Name: string | null, isSinglePlayer: boolean) => void;
  multiplayerEnabled?: boolean;
  playerName?: string;
  playerAvatar?: string;
  onShowLeaderboard?: () => void;
  onShowSkills?: () => void;
  onSwitchProfile?: () => void;
}

const WelcomeScreen = ({ 
  onStartGame, 
  multiplayerEnabled = true,
  playerName = 'Player 1',
  playerAvatar,
  onShowLeaderboard,
  onShowSkills,
  onSwitchProfile,
}: WelcomeScreenProps) => {
  const [player1Input, setPlayer1Input] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [playerMode, setPlayerMode] = useState<'select' | '1p' | '2p' | null>(null);

  const handleStart = () => {
    const p1 = player1Input.trim() || playerName;
    if (playerMode === '1p') {
      onStartGame(p1, null, true);
    } else {
      const p2 = player2Name.trim() || 'Player 2';
      onStartGame(p1, p2, false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4">
      <div className="game-card max-w-2xl w-full text-center slide-up">
        {/* Title with emoji animation */}
        <div className="mb-4 sm:mb-6">
          <span className="text-5xl sm:text-6xl emoji-bounce inline-block">🧠</span>
          <span className="text-5xl sm:text-6xl emoji-bounce inline-block" style={{ animationDelay: '0.2s' }}>❤️</span>
        </div>
        
        <h1 className="text-kid-2xl sm:text-kid-3xl md:text-kid-4xl font-black text-gradient-fun mb-2 sm:mb-3">
          Think & Feel
        </h1>
        <h2 className="text-kid-lg sm:text-kid-xl md:text-kid-2xl font-bold text-foreground mb-4 sm:mb-6">
          Challenge! 🌟
        </h2>

        {/* Player badge if logged in */}
        {playerAvatar && (
          <div className="mb-4 flex items-center justify-center gap-2">
            <span className="text-3xl">{playerAvatar}</span>
            <span className="font-bold text-kid-base">{playerName}</span>
            {onSwitchProfile && (
              <button
                onClick={onSwitchProfile}
                className="text-sm text-primary underline ml-2"
              >
                Switch
              </button>
            )}
          </div>
        )}
        
        <p className="text-kid-sm sm:text-kid-base text-muted-foreground mb-6 sm:mb-8 max-w-md mx-auto px-2">
          A fun game for smart thinkers! Answer questions about feelings and thinking to win points!
        </p>

        {!playerMode ? (
          <div className="space-y-4">
            <div className={`grid gap-3 sm:gap-4 ${multiplayerEnabled ? 'grid-cols-2' : ''}`}>
              <Button
                onClick={() => setPlayerMode('1p')}
                className="py-6 sm:py-8 px-4 sm:px-8 rounded-2xl sm:rounded-3xl bg-gradient-fun hover:opacity-90 transition-all hover:scale-105 shadow-kid-lg flex flex-col items-center gap-2"
              >
                <span className="text-3xl sm:text-4xl">🦁</span>
                <span className="text-kid-sm sm:text-kid-lg">1 Player</span>
              </Button>
              {multiplayerEnabled && (
                <Button
                  onClick={() => setPlayerMode('2p')}
                  className="py-6 sm:py-8 px-4 sm:px-8 rounded-2xl sm:rounded-3xl bg-gradient-calm hover:opacity-90 transition-all hover:scale-105 shadow-kid-lg flex flex-col items-center gap-2"
                >
                  <span className="text-3xl sm:text-4xl">🦁🦊</span>
                  <span className="text-kid-sm sm:text-kid-lg">2 Players</span>
                </Button>
              )}
            </div>

            {/* Quick access buttons */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 pt-4 border-t border-border mt-4">
              {onShowLeaderboard && (
                <Button
                  onClick={onShowLeaderboard}
                  variant="outline"
                  className="px-4 py-2 rounded-xl border-2 text-sm"
                >
                  🏆 Leaderboard
                </Button>
              )}
              {onShowSkills && (
                <Button
                  onClick={onShowSkills}
                  variant="outline"
                  className="px-4 py-2 rounded-xl border-2 text-sm"
                >
                  📊 My Skills
                </Button>
              )}
            </div>
          </div>
        ) : playerMode === '1p' ? (
          <div className="fade-in space-y-4 sm:space-y-6">
            <div className="space-y-2 max-w-sm mx-auto">
              <label className="player-badge player1 text-kid-sm">
                <span>🦁</span> Your Name
              </label>
              <input
                type="text"
                placeholder={playerName || "Enter name..."}
                value={player1Input}
                onChange={(e) => setPlayer1Input(e.target.value)}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 text-kid-sm sm:text-kid-base rounded-xl sm:rounded-2xl border-4 border-player1/30 focus:border-player1 outline-none transition-colors bg-background"
                maxLength={12}
              />
            </div>
            
            <Button
              onClick={handleStart}
              className="w-full text-kid-base sm:text-kid-lg py-6 sm:py-8 rounded-2xl sm:rounded-3xl bg-gradient-fun hover:opacity-90 transition-all hover:scale-105 shadow-kid-lg"
            >
              <span className="mr-3">🚀</span>
              Let's Play!
            </Button>
            
            <Button
              onClick={() => setPlayerMode(null)}
              variant="ghost"
              className="text-muted-foreground"
            >
              ← Back
            </Button>
          </div>
        ) : (
          <div className="fade-in space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="player-badge player1 text-kid-sm">
                  <span>🦁</span> Player 1
                </label>
                <input
                  type="text"
                  placeholder={playerName || "Enter name..."}
                  value={player1Input}
                  onChange={(e) => setPlayer1Input(e.target.value)}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 text-kid-sm sm:text-kid-base rounded-xl sm:rounded-2xl border-4 border-player1/30 focus:border-player1 outline-none transition-colors bg-background"
                  maxLength={12}
                />
              </div>
              
              <div className="space-y-2">
                <label className="player-badge player2 text-kid-sm">
                  <span>🦊</span> Player 2
                </label>
                <input
                  type="text"
                  placeholder="Enter name..."
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 text-kid-sm sm:text-kid-base rounded-xl sm:rounded-2xl border-4 border-player2/30 focus:border-player2 outline-none transition-colors bg-background"
                  maxLength={12}
                />
              </div>
            </div>
            
            <Button
              onClick={handleStart}
              className="w-full text-kid-base sm:text-kid-lg py-6 sm:py-8 rounded-2xl sm:rounded-3xl bg-gradient-fun hover:opacity-90 transition-all hover:scale-105 shadow-kid-lg"
            >
              <span className="mr-3">🚀</span>
              Let's Play!
            </Button>
            
            <Button
              onClick={() => setPlayerMode(null)}
              variant="ghost"
              className="text-muted-foreground"
            >
              ← Back
            </Button>
          </div>
        )}

        {/* Game features */}
        <div className="mt-8 sm:mt-10 grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div className="p-2 sm:p-4 bg-muted/50 rounded-xl sm:rounded-2xl">
            <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">🎯</div>
            <p className="text-xs sm:text-sm font-semibold text-muted-foreground">Quick Thinking</p>
          </div>
          <div className="p-2 sm:p-4 bg-muted/50 rounded-xl sm:rounded-2xl">
            <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">💝</div>
            <p className="text-xs sm:text-sm font-semibold text-muted-foreground">Feel & Care</p>
          </div>
          <div className="p-2 sm:p-4 bg-muted/50 rounded-xl sm:rounded-2xl">
            <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">🏆</div>
            <p className="text-xs sm:text-sm font-semibold text-muted-foreground">Win Points</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
