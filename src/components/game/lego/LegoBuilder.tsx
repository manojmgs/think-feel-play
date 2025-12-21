import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { LegoGame, LegoBlock, LegoLevel } from '@/data/legoContent';
import { ChevronLeft, Volume2, VolumeX, RotateCcw, Check, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import Confetti from '../Confetti';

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

const LegoBuilder = ({ game, onComplete, onQuit }: LegoBuilderProps) => {
  const [currentLevel, setCurrentLevel] = useState(1);
  const [placedBlocks, setPlacedBlocks] = useState<PlacedBlock[]>([]);
  const [availableBlocks, setAvailableBlocks] = useState<LegoBlock[]>([]);
  const [draggingBlock, setDraggingBlock] = useState<LegoBlock | null>(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [levelComplete, setLevelComplete] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isFreeBuild, setIsFreeBuild] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  
  const gridRef = useRef<HTMLDivElement>(null);
  const { enabled: soundEnabled, toggleSound, playCorrect, playVictory } = useSoundEffects();
  
  const level = game.levels.find(l => l.level === currentLevel);
  const cellSize = 48; // Size of each grid cell in pixels

  // Initialize level
  useEffect(() => {
    if (isFreeBuild) {
      // Free build mode: all blocks available
      const allBlocks = game.levels.flatMap(l => l.blocks);
      setAvailableBlocks(allBlocks);
    } else if (level) {
      setAvailableBlocks([...level.blocks]);
    }
  }, [currentLevel, level, isFreeBuild, game.levels]);

  // Check if level is complete
  const checkLevelComplete = useCallback(() => {
    if (isFreeBuild || !level) return false;
    
    const allPlaced = level.blocks.every(block => {
      const placed = placedBlocks.find(p => p.block.id === block.id);
      if (!placed) return false;
      
      const target = level.targetPositions.find(t => t.blockId === block.id);
      if (!target) return true; // No specific target
      
      return placed.x === target.x && placed.y === target.y;
    });
    
    return allPlaced;
  }, [level, placedBlocks, isFreeBuild]);

  useEffect(() => {
    if (checkLevelComplete() && !levelComplete && level) {
      setLevelComplete(true);
      playCorrect();
      
      setTimeout(() => {
        if (currentLevel >= game.levels.length) {
          // All levels complete!
          setShowCelebration(true);
          playVictory();
        }
      }, 500);
    }
  }, [placedBlocks, checkLevelComplete, levelComplete, currentLevel, game.levels.length, playCorrect, playVictory, level]);

  const handleDragStart = (block: LegoBlock) => {
    setDraggingBlock(block);
  };

  const handleDrag = (_: any, info: PanInfo) => {
    setDragPosition({ x: info.point.x, y: info.point.y });
  };

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (!draggingBlock || !gridRef.current) {
      setDraggingBlock(null);
      return;
    }

    const gridRect = gridRef.current.getBoundingClientRect();
    const dropX = info.point.x - gridRect.left;
    const dropY = info.point.y - gridRect.top;
    
    // Calculate grid position
    const gridX = Math.floor(dropX / cellSize);
    const gridY = Math.floor(dropY / cellSize);
    
    // Check if within grid bounds
    if (
      gridX >= 0 && 
      gridX + draggingBlock.width <= game.gridWidth &&
      gridY >= 0 && 
      gridY + draggingBlock.height <= game.gridHeight
    ) {
      // Check for overlap with existing blocks
      const hasOverlap = placedBlocks.some(placed => {
        const overlapX = gridX < placed.x + placed.block.width && gridX + draggingBlock.width > placed.x;
        const overlapY = gridY < placed.y + placed.block.height && gridY + draggingBlock.height > placed.y;
        return overlapX && overlapY;
      });
      
      if (!hasOverlap) {
        // Place the block
        setPlacedBlocks(prev => [...prev, { block: draggingBlock, x: gridX, y: gridY }]);
        setAvailableBlocks(prev => prev.filter(b => b.id !== draggingBlock.id));
        playCorrect();
      }
    }
    
    setDraggingBlock(null);
  };

  const handleRemoveBlock = (blockId: string) => {
    const removed = placedBlocks.find(p => p.block.id === blockId);
    if (removed) {
      setPlacedBlocks(prev => prev.filter(p => p.block.id !== blockId));
      setAvailableBlocks(prev => [...prev, removed.block]);
      setLevelComplete(false);
    }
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
      // Return placed blocks from current level to available
      const currentLevelBlockIds = level.blocks.map(b => b.id);
      const blocksToReturn = placedBlocks.filter(p => currentLevelBlockIds.includes(p.block.id));
      setPlacedBlocks(prev => prev.filter(p => !currentLevelBlockIds.includes(p.block.id)));
      setAvailableBlocks(blocksToReturn.map(p => p.block));
      setLevelComplete(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-purple-100 to-pink-200 flex flex-col overflow-hidden">
      {showCelebration && <Confetti />}
      
      {/* Header */}
      <div className="flex items-center justify-between p-3 bg-white/80 backdrop-blur-sm shadow-sm">
        <Button
          variant="ghost"
          size="icon"
          onClick={onQuit}
          className="min-h-[44px] min-w-[44px]"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        
        <div className="text-center flex-1">
          <h1 className="text-lg font-bold text-foreground truncate">{game.title}</h1>
          <p className="text-xs text-muted-foreground">
            {isFreeBuild ? '✨ Free Build Mode!' : `Level ${currentLevel}: ${level?.name}`}
          </p>
        </div>
        
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMusicEnabled(!musicEnabled)}
            className="min-h-[44px] min-w-[44px]"
          >
            {musicEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleReset}
            className="min-h-[44px] min-w-[44px]"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Level Progress */}
      {!isFreeBuild && (
        <div className="flex justify-center gap-2 py-2 bg-white/50">
          {game.levels.map((l, i) => (
            <motion.div
              key={l.level}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className={`
                w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                ${l.level < currentLevel ? 'bg-green-500 text-white' : ''}
                ${l.level === currentLevel ? 'bg-purple-500 text-white ring-2 ring-purple-300' : ''}
                ${l.level > currentLevel ? 'bg-gray-200 text-gray-400' : ''}
              `}
            >
              {l.level < currentLevel ? <Check className="h-4 w-4" /> : l.level}
            </motion.div>
          ))}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: game.levels.length * 0.1 }}
            className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm
              ${isFreeBuild ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-400'}
            `}
          >
            <Sparkles className="h-4 w-4" />
          </motion.div>
        </div>
      )}

      {/* Building Grid */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
        <div
          ref={gridRef}
          className="relative bg-white/90 rounded-2xl shadow-xl border-4 border-purple-300"
          style={{
            width: game.gridWidth * cellSize,
            height: game.gridHeight * cellSize,
          }}
        >
          {/* Grid lines */}
          {Array.from({ length: game.gridHeight }).map((_, y) =>
            Array.from({ length: game.gridWidth }).map((_, x) => (
              <div
                key={`${x}-${y}`}
                className="absolute border border-gray-100"
                style={{
                  left: x * cellSize,
                  top: y * cellSize,
                  width: cellSize,
                  height: cellSize,
                }}
              />
            ))
          )}

          {/* Target hints (ghost blocks) */}
          {!isFreeBuild && level?.targetPositions.map((target) => {
            const block = level.blocks.find(b => b.id === target.blockId);
            const isPlaced = placedBlocks.some(p => p.block.id === target.blockId);
            if (!block || isPlaced) return null;
            
            return (
              <motion.div
                key={`hint-${target.blockId}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.3 }}
                className={`absolute rounded-lg border-2 border-dashed border-purple-300 ${block.color} opacity-30`}
                style={{
                  left: target.x * cellSize + 2,
                  top: target.y * cellSize + 2,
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
              className={`absolute rounded-lg ${placed.block.color} flex items-center justify-center shadow-md cursor-pointer`}
              style={{
                left: placed.x * cellSize + 2,
                top: placed.y * cellSize + 2,
                width: placed.block.width * cellSize - 4,
                height: placed.block.height * cellSize - 4,
              }}
              onClick={() => handleRemoveBlock(placed.block.id)}
            >
              <span className="text-2xl drop-shadow">{placed.block.emoji}</span>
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
            className="fixed bottom-20 left-4 right-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl p-4 shadow-xl"
          >
            <div className="text-center text-white">
              <span className="text-3xl">🎉</span>
              <h3 className="text-xl font-bold mt-1">Level Complete!</h3>
              <Button
                onClick={handleNextLevel}
                className="mt-3 bg-white text-green-600 hover:bg-gray-100 font-bold min-h-[48px] px-8"
              >
                {currentLevel >= game.levels.length ? '🌟 Free Build!' : 'Next Level →'}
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
              <h2 className="text-2xl font-bold text-foreground mb-2">Amazing Job!</h2>
              <p className="text-muted-foreground mb-4">
                You built the whole palace! Now enjoy Free Build Mode!
              </p>
              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  onClick={onComplete}
                  className="min-h-[48px]"
                >
                  Back to Games
                </Button>
                <Button
                  onClick={() => {
                    setShowCelebration(false);
                    setIsFreeBuild(true);
                  }}
                  className="min-h-[48px] bg-gradient-to-r from-purple-500 to-pink-500"
                >
                  Free Build! ✨
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Available Blocks Tray */}
      <div className="bg-white/95 backdrop-blur-sm border-t-2 border-purple-200 p-3 pb-safe">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium text-muted-foreground">
            {isFreeBuild ? '✨ All Blocks:' : `📦 Level ${currentLevel} Blocks:`}
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 min-h-[70px]">
          {availableBlocks.length === 0 ? (
            <div className="flex items-center justify-center w-full text-muted-foreground text-sm">
              {levelComplete ? '✅ All blocks placed!' : 'Drag blocks to build!'}
            </div>
          ) : (
            availableBlocks.map((block) => (
              <motion.div
                key={block.id}
                layoutId={block.id}
                drag
                dragSnapToOrigin
                onDragStart={() => handleDragStart(block)}
                onDrag={handleDrag}
                onDragEnd={handleDragEnd}
                whileDrag={{ scale: 1.1, zIndex: 100 }}
                className={`
                  flex-shrink-0 rounded-xl ${block.color} 
                  flex items-center justify-center shadow-lg cursor-grab active:cursor-grabbing
                  touch-manipulation
                `}
                style={{
                  width: Math.max(block.width * 40, 60),
                  height: Math.max(block.height * 40, 60),
                }}
              >
                <span className="text-2xl drop-shadow">{block.emoji}</span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default LegoBuilder;
