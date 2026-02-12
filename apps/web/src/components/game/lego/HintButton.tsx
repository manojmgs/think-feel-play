import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lightbulb, MousePointerClick, MessageCircle, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type HintMode = 'highlight' | 'autoPlace' | 'nudge';

interface HintButtonProps {
  onHint: (mode: HintMode) => void;
  hintsRemaining: number;
  totalHints: number;
  cooldownActive?: boolean;
}

const HintButton = ({ onHint, hintsRemaining, totalHints, cooldownActive = false }: HintButtonProps) => {
  const [currentMode, setCurrentMode] = useState<HintMode>('highlight');
  const [showMenu, setShowMenu] = useState(false);
  const [holding, setHolding] = useState(false);
  const [pulse, setPulse] = useState(false);

  // Auto-close menu after 5 seconds
  useEffect(() => {
    if (showMenu) {
      const timer = setTimeout(() => setShowMenu(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [showMenu]);

  // Initial pulse to draw attention if hints are available
  useEffect(() => {
    if (hintsRemaining > 0 && !cooldownActive) {
      const timer = setTimeout(() => setPulse(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [hintsRemaining, cooldownActive]);

  const cycleMode = () => {
      if (showMenu) {
          setShowMenu(false);
          return;
      }

    if (currentMode === 'highlight') setCurrentMode('autoPlace');
    else if (currentMode === 'autoPlace') setCurrentMode('nudge');
    else setCurrentMode('highlight');
  };

  const handleTap = () => {
    if (cooldownActive || hintsRemaining <= 0) return;

    // Execute current hint mode
    onHint(currentMode);
    setPulse(false);
  };

  const handleLongPress = () => {
    setShowMenu(true);
    setHolding(false);
  };

    // Simple long-press detection
    const handleTouchStart = () => {
        setHolding(true);
        const timer = setTimeout(() => {
            if(holding) handleLongPress();
        }, 600); // 600ms long press
        return () => clearTimeout(timer);
    }

  const getModeIcon = (mode: HintMode) => {
    switch (mode) {
      case 'highlight': return <MousePointerClick className="h-6 w-6" />;
      case 'autoPlace': return <Sparkles className="h-6 w-6" />;
      case 'nudge': return <MessageCircle className="h-6 w-6" />;
    }
  };

  const getModeLabel = (mode: HintMode) => {
    switch (mode) {
        case 'highlight': return 'Highlighter';
        case 'autoPlace': return 'Auto-Place';
        case 'nudge': return 'Tip';
    }
  }

  const getModeColor = (mode: HintMode) => {
      switch (mode) {
          case 'highlight': return 'bg-yellow-400 text-yellow-950 border-yellow-500';
          case 'autoPlace': return 'bg-purple-400 text-purple-950 border-purple-500';
          case 'nudge': return 'bg-blue-400 text-blue-950 border-blue-500';
      }
  }

  return (
    <div className="fixed bottom-24 right-4 z-50 flex flex-col items-end gap-2">
      {/* Hint Menu (Long Press) */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8, x: 20 }}
            className="mb-2 bg-white/95 backdrop-blur rounded-2xl shadow-xl border-2 border-purple-100 p-2 flex flex-col gap-2 min-w-[160px]"
          >
             <div className="text-xs font-bold text-center text-muted-foreground pb-1 border-b">
                 Pick a Hint Style
             </div>
             {(['highlight', 'autoPlace', 'nudge'] as HintMode[]).map(mode => (
                 <button
                    key={mode}
                    onClick={() => {
                        setCurrentMode(mode);
                        setShowMenu(false);
                    }}
                    className={`flex items-center gap-3 p-2 rounded-xl text-left transition-colors ${
                        currentMode === mode ? 'bg-purple-100 ring-1 ring-purple-300' : 'hover:bg-gray-100'
                    }`}
                 >
                     <div className={`p-1.5 rounded-full ${mode === 'highlight' ? 'bg-yellow-200 text-yellow-700' : mode === 'autoPlace' ? 'bg-purple-200 text-purple-700' : 'bg-blue-200 text-blue-700'}`}>
                        {mode === 'highlight' && <MousePointerClick className="h-4 w-4" />}
                        {mode === 'autoPlace' && <Sparkles className="h-4 w-4" />}
                        {mode === 'nudge' && <MessageCircle className="h-4 w-4" />}
                     </div>
                     <span className="text-sm font-medium text-foreground">{getModeLabel(mode)}</span>
                 </button>
             ))}
             <Button variant="ghost" size="sm" onClick={() => setShowMenu(false)} className="text-xs h-8">
                 <X className="h-3 w-3 mr-1" /> Close
             </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Button */}
      <div className="relative group">
         {/* Mode Cycler (Small secondary button) */}
         <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={cycleMode}
            className="absolute -top-3 -left-3 bg-white border border-gray-200 shadow-sm rounded-full p-1.5 z-10 text-gray-500 hover:text-purple-600"
            aria-label="Change hint mode"
         >
             <RotateIcon className="h-3 w-3" />
         </motion.button>

        <motion.button
            whileTap={{ scale: 0.95 }}
            animate={pulse ? { scale: [1, 1.05, 1], boxShadow: "0 0 15px rgba(250, 204, 21, 0.6)" } : {}}
            transition={pulse ? { repeat: Infinity, duration: 2 } : {}}
            onClick={handleTap}
            // onPointerDown={() => setHolding(true)}
            // onPointerUp={() => setHolding(false)}
            onContextMenu={(e) => { e.preventDefault(); handleLongPress(); }}
            disabled={hintsRemaining === 0 || cooldownActive}
            className={`
                relative h-16 w-16 rounded-full shadow-xl 
                flex items-center justify-center border-4 
                transition-all duration-300
                ${hintsRemaining === 0 ? 'bg-gray-200 border-gray-300 opacity-80' : getModeColor(currentMode)}
                ${cooldownActive ? 'opacity-50 cursor-wait' : ''}
            `}
        >
             {/* Cooldown Spinner */}
             {cooldownActive && (
                 <div className="absolute inset-0 rounded-full border-4 border-t-transparent border-white/50 animate-spin" />
             )}

             {hintsRemaining > 0 ? getModeIcon(currentMode) : <Lightbulb className="h-6 w-6 text-gray-400" />}

             {/* Badge */}
             {hintsRemaining > 0 && (
                 <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-white">
                     {hintsRemaining}
                 </div>
             )}
        </motion.button>

        {/* Label below */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-900/60 bg-white/80 backdrop-blur px-2 py-0.5 rounded-full">
                {hintsRemaining > 0 ? (cooldownActive ? 'Wait...' : getModeLabel(currentMode)) : 'No Hints'}
            </span>
        </div>
      </div>
    </div>
  );
};

const RotateIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
        <path d="M3 3v5h5" />
        <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
        <path d="M16 21h5v-5" />
    </svg>
)

export default HintButton;

