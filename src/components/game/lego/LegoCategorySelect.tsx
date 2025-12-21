import { motion } from 'framer-motion';
import { legoCategories, LegoCategory } from '@/data/legoContent';
import { ChevronLeft, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FloatingElements from '../FloatingElements';

interface LegoCategorySelectProps {
  onSelectCategory: (category: LegoCategory) => void;
  onBack: () => void;
}

const LegoCategorySelect = ({ onSelectCategory, onBack }: LegoCategorySelectProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-orange-100 to-red-100 p-4 pb-24 overflow-y-auto">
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
        
        <div className="text-5xl mb-2">🧱</div>
        <h1 className="text-3xl font-bold text-foreground mb-1">LEGO Builder</h1>
        <p className="text-muted-foreground text-lg">Choose a world to build!</p>
      </motion.div>

      {/* Category Grid */}
      <div className="grid grid-cols-1 gap-4 max-w-md mx-auto">
        {legoCategories.map((category, index) => (
          <motion.button
            key={category.id}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: index * 0.1, type: 'spring', stiffness: 200 }}
            whileTap={{ scale: category.available ? 0.95 : 1 }}
            onClick={() => category.available && onSelectCategory(category)}
            disabled={!category.available}
            className={`
              relative w-full p-6 rounded-3xl shadow-lg 
              ${category.color}
              ${category.available ? 'cursor-pointer' : 'opacity-60 cursor-not-allowed'}
              transition-all duration-200
              min-h-[140px]
              touch-manipulation
            `}
          >
            {/* Glow effect */}
            {category.available && (
              <div className="absolute inset-0 rounded-3xl bg-white/20 animate-pulse" />
            )}
            
            <div className="relative z-10 flex flex-col items-center text-white">
              <span className="text-6xl mb-3 drop-shadow-lg">{category.emoji}</span>
              <h3 className="text-2xl font-bold mb-1">{category.name}</h3>
              <p className="text-sm opacity-90">{category.description}</p>
              
              {!category.available && (
                <div className="absolute top-2 right-2 bg-black/30 rounded-full p-2">
                  <Lock className="h-5 w-5" />
                </div>
              )}
            </div>
          </motion.button>
        ))}
      </div>

      {/* Coming Soon Hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-center text-muted-foreground mt-8 text-sm"
      >
        More worlds coming soon! 🚀
      </motion.p>
    </div>
  );
};

export default LegoCategorySelect;
