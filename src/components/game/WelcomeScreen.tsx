import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface WelcomeScreenProps {
  onStartGame: (player1Name: string, player2Name: string) => void;
}

const WelcomeScreen = ({ onStartGame }: WelcomeScreenProps) => {
  const [player1Name, setPlayer1Name] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [showPlayers, setShowPlayers] = useState(false);

  const handleStart = () => {
    const p1 = player1Name.trim() || 'Player 1';
    const p2 = player2Name.trim() || 'Player 2';
    onStartGame(p1, p2);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="game-card max-w-2xl w-full text-center slide-up">
        {/* Title with emoji animation */}
        <div className="mb-6">
          <span className="text-6xl emoji-bounce inline-block">🧠</span>
          <span className="text-6xl emoji-bounce inline-block" style={{ animationDelay: '0.2s' }}>❤️</span>
        </div>
        
        <h1 className="text-kid-3xl md:text-kid-4xl font-black text-gradient-fun mb-3">
          Think & Feel
        </h1>
        <h2 className="text-kid-xl md:text-kid-2xl font-bold text-foreground mb-6">
          Challenge! 🌟
        </h2>
        
        <p className="text-kid-base text-muted-foreground mb-8 max-w-md mx-auto">
          A fun game for 2 players! Answer questions about feelings and smart thinking to win points!
        </p>

        {!showPlayers ? (
          <Button
            onClick={() => setShowPlayers(true)}
            className="text-kid-lg py-8 px-12 rounded-3xl bg-gradient-fun hover:opacity-90 transition-all hover:scale-105 shadow-kid-lg"
          >
            <span className="mr-3">🎮</span>
            Start Playing!
          </Button>
        ) : (
          <div className="fade-in space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="player-badge player1 text-kid-sm">
                  <span>🦁</span> Player 1
                </label>
                <input
                  type="text"
                  placeholder="Enter name..."
                  value={player1Name}
                  onChange={(e) => setPlayer1Name(e.target.value)}
                  className="w-full px-6 py-4 text-kid-base rounded-2xl border-4 border-player1/30 focus:border-player1 outline-none transition-colors bg-background"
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
                  className="w-full px-6 py-4 text-kid-base rounded-2xl border-4 border-player2/30 focus:border-player2 outline-none transition-colors bg-background"
                  maxLength={12}
                />
              </div>
            </div>
            
            <Button
              onClick={handleStart}
              className="w-full text-kid-lg py-8 rounded-3xl bg-gradient-fun hover:opacity-90 transition-all hover:scale-105 shadow-kid-lg"
            >
              <span className="mr-3">🚀</span>
              Let's Play!
            </Button>
          </div>
        )}

        {/* Game features */}
        <div className="mt-10 grid grid-cols-3 gap-4 text-center">
          <div className="p-4 bg-muted/50 rounded-2xl">
            <div className="text-3xl mb-2">🎯</div>
            <p className="text-sm font-semibold text-muted-foreground">Quick Thinking</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-2xl">
            <div className="text-3xl mb-2">💝</div>
            <p className="text-sm font-semibold text-muted-foreground">Feel & Care</p>
          </div>
          <div className="p-4 bg-muted/50 rounded-2xl">
            <div className="text-3xl mb-2">🏆</div>
            <p className="text-sm font-semibold text-muted-foreground">Win Points</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
