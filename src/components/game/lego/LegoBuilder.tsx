import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { LegoGame, LegoBlock, canPlaceBlock, saveGameProgress, loadGameProgress, GameProgress } from '@/data/legoContent';
import { Volume2, VolumeX, RotateCcw, Check, Sparkles, Home, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import Confetti from '../Confetti';
import UnderwaterBubbles from './UnderwaterBubbles';

interface PlacedBlock {
  block: LegoBlock;
  x: number;
  y: number;
}

interface LegoBuilderProps {
  game: LegoGame;
  onComplete: () => void;
  onQuit: () => void;
}

const ExitButton = ({ onConfirm }: { onConfirm: () => void }) => {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const startHold = () => {
    setHolding(true);
    let p = 0;
    intervalRef.current = setInterval(() => {
      p += 2; // ~3 seconds to reach 100 (50 * 60ms = 3000ms)
      setProgress(p);
      if (p >= 100) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        onConfirm();
      }
    }, 60);
  };

  const endHold = () => {
    setHolding(false);
    setProgress(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  return (
    <div
        className="relative flex items-center justify-center min-h-[48px] min-w-[48px] cursor-pointer touch-none"
        onPointerDown={startHold}
        onPointerUp={endHold}
        onPointerLeave={endHold}
        onContextMenu={(e) => e.preventDefault()}
    >
        {/* Progress Ring */}
        {holding && (
             <svg className="absolute w-full h-full p-1" viewBox="0 0 40 40">
               <circle cx="20" cy="20" r="18" fill="none" stroke="#e5e7eb" strokeWidth="4" />
               <circle
                  cx="20" cy="20" r="18" fill="none" stroke="#ef4444" strokeWidth="4"
                  strokeDasharray="113"
                  strokeDashoffset={113 - (113 * progress) / 100}
                  transform="rotate(-90 20 20)"
               />
             </svg>
        )}
        <Home className={`h-6 w-6 transition-colors ${holding ? 'text-red-500' : 'text-gray-600'}`} />
    </div>
  );
};

const LegoBuilder = ({ game, onComplete, onQuit }: LegoBuilderProps) => {
  const [currentLevel, setCurrentLevel] = useState(1);
  const [placedBlocks, setPlacedBlocks] = useState<PlacedBlock[]>([]);
  const [availableBlocks, setAvailableBlocks] = useState<LegoBlock[]>([]);
  const [draggingBlock, setDraggingBlock] = useState<LegoBlock | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<LegoBlock | null>(null);
  const [levelComplete, setLevelComplete] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isFreeBuild, setIsFreeBuild] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [shakeBlockId, setShakeBlockId] = useState<string | null>(null);
  const [highlightPositions, setHighlightPositions] = useState<{ x: number; y: number }[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  
  const gridRef = useRef<HTMLDivElement>(null);
  const { playCorrect, playVictory, playPop, playMagic } = useSoundEffects();

  const level = game.levels.find(l => l.level === currentLevel);
  const cellSize = Math.min(40, (window.innerWidth - 32) / game.gridWidth);

  // --- Auto-Tester Hook ---
  useEffect(() => {
    const debug = new URLSearchParams(window.location.search).get('debug') === 'true';
    if (!debug || levelComplete || !level || isFreeBuild) return;

    const timer = setTimeout(() => {
      // Find next required block
      const placedIds = placedBlocks.map(p => p.block.id);
      const available = level.blocks.filter(b => !placedIds.includes(b.id));
      const next = available.sort((a, b) => (a.order || 999) - (b.order || 999))[0];

      if (next) {
         // Verify dependencies first
         const canPlace = !next.requiredBlocks?.some(req => !placedIds.includes(req));
         if (canPlace) {
             const target = next.validPositions[0];
             setPlacedBlocks(prev => [...prev, { block: next, x: target.x, y: target.y }]);
             setAvailableBlocks(prev => prev.filter(b => b.id !== next.id));
             playCorrect();
             if ((placedBlocks.length + 1) % 2 === 0) playPop();
         }
      }
    }, 1500); // Fast-forward every 1.5s

    return () => clearTimeout(timer);
  }, [placedBlocks, level, levelComplete, isFreeBuild, playCorrect, playPop]);


  // Load saved progress on mount
  useEffect(() => {
    const saved = loadGameProgress(game.id);
    if (saved) {
      setCurrentLevel(saved.currentLevel);
      setIsFreeBuild(saved.freeBuildUnlocked);
      // Restore placed blocks from all completed levels
      const allBlocks = game.levels.flatMap(l => l.blocks);
      const restored: PlacedBlock[] = saved.placedBlocks
        .map(p => {
          const block = allBlocks.find(b => b.id === p.id);
          return block ? { block, x: p.x, y: p.y } : null;
        })
        .filter(Boolean) as PlacedBlock[];
      setPlacedBlocks(restored);
    }
  }, [game.id, game.levels]);

  // Initialize level blocks
  useEffect(() => {
    if (isFreeBuild) {
      const allBlocks = game.levels.flatMap(l => l.blocks);
      const placedIds = placedBlocks.map(p => p.block.id);
      setAvailableBlocks(allBlocks.filter(b => !placedIds.includes(b.id)));
    } else if (level) {
      const placedIds = placedBlocks.map(p => p.block.id);
      setAvailableBlocks(level.blocks.filter(b => !placedIds.includes(b.id)));
    }
  }, [currentLevel, level, isFreeBuild, game.levels, placedBlocks]);

  // Save progress when state changes
  const saveProgress = useCallback(() => {
    const progress: GameProgress = {
      gameId: game.id,
      currentLevel,
      completedLevels: Array.from({ length: currentLevel - 1 }, (_, i) => i + 1),
      placedBlocks: placedBlocks.map(p => ({ id: p.block.id, x: p.x, y: p.y })),
      freeBuildUnlocked: isFreeBuild,
      lastPlayed: new Date().toISOString(),
    };
    saveGameProgress(progress);
  }, [game.id, currentLevel, placedBlocks, isFreeBuild]);

  useEffect(() => {
    saveProgress();
  }, [saveProgress]);

  // Check if level is complete
  const checkLevelComplete = useCallback(() => {
    if (isFreeBuild || !level) return false;
    
    return level.blocks.every(block => {
      const placed = placedBlocks.find(p => p.block.id === block.id);
      if (!placed) return false;
      
      // Check if placed in a valid position
      return block.validPositions.some(
        pos => pos.x === placed.x && pos.y === placed.y
      );
    });
  }, [level, placedBlocks, isFreeBuild]);

  useEffect(() => {
    if (checkLevelComplete() && !levelComplete && level) {
      setLevelComplete(true);
      playMagic(); // Magic sound on complete

      setTimeout(() => {
        if (currentLevel >= game.levels.length) {
          setShowCelebration(true);
          playVictory();
        }
      }, 500);
    }
  }, [placedBlocks, checkLevelComplete, levelComplete, currentLevel, game.levels.length, playMagic, playVictory, level]);

  const showFeedback = (message: string) => {
    setFeedbackMessage(message);
    setTimeout(() => setFeedbackMessage(null), 1500);
  };

  const handlePlaceBlock = (block: LegoBlock, gridX: number, gridY: number) => {
    // Check for overlap with existing blocks
    const existingBlockIndex = placedBlocks.findIndex(placed => {
      const overlapX = gridX < placed.x + placed.block.width && gridX + block.width > placed.x;
      const overlapY = gridY < placed.y + placed.block.height && gridY + block.height > placed.y;
      return overlapX && overlapY;
    });

    if (existingBlockIndex >= 0) {
      // Level 5 "Swap" Logic (Decoration replacement)
      if (currentLevel === 5) {
        const existing = placedBlocks[existingBlockIndex];
        // Only swap if it's a decoration/character replacing another
        // For simplicity in this iteration, we allow the swap if it's Level 5
        const newPlaced = [...placedBlocks];
        newPlaced.splice(existingBlockIndex, 1, { block: block, x: gridX, y: gridY });
        setPlacedBlocks(newPlaced);
        setAvailableBlocks(prev => [...prev.filter(b => b.id !== block.id), existing.block]);

        playCorrect();
        if (navigator.vibrate) navigator.vibrate(20);
        return true;
      }

      // Standard blockage
      setShakeBlockId(block.id);
      setTimeout(() => setShakeBlockId(null), 500);
      return false;
    }

    // Free build mode: allow any position
    if (isFreeBuild) {
      setPlacedBlocks(prev => [...prev, { block: block, x: gridX, y: gridY }]);
      setAvailableBlocks(prev => prev.filter(b => b.id !== block.id));
      playCorrect();
      if (navigator.vibrate) navigator.vibrate(20);
      return true;
    }

    // Validate placement
    const placedBlockIds = placedBlocks.map(p => ({ id: p.block.id, x: p.x, y: p.y }));
    const validation = canPlaceBlock(block, gridX, gridY, placedBlockIds);

    if (validation.valid) {
      // Correct placement!
      setPlacedBlocks(prev => [...prev, { block: block, x: gridX, y: gridY }]);
      setAvailableBlocks(prev => prev.filter(b => b.id !== block.id));

      playCorrect();
      if (navigator.vibrate) navigator.vibrate(20);

      // Micro-reward: Bubble pop every 2nd brick placed
      if ((placedBlocks.length + 1) % 2 === 0) {
        playPop();
      }

      showFeedback('✨ Perfect!');
      return true;
    } else {
      // Wrong placement - gentle shake, no sound, spring back
      setShakeBlockId(block.id);
      setTimeout(() => setShakeBlockId(null), 500);
      
      // Optional: Gentle hint text, but no negative sound
      if (validation.reason === 'missing_required') {
        showFeedback('🧱 Build lower parts first!');
      }
      return false;
    }
  };

  const handleDragStart = (block: LegoBlock) => {
    setDraggingBlock(block);
    setSelectedBlock(block); // Also select it for consistency
    // Show valid positions for this block
    if (!isFreeBuild) {
      setHighlightPositions(block.validPositions);
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!draggingBlock || !gridRef.current) {
      setDraggingBlock(null);
      setHighlightPositions([]);
      return;
    }

    const gridRect = gridRef.current.getBoundingClientRect();
    const dropX = info.point.x - gridRect.left;
    const dropY = info.point.y - gridRect.top;

    // Calculate grid position
    const gridX = Math.floor(dropX / cellSize);
    const gridY = Math.floor(dropY / cellSize);

    // Check if within grid bounds
    const inBounds = (
      gridX >= 0 &&
      gridX + draggingBlock.width <= game.gridWidth &&
      gridY >= 0 &&
      gridY + draggingBlock.height <= game.gridHeight
    );

    if (inBounds) {
        handlePlaceBlock(draggingBlock, gridX, gridY);
    }

    setDraggingBlock(null);
    setSelectedBlock(null); // Clear selection too
    setHighlightPositions([]);
  };

  const handleBlockClick = (block: LegoBlock) => {
    if (selectedBlock?.id === block.id) {
        setSelectedBlock(null);
        setHighlightPositions([]);
    } else {
        setSelectedBlock(block);
        if(!isFreeBuild) {
            setHighlightPositions(block.validPositions);
        }
        playPop(); // Feedback sound
    }
  };

  const handleGridClick = (e: React.MouseEvent) => {
    if (!selectedBlock || !gridRef.current) return;

    const gridRect = gridRef.current.getBoundingClientRect();
    const clickX = e.clientX - gridRect.left;
    const clickY = e.clientY - gridRect.top;

    const gridX = Math.floor(clickX / cellSize);
    const gridY = Math.floor(clickY / cellSize);

    // Check bounds
    if (
      gridX >= 0 &&
      gridX + selectedBlock.width <= game.gridWidth &&
      gridY >= 0 &&
      gridY + selectedBlock.height <= game.gridHeight
    ) {
        if (handlePlaceBlock(selectedBlock, gridX, gridY)) {
            setSelectedBlock(null);
            setHighlightPositions([]);
        }
    }
  };

  const handleHelp = () => {
    if (isFreeBuild || availableBlocks.length === 0) return;

    // Find the next block that CAN be placed
    const sortedBlocks = [...availableBlocks].sort((a, b) => (a.order || 999) - (b.order || 999));

    for (const block of sortedBlocks) {
        const placedBlockData = placedBlocks.map(p => ({ id: p.block.id, x: p.x, y: p.y }));
        // Using validPositions as hint source
        for (const pos of block.validPositions) {
             const validation = canPlaceBlock(block, pos.x, pos.y, placedBlockData);
             if (validation.valid) {
                 // Found a placeable block!
                 // Auto place it
                 handlePlaceBlock(block, pos.x, pos.y);
                 showFeedback("💡 Here you go!");
                 return;
             }
        }
    }

    showFeedback("🔒 No moves yet!");
  }

  const handleRemoveBlock = (blockId: string) => {
    // Only allow removing blocks from current level or free build
    const block = placedBlocks.find(p => p.block.id === blockId);
    if (!block) return;
    
    if (!isFreeBuild && block.block.level !== currentLevel) {
      showFeedback('🔒 Can\'t remove!');
      return;
    }

    // Check if any other block depends on this one
    const dependentBlocks = placedBlocks.filter(p => 
      p.block.requiredBlocks?.includes(blockId)
    );
    
    if (dependentBlocks.length > 0 && !isFreeBuild) {
      showFeedback('⚠️ Remove top blocks first!');
      return;
    }

    setPlacedBlocks(prev => prev.filter(p => p.block.id !== blockId));
    setAvailableBlocks(prev => [...prev, block.block]);
    setLevelComplete(false);
  };

  const handleNextLevel = () => {
    if (currentLevel < game.levels.length) {
      setCurrentLevel(prev => prev + 1);
      setLevelComplete(false);
    } else {
      setIsFreeBuild(true);
      setLevelComplete(false);
    }
  };

  const handleReset = () => {
    if (isFreeBuild) {
      setPlacedBlocks([]);
      const allBlocks = game.levels.flatMap(l => l.blocks);
      setAvailableBlocks(allBlocks);
    } else if (level) {
      // Only reset current level blocks
      const currentLevelBlockIds = level.blocks.map(b => b.id);
      const blocksToReturn = placedBlocks.filter(p => currentLevelBlockIds.includes(p.block.id));
      setPlacedBlocks(prev => prev.filter(p => !currentLevelBlockIds.includes(p.block.id)));
      setAvailableBlocks(blocksToReturn.map(p => p.block));
      setLevelComplete(false);
    }
  };

  const isUnderwater = game.theme === 'underwater';

  return (
    <div className={`fixed inset-0 min-h-[100dvh] flex flex-col overflow-hidden touch-none select-none ${
      isUnderwater 
        ? 'bg-gradient-to-b from-cyan-400 via-teal-500 to-blue-800' 
        : 'bg-gradient-to-br from-blue-200 via-purple-100 to-pink-200'
    }`}>
      {/* Underwater effects */}
      {isUnderwater && <UnderwaterBubbles />}
      
      {showCelebration && <Confetti />}
      
      {/* Feedback Toast */}
      <AnimatePresence>
        {feedbackMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-white/95 px-6 py-3 rounded-full shadow-xl border-2 border-purple-200"
          >
            <span className="text-lg font-bold text-foreground">{feedbackMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Header */}
      <div className="flex items-center justify-between p-2 sm:p-3 bg-white/90 backdrop-blur-sm shadow-sm safe-area-top z-50">
        <ExitButton onConfirm={onQuit} />

        <div className="text-center flex-1 px-2">
          <h1 className="text-base sm:text-lg font-bold text-foreground truncate">{game.title}</h1>
          <p className="text-xs text-muted-foreground">
            {isFreeBuild ? '✨ Free Build!' : level?.nameEs}
          </p>
        </div>
        
        <div className="flex gap-1">
          {/* Help Button */}
          {!isFreeBuild && (
              <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleHelp}
                  className="min-h-[48px] min-w-[48px] text-yellow-500 hover:text-yellow-600 hover:bg-yellow-100"
              >
                  <LifeBuoy className="h-5 w-5" />
              </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMusicEnabled(!musicEnabled)}
            className="min-h-[48px] min-w-[48px]"
          >
            {musicEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleReset}
            className="min-h-[48px] min-w-[48px]"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Level Progress */}
      {!isFreeBuild && (
        <div className="flex justify-center items-center gap-1 sm:gap-2 py-2 px-4 bg-white/60">
          {game.levels.map((l, i) => (
            <motion.div
              key={l.level}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`
                w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold
                transition-all duration-300
                ${l.level < currentLevel ? 'bg-green-500 text-white shadow-md' : ''}
                ${l.level === currentLevel ? 'bg-purple-500 text-white ring-2 ring-purple-300 shadow-lg scale-110' : ''}
                ${l.level > currentLevel ? 'bg-gray-200 text-gray-400' : ''}
              `}
            >
              {l.level < currentLevel ? <Check className="h-3 w-3 sm:h-4 sm:w-4" /> : l.level}
            </motion.div>
          ))}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: game.levels.length * 0.05 }}
            className={`
              w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center
              ${isFreeBuild ? 'bg-yellow-500 text-white shadow-lg' : 'bg-gray-200 text-gray-400'}
            `}
          >
            <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" />
          </motion.div>
        </div>
      )}

      {/* Level Hint */}
      {!isFreeBuild && level && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-1 text-sm text-purple-600 font-medium"
        >
          {level.hint}
        </motion.div>
      )}

      {/* Building Grid */}
      <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-hidden">
        <div
          ref={gridRef}
          data-testid="lego-grid"
          className="relative bg-white/95 rounded-2xl shadow-xl border-4 border-purple-300"
          style={{
            width: game.gridWidth * cellSize,
            height: game.gridHeight * cellSize,
          }}
          onClick={handleGridClick}
        >
          {/* Grid lines */}
          {Array.from({ length: game.gridHeight }).map((_, y) =>
            Array.from({ length: game.gridWidth }).map((_, x) => (
              <div
                key={`${x}-${y}`}
                className="absolute border border-gray-100/50"
                style={{
                  left: x * cellSize,
                  top: y * cellSize,
                  width: cellSize,
                  height: cellSize,
                }}
              />
            ))
          )}

          {/* Highlight valid positions */}
          {highlightPositions.map((pos, i) => (
            <motion.div
              key={`highlight-${i}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute bg-green-400/40 border-2 border-green-500 border-dashed rounded-lg z-10"
              style={{
                left: pos.x * cellSize + 2,
                top: pos.y * cellSize + 2,
                width: (draggingBlock?.width || 1) * cellSize - 4,
                height: (draggingBlock?.height || 1) * cellSize - 4,
              }}
            />
          ))}

          {/* Target hints (ghost blocks) - only show if level.showHighlights */}
          {!isFreeBuild && level?.showHighlights && level.blocks.map((block) => {
            const isPlaced = placedBlocks.some(p => p.block.id === block.id);
            if (isPlaced) return null;
            
            // Show first valid position as hint
            const hintPos = block.validPositions[0];
            if (!hintPos) return null;

            // Check if this is the NEXT block to place (lowest order among unplaced)
            const unplacedBlocks = level.blocks
                .filter(b => !placedBlocks.some(p => p.block.id === b.id))
                .sort((a, b) => (a.order || 999) - (b.order || 999));

            const isNext = unplacedBlocks[0]?.id === block.id;

            // Only show hints for the very next block to reduce noise, unless dragging
            if (!isNext && !draggingBlock) return null;
            if (draggingBlock && draggingBlock.id !== block.id) return null;

            return (
              <motion.div
                key={`hint-${block.id}`}
                initial={{ opacity: 0 }}
                animate={{
                    opacity: [0.4, 0.8, 0.4],
                    scale: [1, 1.05, 1],
                    borderColor: ['#fbbf24', '#f59e0b', '#fbbf24']
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`absolute rounded-lg border-4 border-dashed border-yellow-400 bg-yellow-400/20 ${block.color}`}
                style={{
                  left: hintPos.x * cellSize + 2,
                  top: hintPos.y * cellSize + 2,
                  width: block.width * cellSize - 4,
                  height: block.height * cellSize - 4,
                }}
              />
            );
          })}

          {/* Placed blocks */}
          {placedBlocks.map((placed) => (
            <motion.div
              key={placed.block.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.95 }}
              className={`absolute rounded-lg ${placed.block.color} flex items-center justify-center shadow-md cursor-pointer active:opacity-80`}
              style={{
                left: placed.x * cellSize + 2,
                top: placed.y * cellSize + 2,
                width: placed.block.width * cellSize - 4,
                height: placed.block.height * cellSize - 4,
              }}
              onClick={() => handleRemoveBlock(placed.block.id)}
            >
              <span className="text-lg sm:text-2xl drop-shadow select-none">{placed.block.emoji}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Level Complete Overlay */}
      <AnimatePresence>
        {levelComplete && !showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-4 right-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 shadow-xl z-40"
          >
            <div className="text-center text-white">
              <span className="text-3xl">🎉</span>
              <h3 className="text-xl font-bold mt-1">
                {currentLevel >= game.levels.length ? '¡Increíble!' : '¡Muy bien!'}
              </h3>
              <Button
                onClick={handleNextLevel}
                className="mt-3 bg-white text-green-600 hover:bg-gray-100 font-bold min-h-[52px] px-8 text-lg"
                data-testid="level-next"
              >
                {currentLevel >= game.levels.length ? '🌟 ¡Modo Libre!' : 'Siguiente →'}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* All Complete Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ y: 50 }}
              animate={{ y: 0 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full text-center shadow-2xl"
            >
              <span className="text-6xl block mb-4">🏆</span>
              <h2 className="text-2xl font-bold text-foreground mb-2">¡Fantástico!</h2>
              <p className="text-muted-foreground mb-4">
                ¡Construiste todo el palacio! Ahora disfruta del Modo Libre.
              </p>
              <div className="flex gap-3 justify-center flex-wrap">
                <Button
                  variant="outline"
                  onClick={onComplete}
                  className="min-h-[52px] text-base"
                >
                  Volver
                </Button>
                <Button
                  onClick={() => {
                    setShowCelebration(false);
                    setIsFreeBuild(true);
                  }}
                  className="min-h-[52px] bg-gradient-to-r from-purple-500 to-pink-500 text-base"
                >
                  ¡Modo Libre! ✨
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Available Blocks Tray */}
      <div className="bg-white/95 backdrop-blur-sm border-t-2 border-purple-200 p-3 pb-[var(--safe-area-inset-bottom)] z-50">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">
            {isFreeBuild ? '✨ Todos:' : `📦 Nivel ${currentLevel}:`}
          </span>
          <span className="text-xs text-purple-500 font-medium">
            {availableBlocks.length} bloques
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 min-h-[80px] items-center px-4">
          {availableBlocks.length === 0 ? (
            <div className="flex items-center justify-center w-full text-muted-foreground text-sm">
              {levelComplete ? '✅ ¡Todos colocados!' : '👆 ¡Toca un bloque del tablero para quitarlo!'}
            </div>
          ) : (
            availableBlocks
              .sort((a, b) => (a.order || 999) - (b.order || 999))
              .slice(0, 5) // "Decision Capping" - Max 5 items
              .map((block) => {
                // Sequential Scaffolding Validation
                const placedIds = placedBlocks.map(p => p.block.id);
                const isLocked = !isFreeBuild && block.requiredBlocks?.some(req => !placedIds.includes(req));

                return (
                  <motion.div
                    key={block.id}
                    layoutId={block.id}
                    drag={!isLocked}
                    dragSnapToOrigin
                    onDragStart={() => handleDragStart(block)}
                    onDragEnd={handleDragEnd}
                    onClick={() => !isLocked && handleBlockClick(block)}
                    whileDrag={{ scale: 1.0, zIndex: 100 }}
                    initial={{ scale: 0.7 }} // "Auto-Scale": Items sit small
                    animate={
                        shakeBlockId === block.id
                        ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.4 } }
                        : { scale: 0.7, opacity: isLocked ? 0.3 : 1 }
                    }
                    className={`
                      flex-shrink-0 rounded-xl ${block.color} 
                      flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing
                      touch-none select-none
                      border-2 ${selectedBlock?.id === block.id ? 'border-purple-500 ring-2 ring-purple-300 scale-110 z-10' : 'border-white/50'}
                      ${isLocked ? 'pointer-events-none grayscale' : ''}
                    `}
                    style={{
                      width: Math.max(block.width * 36, 60),
                      height: Math.max(block.height * 36, 60),
                      minWidth: 60,
                      minHeight: 60,
                    }}
                    data-testid={`tray-block-${block.id}`}
                  >
                    <span className="text-2xl sm:text-3xl drop-shadow pointer-events-none">{block.emoji}</span>
                  </motion.div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );
};

export default LegoBuilder;
