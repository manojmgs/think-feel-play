import { useState } from 'react';
import { motion } from 'framer-motion';
import { LegoCategory, LegoGame, getGamesByCategory, loadGameProgress } from '@/data/legoContent';
import { ChevronLeft, Play, Lock, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FloatingElements from '../FloatingElements';
import RevisitModal from './RevisitModal';

interface LegoGameListProps {
  category: LegoCategory;
  onSelectGame: (game: LegoGame, options?: { level?: number; viewOnly?: boolean }) => void;
  onBack: () => void;
}

const LegoGameList = ({ category, onSelectGame, onBack }: LegoGameListProps) => {
  const games = getGamesByCategory(category.id);
  const [revisitModalOpen, setRevisitModalOpen] = useState(false);
  const [selectedRevisit, setSelectedRevisit] = useState<{ game: LegoGame; level: number } | null>(null);

  const handleLevelClick = (e: React.MouseEvent, game: LegoGame, levelNum: number, status: 'completed' | 'current' | 'locked') => {
    e.stopPropagation(); // Prevent card click

    if (status === 'locked') return;

    if (status === 'current') {
      onSelectGame(game, { level: levelNum, viewOnly: false });
      return;
    }

    if (status === 'completed') {
      setSelectedRevisit({ game, level: levelNum });
      setRevisitModalOpen(true);
    }
  };

  const handleRevisitAction = (mode: 'view' | 'edit') => {
    if (!selectedRevisit) return;

    onSelectGame(selectedRevisit.game, {
      level: selectedRevisit.level,
      viewOnly: mode === 'view'
    });
    setRevisitModalOpen(false);
    setSelectedRevisit(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 p-4 pb-24 overflow-y-auto">
      <FloatingElements />
      
      <RevisitModal
        isOpen={revisitModalOpen}
        levelNumber={selectedRevisit?.level || 0}
        onClose={() => setRevisitModalOpen(false)}
        onView={() => handleRevisitAction('view')}
        onEdit={() => handleRevisitAction('edit')}
        allowEdit={false}
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 pt-4"
      >
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="absolute left-4 top-4 min-h-[48px] min-w-[48px]"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        
        <div className="text-5xl mb-2">{category.emoji}</div>
        <h1 className="text-3xl font-bold text-foreground mb-1">{category.name}</h1>
        <p className="text-muted-foreground text-lg">Choose what to build!</p>
      </motion.div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 gap-4 max-w-md mx-auto">
        {games.map((game, index) => {
          const progress = loadGameProgress(game.id);
          const currentLevel = progress?.freeBuildUnlocked ? game.levels.length + 1 : (progress?.currentLevel || 1);

          return (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
            className={`
              relative w-full p-5 rounded-3xl shadow-lg 
              bg-gradient-to-br from-white to-purple-50
              border-2 border-purple-200
              ${game.available ? 'hover:border-purple-400' : 'opacity-60'}
              transition-all duration-200
              min-h-[160px]
            `}
            data-testid={`lego-game-${game.id}`}
          >
            {/* Clickable Card Area for Main Action */}
            <div
                className={`absolute inset-0 z-0 ${game.available ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                onClick={() => game.available && onSelectGame(game)}
            />

            <div className="relative z-10 flex items-start gap-4 pointer-events-none">
              {/* Game Icon */}
              <div className="flex-shrink-0 w-20 h-20 rounded-2xl bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center shadow-md">
                <span className="text-4xl">{game.emoji}</span>
              </div>
              
              {/* Game Info */}
              <div className="flex-1 text-left">
                <h3 className="text-lg font-bold text-foreground leading-tight mb-1">
                  {game.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  {game.subtitle}
                </p>
                <p className="text-xs text-muted-foreground mb-2">
                  {game.description}
                </p>
                
                {/* Level indicators - Interactive! */}
                <div className="flex flex-wrap gap-2 mt-3 pointer-events-auto">
                  {game.levels.map((l) => {
                    let status: 'completed' | 'current' | 'locked' = 'locked';
                    if (l.level < currentLevel) status = 'completed';
                    if (l.level === currentLevel) status = 'current';

                    return (
                        <button
                          key={l.level}
                          onClick={(e) => handleLevelClick(e, game, l.level, status)}
                          className={`
                            w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                            ${status === 'completed' ? 'bg-green-500 text-white shadow-sm hover:scale-110' : ''}
                            ${status === 'current' ? 'bg-purple-500 text-white ring-2 ring-purple-300 shadow-md animate-pulse' : ''}
                            ${status === 'locked' ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : ''}
                          `}
                          disabled={status === 'locked'}
                        >
                          {status === 'completed' ? <Check className="h-4 w-4" /> : l.level}
                        </button>
                    );
                  })}

                  {/* Free Build Indicator */}
                  {progress?.freeBuildUnlocked && (
                      <div
                        className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center shadow-md"
                        title="Free Build Unlocked!"
                      >
                          <span className="text-lg">✨</span>
                      </div>
                  )}
                </div>
              </div>
              
              {/* Play Button (Visual Only, handled by card click) */}
              {game.available ? (
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg">
                  <Play className="h-6 w-6 text-white fill-white" />
                </div>
              ) : (
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center">
                  <Lock className="h-5 w-5 text-gray-500" />
                </div>
              )}
            </div>
          </motion.div>
        );
        })}

        {games.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            <span className="text-5xl mb-4 block">🏗️</span>
            <p>More games coming soon!</p>
          </div>
        )}
      </div>

      {/* Coming Soon Hint */}
      {games.length > 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-muted-foreground mt-8 text-sm"
        >
          More {category.name} builds coming soon! ✨
        </motion.p>
      )}
    </div>
  );
};

export default LegoGameList;
