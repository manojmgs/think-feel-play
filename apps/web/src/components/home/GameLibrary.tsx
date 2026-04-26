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

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { ArrowLeft, Star, Clock, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { isValidGameId } from '@/config/skillsConfig';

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
  isComingSoon?: boolean;
}

type GameCategory = 'eq' | 'logic' | 'language' | 'strategy' | 'creativity' | 'executive' | 'coming-soon';
type FilterType = 'all' | 'logic' | 'algo';

const GAME_CATEGORIES: Record<GameCategory, { name: string; emoji: string }> = {
  eq: { name: 'Emotional Intelligence', emoji: '❤️' },
  logic: { name: 'Logic & Reasoning', emoji: '🧩' },
  language: { name: 'Language & Learning', emoji: '📚' },
  strategy: { name: 'Strategy & Planning', emoji: '🎯' },
  creativity: { name: 'Creativity', emoji: '💡' },
  executive: { name: 'Executive Function', emoji: '🎯' },
  'coming-soon': { name: 'Coming Soon', emoji: '🚀' },
};

// Build GAMES list using canonical IDs where possible and mark others as coming soon
const GAMES: GameItem[] = [
  // Strategy
  { id: 'santa-delivery', name: "Santa's Delivery", emoji: '🎅', category: 'strategy', difficulty: 2, timeMinutes: 10 },
  // Logic
  { id: 'tower-of-hanoi', name: 'Tower of Hanoi', emoji: '🗼', category: 'logic', difficulty: 3, timeMinutes: 15 },
  { id: 'logic-detectives', name: 'Logic Detectives', emoji: '🔍', category: 'logic', difficulty: 3, timeMinutes: 12 },
  { id: 'logic-puzzle', name: 'Logic Puzzles', emoji: '🧩', category: 'logic', difficulty: 3, timeMinutes: 12 },
  { id: 'pattern-recognition', name: 'Pattern Master', emoji: '🔢', category: 'logic', difficulty: 3, timeMinutes: 10 },
  { id: 'spanish-sudoku', name: 'Language Sudoku', emoji: '🌍', category: 'language', difficulty: 4, timeMinutes: 20 },
  { id: 'language-games', name: 'Language Games', emoji: '📚', category: 'language', difficulty: 2, timeMinutes: 15 },
  { id: 'clock-quest', name: 'Hora Española', emoji: '🕐', category: 'language', difficulty: 3, timeMinutes: 12, isNew: true },
  // EQ
  { id: 'think-feel', name: 'Think & Feel', emoji: '❤️', category: 'eq', difficulty: 2, timeMinutes: 10 },
  { id: 'eq-scenario', name: 'Emotion Scenarios', emoji: '🎭', category: 'eq', difficulty: 2, timeMinutes: 12 },
  // Creativity
  { id: 'creative-lab', name: 'Creative Lab', emoji: '💡', category: 'creativity', difficulty: 2, timeMinutes: 10, isNew: true },
  // Executive Function
  { id: 'focus-arena', name: 'Focus Arena', emoji: '🎯', category: 'executive', difficulty: 2, timeMinutes: 10, isNew: true },
  // Coming Soon (existing short/old IDs kept but marked)
  { id: 'probability', name: 'Probability', emoji: '🎲', category: 'coming-soon', difficulty: 2, timeMinutes: 8, isComingSoon: true },
  { id: 'tictactoe', name: 'Tic-Tac-Toe Pro', emoji: '❌', category: 'coming-soon', difficulty: 2, timeMinutes: 5, isComingSoon: true },
  { id: 'perspective', name: 'Perspective Puzzles', emoji: '👁️', category: 'coming-soon', difficulty: 3, timeMinutes: 15, isComingSoon: true },
  { id: 'focus-master', name: 'Focus Master', emoji: '🎯', category: 'coming-soon', difficulty: 1, timeMinutes: 5, isComingSoon: true },
  { id: 'hydration', name: 'Water Champion', emoji: '💧', category: 'coming-soon', difficulty: 1, timeMinutes: 2, isComingSoon: true },
];

