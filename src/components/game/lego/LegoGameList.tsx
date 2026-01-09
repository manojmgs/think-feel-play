import { motion } from 'framer-motion';
import { LegoCategory, LegoGame, getGamesByCategory } from '@/data/legoContent';
import { ChevronLeft, Play, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FloatingElements from '../FloatingElements';

interface LegoGameListProps {
  category: LegoCategory;
  onSelectGame: (game: LegoGame) => void;
  onBack: () => void;
}

const LegoGameList = ({ category, onSelectGame, onBack }: LegoGameListProps) => {
  const games = getGamesByCategory(category.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100 p-4 pb-24 overflow-y-auto">
      <FloatingElements />
      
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
        {games.map((game, index) => (
          <motion.button
            key={game.id}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
            whileTap={{ scale: game.available ? 0.95 : 1 }}
            onClick={() => game.available && onSelectGame(game)}
            disabled={!game.available}
            className={`
              relative w-full p-5 rounded-3xl shadow-lg 
              bg-gradient-to-br from-white to-purple-50
              border-2 border-purple-200
              ${game.available ? 'cursor-pointer hover:border-purple-400' : 'opacity-60 cursor-not-allowed'}
              transition-all duration-200
              min-h-[160px]
              touch-manipulation
            `}
            data-testid={`lego-game-${game.id}`}
          >
            <div className="flex items-start gap-4">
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
                <p className="text-xs text-muted-foreground">
                  {game.description}
                </p>
                
                {/* Level indicators */}
                <div className="flex gap-1 mt-3">
                  {game.levels.map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full bg-purple-300"
                    />
                  ))}
                  <span className="text-xs text-muted-foreground ml-1">
                    {game.levels.length} levels
                  </span>
                </div>
              </div>
              
              {/* Play Button */}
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
          </motion.button>
        ))}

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
