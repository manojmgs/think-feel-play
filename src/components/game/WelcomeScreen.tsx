import { useState } from 'react';
import { Button } from '@/components/ui/button';
import FloatingElements from './FloatingElements';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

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
  const { t } = useLanguage();
  const { user, loginWithEmailOrPhone, logout } = useAuth();
  const [player1Input, setPlayer1Input] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [playerMode, setPlayerMode] = useState<'select' | '1p' | '2p' | null>(null);
  const [emailInput, setEmailInput] = useState(''); // This now stores email OR phone
  const [showEmailInput, setShowEmailInput] = useState(!user || user.role === 'anonymous');

  // If user has contact info, they are "logged in" for our purposes
  const isLoggedIn = user && user.emailOrPhone;

  const handleStart = () => {
    // Directly start single player game if mode is 1p, using existing profile name if input is empty or matches default
    const p1 = player1Input.trim() || playerName;

    if (playerMode === '1p') {
      onStartGame(playerName, null, true); // Always use profile name for 1p if available
    } else {
      const p2 = player2Name.trim() || 'Player 2';
      // For 2p, allow overriding p1 if they really typed something different, otherwise profile name
      const finalP1 = player1Input.trim() ? player1Input.trim() : playerName;
      onStartGame(finalP1, p2, false);
    }
  };

  const handleLogin = async () => {
    if (!emailInput) {
        toast({ title: "Input Required", description: "Please enter a valid email or phone number", variant: 'destructive'});
        return;
    }
    try {
        await loginWithEmailOrPhone(emailInput);
        toast({title: "Success", description: "Logged in successfully!"});
        setShowEmailInput(false);
    } catch (e: unknown) {
        const message = e instanceof Error ? e.message : String(e);
        toast({title: "Login Failed", description: message || "Could not log in with that input", variant: 'destructive'});
    }
  }

  const handleLogout = () => {
    logout();
    toast({ title: "Logged Out", description: "See you next time!" });
    // The ThinkFeelGame component will automatically detect the state change and show ContactWall
  }

  // Skip name input screen for 1p if we already have a profile
  const handleSet1Player = () => {
    // If we have a profile, just start immediately!
    if (playerName && playerName !== 'Player 1' && playerName !== 'Guest') {
        onStartGame(playerName, null, true);
    } else {
        setPlayerMode('1p');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-4 relative overflow-hidden">
      <FloatingElements 
        elements={['🧠', '❤️', '💡', '🎯', '⭐', '🌟', '✨']}
        count={10}
      />
      
      <div className="game-card max-w-2xl w-full text-center slide-up card-glow relative z-10">
        {/* Title with emoji animation */}
        <div className="mb-4 sm:mb-6 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-player1/20 to-secondary/20 blur-3xl -z-10" />
          <span className="text-5xl sm:text-6xl emoji-bounce inline-block">🧠</span>
          <span className="text-5xl sm:text-6xl emoji-bounce inline-block" style={{ animationDelay: '0.2s' }}>❤️</span>
        </div>
        
        <h1 className="text-kid-2xl sm:text-kid-3xl md:text-kid-4xl font-black text-gradient-fun mb-2 sm:mb-3">
          {t('thinkAndFeel')}
        </h1>
        <h2 className="text-kid-lg sm:text-kid-xl md:text-kid-2xl font-bold text-foreground mb-4 sm:mb-6">
          {t('challenge') || 'Challenge! 🌟'}
        </h2>

        {/* Player badge if logged in */}
        {playerAvatar && (
          <div className="mb-4 flex flex-col items-center justify-center gap-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-fun flex items-center justify-center shadow-kid pulse-glow">
                <span className="text-2xl">{playerAvatar}</span>
              </div>
              <span className="font-bold text-kid-base">{playerName}</span>
            </div>

            {onSwitchProfile && (
              <div className="flex gap-2 text-sm">
                <button
                  onClick={onSwitchProfile}
                  className="text-primary hover:underline"
                >
                  {t('common.switchProfile')} {/* Used translation key */}
                </button>
              </div>
            )}
          </div>
        )}
        
        <p className="text-kid-sm sm:text-kid-base text-muted-foreground mb-6 sm:mb-8 max-w-md mx-auto px-2">
          {t('game.description') || 'A fun game for smart thinkers! Answer questions about feelings and thinking to win points!'}
        </p>

        {/* --- User Status / Logout Section --- */}
        {isLoggedIn ? (
          <div className="mb-6 slide-up bg-muted/30 p-3 rounded-2xl border-2 border-primary/10 inline-block animate-in fade-in" style={{ animationDelay: '0.4s' }}>
             <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">
               Logged in as
             </div>
             <div className="font-bold text-primary mb-2">
               {user.emailOrPhone}
             </div>
             <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="h-8 text-xs border-destructive/50 text-destructive hover:bg-destructive/10"
             >
                Log Out
             </Button>
          </div>
        ) : showEmailInput ? (
          <div className="mb-6 slide-up" style={{ animationDelay: '0.4s' }}>
             {/* Fallback for manual login if somehow ContactWall was bypassed or specifically requested */}
            <div className="flex gap-2 max-w-sm mx-auto">
              <input
                type="text"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={t('common.emailPlaceholder') || "Enter Email or Phone"}
                className="flex-1 px-4 py-2 rounded-xl text-kid-base border-2 border-primary/20 bg-background"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                data-testid="login-email"
              />
              <Button onClick={handleLogin} variant="secondary" data-testid="login-submit">
                {t('common.login') || "Login"}
              </Button>
            </div>
          </div>
        ) : null}

        {/* Start Game Buttons */}
        {!playerMode ? (
          <div className="space-y-4">
            <div className={`grid gap-3 sm:gap-4 ${multiplayerEnabled ? 'grid-cols-2' : ''}`}>
              <Button
                onClick={handleSet1Player}
                className="py-6 sm:py-8 px-4 sm:px-8 rounded-2xl sm:rounded-3xl bg-gradient-fun hover:opacity-90 transition-all btn-bounce shadow-kid-lg flex flex-col items-center gap-2 stagger-item"
                style={{ animationDelay: '0.1s' }}
              >
                <span className="text-3xl sm:text-4xl">🦁</span>
                <span className="text-kid-sm sm:text-kid-lg">{t('game.onePlayer') || '1 Player'}</span>
              </Button>
              {multiplayerEnabled && (
                <Button
                  onClick={() => setPlayerMode('2p')}
                  className="py-6 sm:py-8 px-4 sm:px-8 rounded-2xl sm:rounded-3xl bg-gradient-calm hover:opacity-90 transition-all btn-bounce shadow-kid-lg flex flex-col items-center gap-2 stagger-item"
                  style={{ animationDelay: '0.2s' }}
                >
                  <span className="text-3xl sm:text-4xl">🦁🦊</span>
                  <span className="text-kid-sm sm:text-kid-lg">{t('game.twoPlayers') || '2 Players'}</span>
                </Button>
              )}
            </div>

            {/* Quick access buttons */}
            <div className="flex flex-wrap justify-center gap-2 sm:gap-3 pt-4 border-t border-border mt-4">
              {onShowLeaderboard && (
                <Button
                  onClick={onShowLeaderboard}
                  variant="outline"
                  className="px-4 py-3 rounded-xl border-2 text-sm btn-bounce"
                >
                  🏆 {t('game.leaderboard')}
                </Button>
              )}
              {onShowSkills && (
                <Button
                  onClick={onShowSkills}
                  variant="outline"
                  className="px-4 py-3 rounded-xl border-2 text-sm btn-bounce"
                >
                  📊 {t('game.skillAnalysis')}
                </Button>
              )}
            </div>
          </div>
        ) : playerMode === '1p' ? (
          <div className="fade-in space-y-4 sm:space-y-6">
            <div className="space-y-2 max-w-sm mx-auto">
              <label className="player-badge player1 text-kid-sm">
                <span>🦁</span> {t('game.yourName') || 'Your Name'}
              </label>
              <input
                type="text"
                placeholder={playerName || t('common.enterName')}
                value={player1Input}
                onChange={(e) => setPlayer1Input(e.target.value)}
                className="w-full px-4 sm:px-6 py-3 sm:py-4 text-kid-sm sm:text-kid-base rounded-xl sm:rounded-2xl border-4 border-player1/30 focus:border-player1 focus:ring-4 focus:ring-player1/20 outline-none transition-all bg-background"
                maxLength={12}
              />
            </div>
            
            <Button
              onClick={handleStart}
              className="w-full text-kid-base sm:text-kid-lg py-6 sm:py-8 rounded-2xl sm:rounded-3xl bg-gradient-fun hover:opacity-90 transition-all btn-bounce shadow-kid-lg"
            >
              <span className="mr-3 text-2xl">🚀</span>
              {t('common.letsGo')}
            </Button>

            <Button
              onClick={() => setPlayerMode(null)}
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
            >
              ← {t('common.back')}
            </Button>
          </div>
        ) : (
          <div className="fade-in space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="player-badge player1 text-kid-sm">
                  <span>🦁</span> {t('game.player1') || 'Player 1'}
                </label>
                <input
                  type="text"
                  placeholder={playerName || t('common.enterName')}
                  value={player1Input}
                  onChange={(e) => setPlayer1Input(e.target.value)}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 text-kid-sm sm:text-kid-base rounded-xl sm:rounded-2xl border-4 border-player1/30 focus:border-player1 focus:ring-4 focus:ring-player1/20 outline-none transition-all bg-background"
                  maxLength={12}
                />
              </div>
              
              <div className="space-y-2">
                <label className="player-badge player2 text-kid-sm">
                  <span>🦊</span> {t('game.player2') || 'Player 2'}
                </label>
                <input
                  type="text"
                  placeholder="Enter name..."
                  value={player2Name}
                  onChange={(e) => setPlayer2Name(e.target.value)}
                  className="w-full px-4 sm:px-6 py-3 sm:py-4 text-kid-sm sm:text-kid-base rounded-xl sm:rounded-2xl border-4 border-player2/30 focus:border-player2 focus:ring-4 focus:ring-player2/20 outline-none transition-all bg-background"
                  maxLength={12}
                />
              </div>
            </div>
            
            <Button
              onClick={handleStart}
              className="w-full text-kid-base sm:text-kid-lg py-6 sm:py-8 rounded-2xl sm:rounded-3xl bg-gradient-fun hover:opacity-90 transition-all btn-bounce shadow-kid-lg"
            >
              <span className="mr-3 text-2xl">🚀</span>
              {t('common.letsGo')}
            </Button>
            
            <Button
              onClick={() => setPlayerMode(null)}
              variant="ghost"
              className="text-muted-foreground hover:text-foreground"
            >
              ← {t('common.back')}
            </Button>
          </div>
        )}

        {/* Game features */}
        <div className="mt-8 sm:mt-10 grid grid-cols-3 gap-2 sm:gap-4 text-center">
          {[
            { icon: '🎯', text: t('game.quickThinking') || 'Quick Thinking', delay: 0.3 },
            { icon: '💝', text: t('game.feelAndCare') || 'Feel & Care', delay: 0.4 },
            { icon: '🏆', text: t('game.winPoints') || 'Win Points', delay: 0.5 },
          ].map((feature) => (
            <div 
              key={feature.text}
              className="p-2 sm:p-4 bg-muted/50 rounded-xl sm:rounded-2xl stagger-item card-glow"
              style={{ animationDelay: `${feature.delay}s` }}
            >
              <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{feature.icon}</div>
              <p className="text-xs sm:text-sm font-semibold text-muted-foreground">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