const FEATURED_GAME: GameItem = GAMES[0]; // Santa's Delivery

export function GameLibrary({ onBack, onSelectGame }: GameLibraryProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [filter, setFilter] = useState<FilterType>('all');
  type ActiveSettings = { allowedGames?: string[] } | null;
  const [activeSettings, setActiveSettings] = useState<ActiveSettings>(null);

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem('pequemente_active_child_settings');
        if (raw) {
          const parsed = JSON.parse(raw) as { allowedGames?: string[]; allowedCategories?: string[] };

          // migrate old allowedCategories -> allowedGames if present
          if (parsed.allowedCategories && !parsed.allowedGames) {
            parsed.allowedGames = parsed.allowedCategories;
            // Type-safe delete: create new object without allowedCategories
            const { allowedCategories: _legacy, ...rest } = parsed;
            Object.assign(parsed, rest);
          }

          // Canonicalize: drop unknown IDs so stale storage doesn't block or mis-filter
          if (Array.isArray(parsed.allowedGames) && parsed.allowedGames.length > 0) {
            parsed.allowedGames = parsed.allowedGames.filter((id) => isValidGameId(id));
          }

          setActiveSettings(parsed as ActiveSettings);
        } else setActiveSettings(null);
      } catch (e) {
        console.warn('Failed to read active child settings', e);
        setActiveSettings(null);
      }
    };

    load();

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'pequemente_active_child_settings') load();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const filteredGames = GAMES.filter(game => {
    // Coming soon games are always shown (we'll render them in a separate section)
    if (game.isComingSoon) return true;

    // First apply filter tabs
    if (filter === 'logic' && game.category !== 'logic') return false;
    if (filter === 'algo' && game.category !== 'strategy') return false;

    // If active settings exist, enforce allowedGames - empty/undefined => all allowed
    const allowed: string[] = activeSettings?.allowedGames || [];
    if (!allowed || allowed.length === 0) return true;

    // Direct ID check - no mapping
    return allowed.includes(game.id);
  });

  const comingSoonGames = GAMES.filter(g => g.isComingSoon);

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
                    disabled={game.isLocked || game.isComingSoon || (activeSettings?.allowedGames?.length > 0 && !activeSettings.allowedGames.includes(game.id))}
                    className={`relative flex-shrink-0 w-24 p-4 rounded-2xl border-2 transition-all ${
                      (game.isLocked || game.isComingSoon || (activeSettings?.allowedGames?.length > 0 && !activeSettings.allowedGames.includes(game.id)))
                        ? 'bg-muted border-muted opacity-60 cursor-not-allowed'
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

                    {/* Locked overlay if not allowed by parent settings */}
                    { (activeSettings && (activeSettings.allowedGames?.length>0 && !activeSettings.allowedGames.includes(game.id))) && (
                      <span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Locked</span>
                    ) }
                    {/* No difficulty restrictions - system adapts automatically */}
                  </motion.button>
                ))}
              </div>
            </motion.section>
          );
        })}

        {/* Coming Soon Section */}
        {comingSoonGames.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <h3 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
              🚀 Coming Soon
            </h3>

            <div className="grid grid-cols-2 gap-4">
              {comingSoonGames.map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.05 * index }}
                  className="p-4 rounded-2xl border-2 bg-muted border-muted/80"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-3xl">{game.emoji}</span>
                    <div className="flex-1">
                      <span className="text-xs font-bold text-foreground block truncate">
                        {game.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-1">
                    {/* Difficulty dots */}
                    {[1, 2, 3, 4, 5].map((dot) => (
                      <span
                        key={dot}
                        className={`w-1.5 h-1.5 rounded-full ${
                          dot <= game.difficulty ? 'bg-primary' : 'bg-muted'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-muted-foreground mt-2">
                    This game is coming soon! Stay tuned.
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}

export default GameLibrary;
