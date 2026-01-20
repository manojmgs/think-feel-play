/**
 * GameLibrary - Categorized Game Menu
 *
 * Features:
 * - Filter tabs: All, Logic, Algo/DSA
 * - Categorized game sections with scrollable rows
 * - Featured challenge highlight card
 * - Game cards with emoji, title, difficulty
 *
 * Part of Main App Architecture (PART 2)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useTheme } from '@/contexts/ThemeContext';
import { ArrowLeft, Star, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GameLibraryProps {
  onBack: () => void;
  onSelectGame: (gameId: string) => void;
}

interface GameItem {
  id: string;
  name: string;
  emoji: string;
  category: GameCategory;
  difficulty: number; // 1-5
  timeMinutes: number;
  isNew?: boolean;
  isLocked?: boolean;
}

type GameCategory = 'algo' | 'logic' | 'critical' | 'habits';
type FilterType = 'all' | 'logic' | 'algo';

const GAME_CATEGORIES: Record<GameCategory, { name: string; emoji: string }> = {
  algo: { name: 'Algorithmic Adventures', emoji: '🚀' },
  logic: { name: 'Logic & Math', emoji: '🧩' },
  critical: { name: 'Critical Thinking & EQ', emoji: '🧠' },
  habits: { name: 'Good Habits', emoji: '🌱' },
};

const GAMES: GameItem[] = [
  // Algorithmic Adventures
  { id: 'santa', name: "Santa's Delivery", emoji: '🎅', category: 'algo', difficulty: 2, timeMinutes: 10 },
  { id: 'hanoi', name: 'Tower of Hanoi', emoji: '🗼', category: 'algo', difficulty: 3, timeMinutes: 15 },
  { id: 'tictactoe', name: 'Tic-Tac-Toe Pro', emoji: '❌', category: 'algo', difficulty: 2, timeMinutes: 5 },

  // Logic & Math
  { id: 'probability', name: 'Probability', emoji: '🎲', category: 'logic', difficulty: 2, timeMinutes: 8, isNew: true },
  { id: 'logic-detectives', name: 'Logic Detectives', emoji: '🔍', category: 'logic', difficulty: 3, timeMinutes: 12 },
  { id: 'sudoku', name: 'Sudoku', emoji: '🔢', category: 'logic', difficulty: 4, timeMinutes: 20 },

  // Critical Thinking & EQ
  { id: 'think-feel', name: 'Think & Feel', emoji: '🧠❤️', category: 'critical', difficulty: 2, timeMinutes: 10 },
  { id: 'perspective', name: 'Perspective Puzzles', emoji: '👁️', category: 'critical', difficulty: 3, timeMinutes: 15 },

  // Good Habits
  { id: 'focus-master', name: 'Focus Master', emoji: '🎯', category: 'habits', difficulty: 1, timeMinutes: 5 },
  { id: 'hydration', name: 'Water Champion', emoji: '💧', category: 'habits', difficulty: 1, timeMinutes: 2 },
];

const FEATURED_GAME: GameItem = GAMES[0]; // Santa's Delivery

export function GameLibrary({ onBack, onSelectGame }: GameLibraryProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const { ageGroup } = useTheme();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredGames = GAMES.filter(game => {
    if (filter === 'all') return true;
    if (filter === 'logic') return game.category === 'logic' || game.category === 'critical';
    if (filter === 'algo') return game.category === 'algo';
    return true;
  });

  const groupedGames = filteredGames.reduce((acc, game) => {
    if (!acc[game.category]) {
      acc[game.category] = [];
    }
    acc[game.category].push(game);
    return acc;
  }, {} as Record<GameCategory, GameItem[]>);

  const handleSelectGame = (gameId: string) => {
    feedbackSuccess();
    onSelectGame(gameId);
  };

  const handleFilterChange = (newFilter: FilterType) => {
    feedbackClick();
    setFilter(newFilter);
  };

  return (
    <div className="min-h-screen flex flex-col pb-safe">
      {/* Header */}
      <header className="flex items-center gap-4 p-4 bg-card border-b border-border">
        <button
          onClick={onBack}
          className="p-2 rounded-full hover:bg-muted transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-black text-foreground flex items-center gap-2">
          🎮 Game Library
        </h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { id: 'all' as const, label: 'All' },
            { id: 'logic' as const, label: 'Logic' },
            { id: 'algo' as const, label: 'Algo/DSA' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleFilterChange(tab.id)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all ${
                filter === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Featured Challenge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="bg-gradient-to-br from-primary/20 via-secondary/20 to-accent/20 rounded-3xl p-5 border-2 border-primary/30 shadow-lg">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs font-bold text-primary uppercase">Featured Challenge</span>
            </div>

            <div className="flex items-start gap-4">
              <motion.span
                className="text-5xl"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {FEATURED_GAME.emoji}
              </motion.span>
              <div className="flex-1">
                <h2 className="text-xl font-black text-foreground">
                  {FEATURED_GAME.name}
                </h2>
                <p className="text-sm text-muted-foreground mb-3">
                  Help Santa plan the best route!
                </p>

                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3" />
                    Difficulty: {'●'.repeat(FEATURED_GAME.difficulty)}{'○'.repeat(5 - FEATURED_GAME.difficulty)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    ~{FEATURED_GAME.timeMinutes} min
                  </span>
                </div>

                <Button
                  onClick={() => handleSelectGame(FEATURED_GAME.id)}
                  className="w-full"
                >
                  🎮 Play Now!
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Game Categories */}
        {Object.entries(groupedGames).map(([category, games], categoryIndex) => {
          const categoryInfo = GAME_CATEGORIES[category as GameCategory];

          return (
            <motion.section
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * categoryIndex }}
              className="mb-6"
            >
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                {categoryInfo.emoji} {categoryInfo.name}
              </h3>

              {/* Horizontal scrollable row */}
              <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
                {games.map((game, index) => (
                  <motion.button
                    key={game.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.05 * index }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleSelectGame(game.id)}
                    disabled={game.isLocked}
                    className={`relative flex-shrink-0 w-24 p-4 rounded-2xl border-2 transition-all ${
                      game.isLocked
                        ? 'bg-muted border-muted opacity-60'
                        : 'bg-card border-border hover:border-primary shadow-sm hover:shadow-md'
                    }`}
                  >
                    {/* New badge */}
                    {game.isNew && (
                      <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-0.5 rounded-full">
                        NEW
                      </span>
                    )}

                    <span className="text-3xl block mb-2">{game.emoji}</span>
                    <span className="text-xs font-bold text-foreground block truncate">
                      {game.name}
                    </span>

                    {/* Difficulty dots */}
                    <div className="flex justify-center gap-0.5 mt-1">
                      {[1, 2, 3, 4, 5].map((dot) => (
                        <span
                          key={dot}
                          className={`w-1.5 h-1.5 rounded-full ${
                            dot <= game.difficulty ? 'bg-primary' : 'bg-muted'
                          }`}
                        />
                      ))}
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.section>
          );
        })}
      </div>
    </div>
  );
}

export default GameLibrary;
