/**
 * ThinkingIslandHome - Child's Main Home Screen
 *
 * "Thinking Island" game world view with:
 * - Top bar: Avatar, XP, Trophies, Settings
 * - Recommendation banner
 * - Isometric game world map with bridges/paths
 * - Good Habits tracker
 * - Floating action button for next challenge
 * - Bottom navigation
 *
 * Part of Main App Architecture (PART 2)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useTheme } from '@/contexts/ThemeContext';
import { Settings, X, Zap, Trophy, Home, Target, BarChart3, Users, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { startGameSafe } from '@/services/gameStarter';

interface ThinkingIslandHomeProps {
  playerName: string;
  playerAvatar: string;
  xp: number;
  trophies: number;
  currentLevel: number;
  onPlayGame: (gameId: string) => void;
  onOpenGameLibrary: () => void;
  onOpenProgress: () => void;
  onOpenFriends?: () => void;
  onOpenSettings: () => void;
}

interface RecommendationBanner {
  title: string;
  description: string;
  gameId: string;
  emoji: string;
}

const SAMPLE_RECOMMENDATION: RecommendationBanner = {
  title: "You aced Santa!",
  description: "Try Tower of Hanoi to build stacking skills!",
  gameId: "tower-hanoi",
  emoji: "🗼",
};

interface HabitDay {
  day: string;
  completed: boolean;
}

const SAMPLE_HABIT: {
  title: string;
  reward: string;
  days: HabitDay[];
} = {
  title: "Focus Master",
  reward: "🌟 Golden Brain badge",
  days: [
    { day: 'M', completed: true },
    { day: 'T', completed: false },
    { day: 'W', completed: false },
    { day: 'T', completed: false },
    { day: 'F', completed: false },
  ],
};

interface Bridge {
  id: number;
  stars: number;
  completed: boolean;
  locked: boolean;
}

export function ThinkingIslandHome({
  playerName,
  playerAvatar,
  xp,
  trophies,
  currentLevel,
  onPlayGame,
  onOpenGameLibrary,
  onOpenProgress,
  onOpenFriends,
  onOpenSettings,
}: ThinkingIslandHomeProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const { ageGroup } = useTheme();

  const [showRecommendation, setShowRecommendation] = useState(true);
  const [activeNav, setActiveNav] = useState<'home' | 'games' | 'progress' | 'friends' | 'settings'>('home');

  const showFriends = ageGroup !== '3-5' && ageGroup !== '5-7'; // Only 8+ can see friends

  const bridges: Bridge[] = [
    { id: 1, stars: 3, completed: true, locked: false },
    { id: 2, stars: 2, completed: false, locked: false },
    { id: 3, stars: 0, completed: false, locked: true },
  ];

  const handleNavClick = (nav: typeof activeNav) => {
    feedbackClick();
    setActiveNav(nav);

    switch (nav) {
      case 'games':
        onOpenGameLibrary();
        break;
      case 'progress':
        onOpenProgress();
        break;
      case 'friends':
        onOpenFriends?.();
        break;
      case 'settings':
        onOpenSettings();
        break;
    }
  };

  const handlePlayRecommendation = () => {
    feedbackSuccess();
    const res = startGameSafe(SAMPLE_RECOMMENDATION.gameId);
    if (!res.allowed) {
      alert(res.message || 'Daily demo limit reached');
      return;
    }
    onPlayGame(SAMPLE_RECOMMENDATION.gameId);
  };

  const handleBridgeClick = (bridge: Bridge) => {
    if (!bridge.locked) {
      feedbackClick();
      const res = startGameSafe(`level-${bridge.id}`);
      if (!res.allowed) { alert(res.message || 'Daily demo limit reached'); return; }
      onPlayGame(`level-${bridge.id}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-sky-200 via-emerald-100 to-amber-100">
      {/* Top Bar */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between p-4 bg-card/80 backdrop-blur-sm shadow-sm"
      >
        {/* Player Info */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-2xl shadow-md">
            {playerAvatar}
          </div>
          <div>
            <p className="font-bold text-foreground">{playerName}</p>
            <p className="text-xs text-muted-foreground">Level {currentLevel}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Zap className="w-5 h-5 text-yellow-500" />
            <span className="font-bold text-foreground">{xp}</span>
          </div>
          <div className="flex items-center gap-1">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span className="font-bold text-foreground">{trophies}</span>
          </div>
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-full hover:bg-muted transition-colors"
          >
            <Settings className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
      </motion.header>

      {/* Recommendation Banner */}
      <AnimatePresence>
        {showRecommendation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mx-4 mt-4"
          >
            <div className="relative bg-gradient-to-r from-primary/20 to-secondary/20 rounded-2xl p-4 border-2 border-primary/30">
              <button
                onClick={() => setShowRecommendation(false)}
                className="absolute top-2 right-2 p-1 rounded-full hover:bg-white/50"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>

              <div className="flex items-center gap-4">
                <span className="text-4xl">{SAMPLE_RECOMMENDATION.emoji}</span>
                <div className="flex-1">
                  <p className="font-bold text-foreground">{SAMPLE_RECOMMENDATION.title}</p>
                  <p className="text-sm text-muted-foreground">{SAMPLE_RECOMMENDATION.description}</p>
                </div>
              </div>

              <Button
                onClick={handlePlayRecommendation}
                size="sm"
                className="mt-3 w-full"
              >
                ▶️ Play Now
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content - Island Map */}
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm"
        >
          {/* Section Title */}
          <h2 className="text-center text-xl font-black text-foreground mb-4 flex items-center justify-center gap-2">
            🏝️ Thinking Island
          </h2>

          {/* Island Map Card */}
          <div className="bg-card/90 backdrop-blur rounded-3xl p-6 shadow-xl">
            {/* Castle at top */}
            <motion.div
              className="text-center mb-4"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <span className="text-5xl">🏰</span>
              <p className="text-xs text-muted-foreground mt-1">
                {bridges[2].locked ? '(locked)' : 'The Castle'}
              </p>
            </motion.div>

            {/* Bridges/Levels */}
            <div className="flex flex-col items-center gap-2">
              {bridges.slice().reverse().map((bridge) => (
                <div key={bridge.id}>
                  <div className="w-1 h-4 bg-muted rounded-full mx-auto" />

                  <motion.button
                    onClick={() => handleBridgeClick(bridge)}
                    disabled={bridge.locked}
                    whileHover={!bridge.locked ? { scale: 1.05 } : {}}
                    whileTap={!bridge.locked ? { scale: 0.95 } : {}}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                      bridge.locked
                        ? 'opacity-50 cursor-not-allowed'
                        : bridge.completed
                        ? 'bg-green-100 border-2 border-green-300'
                        : 'bg-primary/10 border-2 border-primary/30 hover:border-primary'
                    }`}
                  >
                    <span className="text-2xl">🌉</span>
                    <div className="text-left">
                      <p className="text-sm font-bold">Bridge {bridge.id}</p>
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((star) => (
                          <span key={star} className={`text-xs ${star <= bridge.stars ? 'text-yellow-400' : 'text-gray-300'}`}>
                            ⭐
                          </span>
                        ))}
                        {bridge.completed && <span className="text-xs ml-1">✅</span>}
                      </div>
                    </div>
                  </motion.button>
                </div>
              ))}

              {/* Home Base */}
              <div className="w-1 h-4 bg-muted rounded-full" />
              <div className="flex items-center gap-2 px-4 py-3 bg-amber-100 rounded-xl border-2 border-amber-300">
                <span className="text-3xl">{playerAvatar}</span>
                <div>
                  <p className="text-sm font-bold">{playerName}</p>
                  <p className="text-xs text-muted-foreground">🏠 Home Base</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Good Habits Tracker */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full max-w-sm mt-6"
        >
          <div className="bg-card/90 backdrop-blur rounded-2xl p-4 shadow-lg">
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
              🌱 Good Habits Tracker
            </h3>

            <p className="text-sm text-muted-foreground mb-2">
              This Week: <span className="font-bold text-foreground">"{SAMPLE_HABIT.title}"</span>
            </p>

            <div className="flex justify-center gap-2 mb-3">
              {SAMPLE_HABIT.days.map((day, i) => (
                <div
                  key={i}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                    day.completed
                      ? 'bg-green-500 text-white'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {day.completed ? '✓' : day.day}
                </div>
              ))}
            </div>

            <p className="text-xs text-center text-muted-foreground">
              Reward: {SAMPLE_HABIT.reward}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Floating Action Button */}
      <motion.div
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: 'spring' }}
        className="fixed bottom-24 right-4"
      >
        <Button
          onClick={() => {
            const res = startGameSafe('next-challenge');
            if (!res.allowed) { alert(res.message || 'Daily demo limit reached'); return; }
            onPlayGame('next-challenge');
          }}
          size="lg"
          className="rounded-full w-16 h-16 shadow-lg bg-gradient-to-br from-primary to-secondary"
        >
          <Sparkles className="w-6 h-6" />
        </Button>
      </motion.div>

      {/* Bottom Navigation */}
      <nav className="bg-card border-t border-border px-4 py-2 safe-area-inset">
        <div className="flex justify-around items-center max-w-md mx-auto">
          {[
            { id: 'home' as const, icon: Home, label: 'Home' },
            { id: 'games' as const, icon: Target, label: 'Games' },
            { id: 'progress' as const, icon: BarChart3, label: 'Progress' },
            ...(showFriends ? [{ id: 'friends' as const, icon: Users, label: 'Friends' }] : []),
            { id: 'settings' as const, icon: Settings, label: 'Settings' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-colors ${
                activeNav === item.id
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <item.icon className="w-6 h-6" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

export default ThinkingIslandHome;
