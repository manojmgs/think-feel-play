import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { LegoGame, LegoBlock, canPlaceBlock, saveGameProgress, loadGameProgress, GameProgress } from '@/data/legoContent';
import { Volume2, VolumeX, RotateCcw, Check, Sparkles, Home, LifeBuoy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useHideFloatingThemeSwitcher } from '@/modules/kid-theme';
import Confetti from '../Confetti';
import UnderwaterBubbles from './UnderwaterBubbles';
import ClamshellFrame from './ClamshellFrame';
import LegoPiece from './LegoPiece';
import FeedbackOverlay from '../FeedbackOverlay';
import { useSuccessFeedback } from '@/hooks/useSuccessFeedback';
import SuccessAnimation from '../SuccessAnimation';
import HintButton, { HintMode } from './HintButton';
import { X, Trash2 } from 'lucide-react';
import RevisitModal from './RevisitModal'; // Import RevisitModal

interface PlacedBlock {
  block: LegoBlock;
  x: number;
  y: number;
}

interface LegoBuilderProps {
  game: LegoGame;
  initialLevel?: number;
  viewOnly?: boolean;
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

const LegoBuilder = ({ game, initialLevel, viewOnly, onComplete, onQuit }: LegoBuilderProps) => {
  const { feedback, triggerFeedback } = useSuccessFeedback();
  // Offline-first: Web Audio synth tones (no remote assets, shame-free, no error/punishment sound).
  const { playCorrect, playVictory, playPop, playMagic } = useSoundEffects({ preferSynth: true });
  const shouldReduceMotion = useReducedMotion();
  // Hide the global floating theme switcher while building so it never overlaps the tray.
  useHideFloatingThemeSwitcher();
  const [currentLevel, setCurrentLevel] = useState(1);
  const [placedBlocks, setPlacedBlocks] = useState<PlacedBlock[]>([]);
  const [availableBlocks, setAvailableBlocks] = useState<LegoBlock[]>([]);
  // removed long-press pickup state: we now use only tap-to-select controls
  // pickedUpBlock is used for long-press (tap-and-hold) movement
  const [selectedBlock, setSelectedBlock] = useState<LegoBlock | null>(null);
  const [levelComplete, setLevelComplete] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [isFreeBuild, setIsFreeBuild] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [shakeBlockId, setShakeBlockId] = useState<string | null>(null);
  const [highlightPositions, setHighlightPositions] = useState<{ x: number; y: number }[]>([]);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  // Controls hint overlay
  const [showControlsHint, setShowControlsHint] = useState<boolean>(true);
  const [showAllTray, setShowAllTray] = useState(false);

  // Hint State
  const [hintsRemaining, setHintsRemaining] = useState(3);
  const [hintCooldown, setHintCooldown] = useState(false);

  // Revisit Modal State
  const [showRevisitModal, setShowRevisitModal] = useState(false);
  const [revisitTargetLevel, setRevisitTargetLevel] = useState<number | null>(null);
  const [viewOnlyMode, setViewOnlyMode] = useState(false);
  const [navMode, setNavMode] = useState<'play' | 'view'>('play');

  useEffect(() => {
    try {
      const dismissed = localStorage.getItem('lego_controls_hint_dismissed');
      if (dismissed === '1') setShowControlsHint(false);
    } catch (e) {
      // ignore (SSR or blocked)
    }
  }, []);

  const dismissControlsHint = (persist = false) => {
    setShowControlsHint(false);
    if (persist) {
      try {
        localStorage.setItem('lego_controls_hint_dismissed', '1');
      } catch (e) { /* ignore */ }
    }
  };

  const handleClearSelection = () => {
    setSelectedBlock(null);
    setHighlightPositions([]);
  };

  const level = game.levels.find(l => l.level === currentLevel);

  // Track viewport so the grid fits both width AND height on mobile.
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1024);
  const [windowHeight, setWindowHeight] = useState(typeof window !== 'undefined' ? window.innerHeight : 768);

  useEffect(() => {
    const onResize = () => {
      setWindowWidth(window.innerWidth);
      setWindowHeight(window.innerHeight);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Reserve space for header, level dots, hint row and the block tray so the
  // full grid stays visible without scrolling on small screens.
  const VERTICAL_CHROME = 300;
  const cellSize = Math.max(
    24,
    Math.min(
      44,
      (windowWidth - 32) / game.gridWidth,
      (windowHeight - VERTICAL_CHROME) / game.gridHeight,
    ),
  );

  // We use tap-to-select controls only: tap a tray block to select, then tap a grid cell to place.

  const gridRef = useRef<HTMLDivElement>(null);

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
    // If explicit initial level is provided (e.g. from revisit), prioritize it
    if (initialLevel) {
        setCurrentLevel(initialLevel);
        if (viewOnly) {
            setViewOnlyMode(true);
            setNavMode('view');
            setIsFreeBuild(false);
        }
    }

    const saved = loadGameProgress(game.id);
    if (saved) {
      if (!initialLevel) {
          setCurrentLevel(saved.currentLevel);
          setIsFreeBuild(saved.freeBuildUnlocked);
      }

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
    // If viewing past levels, "completion" logic is irrelevant or should not trigger auto-advance.
    if (viewOnlyMode) return false;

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
    // Disable completion check in View Only mode
    if (viewOnlyMode) return;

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
    // Prevent placement in View Only Mode
    if (viewOnlyMode) {
      showFeedback('👀 Watching only!');
      return false;
    }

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
        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);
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
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);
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
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(20);

      // Micro-reward: Bubble pop every 2nd brick placed
      if ((placedBlocks.length + 1) % 2 === 0) {
        playPop();
        triggerFeedback('correct_subtle');
      } else {
        triggerFeedback('correct_subtle');
      }

      // showFeedback('✨ Perfect!'); // Replaced by new system
      return true;
    } else {
      // Wrong placement - gentle shake, no sound, spring back.
      setShakeBlockId(block.id);
      setTimeout(() => setShakeBlockId(null), 500);

      // Shame-free cause-and-effect: the mistake teaches the rule, never punishes.
      if (validation.reason === 'missing_required') {
        showFeedback('🧱 This piece needs a part under it first!');
        triggerFeedback('incorrect');
      } else {
        showFeedback('✨ Try another spot for this piece!');
      }
      return false;
    }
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

  // Background tap handler to clear selection
  const handleBackgroundTap = (e: React.MouseEvent) => {
      // If target is the background container (not a button or block), clear selection
      if (e.target === e.currentTarget && selectedBlock) {
          handleClearSelection();
      }
  };

  // Compute a recommended "next move" for the hint overlay
  const nextMove = useMemo(() => {
    if (isFreeBuild || viewOnlyMode) return null;
    if (!level) return null;

    const placedIds = placedBlocks.map(p => ({ id: p.block.id, x: p.x, y: p.y }));

    // IMPORTANT: Determine next move from CURRENT LEVEL blocks (not availableBlocks),
    // because availableBlocks can be empty due to filtering/ordering issues.
    const unplaced = level.blocks
      .filter(b => !placedBlocks.some(p => p.block.id === b.id))
      .sort((a, b) => (a.order || 999) - (b.order || 999));

    for (const b of unplaced) {
      for (const pos of b.validPositions) {
        const validation = canPlaceBlock(b, pos.x, pos.y, placedIds as any);
        if (validation.valid) return { block: b, pos };
      }
    }

    return null;
  }, [level, placedBlocks, isFreeBuild, viewOnlyMode]);

  const highlightNextMove = () => {
    if (!nextMove) return;
    setSelectedBlock(nextMove.block);
    setHighlightPositions([nextMove.pos]);
    // gentle feedback
    showFeedback('🔎 Highlighting next move');
  };

  const autoPlaceNextMove = () => {
    if (!nextMove) return;
    const placed = handlePlaceBlock(nextMove.block, nextMove.pos.x, nextMove.pos.y);
    if (placed) {
      showFeedback('💡 Placed for you');
      setHintsRemaining(prev => Math.max(0, prev - 1));
      setHintCooldown(true);
      setTimeout(() => setHintCooldown(false), 5000);
    } else {
      showFeedback('⚠️ Could not place');
    }
  };

  const handleHint = (mode: HintMode) => {
      if (viewOnlyMode) {
        showFeedback('👀 View mode');
        return;
      }
      if (hintsRemaining <= 0 || hintCooldown) return;

      if (mode === 'highlight') {
          if (nextMove) {
              highlightNextMove();
              setHintsRemaining(prev => Math.max(0, prev - 1));
          } else {
              showFeedback("🤷‍♂️ No move right now");
          }
      } else if (mode === 'autoPlace') {
          if (!nextMove) {
            showFeedback("🤷‍♂️ No move right now");
            return;
          }
          autoPlaceNextMove();
      } else if (mode === 'nudge') {
           if (nextMove) {
               showFeedback(`Try placing ${nextMove.block.emoji}!`);
               setHintsRemaining(prev => Math.max(0, prev - 1));
           } else {
               showFeedback("🤷‍♂️ No move right now");
           }
      }
  };

  /* Deprecated: Old Help Button Logic replaced by HintButton
  const handleHelp = () => {
    if (isFreeBuild || availableBlocks.length === 0) return;
    // ... logic ...
    showFeedback("🔒 No moves yet!");
  }
  */

  const handleRemoveBlock = (blockId: string) => {
    // Prevent removal in View Only Mode
    if (viewOnlyMode) {
      showFeedback('👀 Watching only!');
      return;
    }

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
    // Reset view mode if we somehow ended up here
    setViewOnlyMode(false);
    // Reset hints for new level
    setHintsRemaining(3);
    setHintCooldown(false);
  };

  const handleLevelSelect = (targetLevel: number) => {
      // If target is less than current or we are in free-build, open modal
      // Logic: Allow revisiting any COMPLETED level (level < maxUnlockedLevel)
      // Since we don't have strictly "maxUnlocked" distinct from "currentLevel" in this simple component,
      // we assume user can click any previous level dot.

      // If clicking the current active level, do nothing or just focus.
      if (targetLevel === currentLevel && !isFreeBuild && !viewOnlyMode) return;

      setRevisitTargetLevel(targetLevel);
      setShowRevisitModal(true);
  };

  const confirmRevisit = (mode: 'view' | 'edit') => {
      if (!revisitTargetLevel) return;

      setShowRevisitModal(false);
      setCurrentLevel(revisitTargetLevel);
      setIsFreeBuild(false);
      setLevelComplete(false);

      if (mode === 'view') {
          setViewOnlyMode(true);
          setNavMode('view');
          showFeedback(`👀 Viewing Level ${revisitTargetLevel}`);
      } else {
          setViewOnlyMode(false);
          setNavMode('play');
          showFeedback(`✏️ Editing Level ${revisitTargetLevel}`);
      }
  };

  const exitViewMode = () => {
    setViewOnlyMode(false);
    setNavMode('play');
    // Return to most recently unlocked level (saved.currentLevel), not forcing edits.
    const saved = loadGameProgress(game.id);
    if (saved) {
      setCurrentLevel(saved.currentLevel);
      setIsFreeBuild(saved.freeBuildUnlocked);
    }
    showFeedback('Back to build');
  };

  const handleReset = () => {
    if (viewOnlyMode) return;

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

  const debugMode = useMemo(() => new URLSearchParams(window.location.search).get('debug') === 'true', []);

  const isWide = windowWidth >= 768;
  const initialTrayCap = isWide ? 12 : 8;

  const availableSorted = useMemo(() => {
    return [...availableBlocks].sort((a, b) => (a.order || 999) - (b.order || 999));
  }, [availableBlocks]);

  const displayedBlocks = useMemo(() => {
    if (showAllTray) return availableSorted;
    return availableSorted.slice(0, initialTrayCap);
  }, [availableSorted, showAllTray, initialTrayCap]);

  return (
    <div className={`fixed inset-0 min-h-[100dvh] flex flex-col overflow-hidden touch-none select-none ${
      isUnderwater 
        ? 'bg-gradient-to-b from-cyan-400 via-teal-500 to-blue-800' 
        : 'bg-gradient-to-br from-blue-200 via-purple-100 to-pink-200'
    }`}
    onClick={handleBackgroundTap}
    >
      <SuccessAnimation feedback={feedback} />
      {/* Underwater effects */}
      {isUnderwater && <UnderwaterBubbles />}

      {showCelebration && !shouldReduceMotion && <Confetti active />}

      {/* Feedback Toast replaced by Overlay for specific states, or kept for minor hints?
          Actually, let's see. If the prompt implies "Success Feedback", I should focus on "Level Complete" or "Major Success".
      */}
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
          {viewOnlyMode && (
            <Button
              variant="outline"
              onClick={exitViewMode}
              className="min-h-[48px] px-3"
            >
              Exit View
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
            <motion.button
              key={l.level}
              onClick={() => handleLevelSelect(l.level)}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className={`
                w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold
                transition-all duration-300
                ${l.level < currentLevel ? 'bg-green-500 text-white shadow-md hover:bg-green-600' : ''}
                ${l.level === currentLevel ? 'bg-purple-500 text-white ring-2 ring-purple-300 shadow-lg scale-110' : ''}
                ${l.level > currentLevel ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : ''}
              `}
              disabled={l.level > currentLevel}
            >
              {l.level < currentLevel ? <Check className="h-3 w-3 sm:h-4 sm:w-4" /> : l.level}
            </motion.button>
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

      {/* Revisit Modal */}
      <RevisitModal
        isOpen={showRevisitModal}
        levelNumber={revisitTargetLevel || 0}
        onClose={() => setShowRevisitModal(false)}
        onView={() => confirmRevisit('view')}
        onEdit={() => confirmRevisit('edit')}
      />

      {/* Level Hint */}
      {!isFreeBuild && level && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-1 text-sm text-purple-600 font-medium"
        >
          <div className="flex items-center justify-center gap-3">
            <div>{level.hint}</div>
            {nextMove && (
              <div className="ml-2 flex items-center gap-2 bg-white/90 px-3 py-1 rounded-full border border-purple-100 shadow-sm">
                <div className="text-lg">{nextMove.block.emoji}</div>
                <div className="text-xs text-foreground/80">Next: {nextMove.block.nameEs || nextMove.block.id}</div>
                <div className="text-xs text-muted-foreground">({nextMove.pos.x + 1},{nextMove.pos.y + 1})</div>
                <button onClick={highlightNextMove} className="ml-2 text-xs text-blue-600 underline">Highlight</button>
                <button onClick={autoPlaceNextMove} className="ml-1 text-xs bg-blue-500 text-white px-2 py-0.5 rounded">Auto</button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Building Grid */}
      <div className="flex-1 flex items-center justify-center p-2 sm:p-4 overflow-hidden relative">

        {/* Contextual Selection Bar (Mobile Friendly) */}
        <AnimatePresence>
            {selectedBlock && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg border-2 border-purple-200 flex items-center gap-3"
                >
                    <span className="text-sm font-bold text-purple-900">{selectedBlock.nameEs || 'Bloque'}</span>
                    <div className="h-4 w-px bg-purple-200" />
                    <button
                        onClick={handleClearSelection}
                        className="flex items-center gap-1 text-xs font-medium text-red-500 hover:bg-red-50 px-2 py-1 rounded"
                    >
                        <X className="h-4 w-4" /> Cancelar
                    </button>
                </motion.div>
            )}
        </AnimatePresence>

        {/* Clamshell backdrop — the palace rises out of Ariel's Royal Clamshell */}
        {isUnderwater && (
          <ClamshellFrame width={game.gridWidth * cellSize} height={game.gridHeight * cellSize} />
        )}

        <div
          ref={gridRef}
          data-testid="lego-grid"
          className="relative z-10 bg-white/80 rounded-2xl shadow-xl border-4 border-purple-300/80 transition-all duration-300"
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
                width: (selectedBlock?.width || 1) * cellSize - 4,
                height: (selectedBlock?.height || 1) * cellSize - 4,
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

            // Only show hint for the very next block to reduce noise
            if (!isNext) return null;

            return (
              <motion.div
                key={`hint-${block.id}`}
                initial={{ opacity: 0 }}
                animate={
                  shouldReduceMotion
                    ? { opacity: 0.6 }
                    : {
                        opacity: [0.4, 0.8, 0.4],
                        scale: [1, 1.05, 1],
                        borderColor: ['#fbbf24', '#f59e0b', '#fbbf24'],
                      }
                }
                transition={shouldReduceMotion ? { duration: 0.3 } : { duration: 2, repeat: Infinity }}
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
              initial={shouldReduceMotion ? { scale: 1 } : { scale: 0, rotate: -8 }}
              animate={shouldReduceMotion
                ? { scale: 1 }
                : { scale: [0, 1.15, 1], rotate: [-8, 3, 0] }}
              transition={shouldReduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 520, damping: 16, mass: 0.6 }}
              whileTap={{ scale: 0.95 }}
              className={`absolute flex items-center justify-center cursor-pointer active:opacity-80`}
              style={{
                left: placed.x * cellSize + 2,
                top: placed.y * cellSize + 2,
                width: placed.block.width * cellSize - 4,
                height: placed.block.height * cellSize - 4,
              }}
              onClick={() => handleRemoveBlock(placed.block.id)}
            >
              <LegoPiece
                type={placed.block.type}
                widthUnits={placed.block.width}
                heightUnits={placed.block.height}
                pxWidth={placed.block.width * cellSize - 4}
                pxHeight={placed.block.height * cellSize - 4}
                emoji={placed.block.emoji}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Level Complete Overlay */}
      <AnimatePresence>
        {levelComplete && !showCelebration && (
          <FeedbackOverlay
             type="success"
             title={currentLevel >= game.levels.length ? '¡Increíble!' : '¡Muy bien!'}
             message={currentLevel >= game.levels.length ? "You're a master builder!" : "Level Complete!"}
             onNext={handleNextLevel}
             nextLabel={currentLevel >= game.levels.length ? '🌟 ¡Modo Libre!' : 'Siguiente →'}
             showConfetti={true}
          />
        )}
      </AnimatePresence>

      {/* All Complete Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <FeedbackOverlay
             type="success"
             title="¡Fantástico!"
             message="¡Construiste todo el palacio! Ahora disfruta del Modo Libre."
             subMessage="Feel free to keep building!"
             emoji="🏆"
             onNext={() => {
                setShowCelebration(false);
                setIsFreeBuild(true);
             }}
             onRetry={onComplete} // Using Retry button as "Back/Finish" to exit game
             nextLabel="¡Modo Libre! ✨"
             showConfetti={true}
          />
        )}
      </AnimatePresence>

      {/* Available Blocks Tray */}
      {!viewOnlyMode && (
      <div className="bg-white/95 backdrop-blur-sm border-t-2 border-purple-200 p-3 pb-[var(--safe-area-inset-bottom)] z-50">

        {/* New Hint Button Positioned relative to Tray */}
        {!isFreeBuild && !viewOnlyMode && (
            <HintButton
                onHint={handleHint}
                hintsRemaining={hintsRemaining}
                totalHints={3}
                cooldownActive={hintCooldown}
            />
        )}

        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs sm:text-sm font-medium text-muted-foreground">
            {isFreeBuild ? '✨ Todos:' : `📦 Nivel ${currentLevel}:`}
          </span>
          <span className="text-xs text-purple-500 font-medium">
            {availableBlocks.length} bloques
          </span>
        </div>
        <div className="flex gap-3 overflow-x-auto md:overflow-visible flex-nowrap md:flex-wrap pb-2 min-h-[80px] items-center px-4">
          {availableBlocks.length === 0 ? (
             <div className="flex items-center justify-center w-full text-muted-foreground text-sm">
               {levelComplete ? '✅ ¡Todos colocados!' : (nextMove ? '👆 Tap a block, then tap the board.' : '🔒 Place earlier pieces first')}
             </div>
           ) : (
             // Display either a capped set or all depending on toggle
             displayedBlocks.map((block) => {
                  // Sequential Scaffolding Validation
                  const placedIds = placedBlocks.map(p => p.block.id);
                  const isLocked = !isFreeBuild && block.requiredBlocks?.some(req => !placedIds.includes(req));

                  return (
                   <motion.div
                     key={block.id}
                     layoutId={block.id}
                     onClick={(e) => {
                         e.stopPropagation(); // Prevent background clear logic
                         !isLocked && handleBlockClick(block);
                     }}
                      initial={{ scale: 0.7 }} // "Auto-Scale": Items sit small
                      animate={
                         shakeBlockId === block.id
                         ? { x: [0, -10, 10, -10, 10, 0], transition: { duration: 0.4 } }
                         : { scale: 0.7, opacity: isLocked ? 0.3 : 1 }
                      }
                      className={`
                       flex-shrink-0 rounded-xl
                       flex items-center justify-center cursor-pointer
                       touch-none select-none
                       border-2 ${selectedBlock?.id === block.id ? 'border-purple-500 ring-2 ring-purple-300 scale-110 z-10' : 'border-transparent'}
                       ${isLocked ? 'pointer-events-none grayscale opacity-40' : ''}
                      `}
                      style={{
                        width: Math.max(block.width * 36, 60),
                        height: Math.max(block.height * 36, 60),
                        minWidth: 60,
                        minHeight: 60,
                      }}
                      data-testid={`tray-block-${block.id}`}
                    >
                      <LegoPiece
                        type={block.type}
                        widthUnits={block.width}
                        heightUnits={block.height}
                        pxWidth={Math.max(block.width * 36, 60) - 8}
                        pxHeight={Math.max(block.height * 36, 60) - 8}
                        emoji={block.emoji}
                        className="pointer-events-none"
                      />
                    </motion.div>
                   );
                 })
           )}
         </div>

         {/* Show more / Show less toggle when necessary */}
         {availableSorted.length > initialTrayCap && (
           <div className="flex items-center">
             <button
               onClick={() => setShowAllTray(prev => !prev)}
               className="ml-2 px-3 py-1 bg-white/90 border rounded-full text-xs shadow-sm hover:bg-white"
             >
               {showAllTray ? 'Show less' : `Show ${Math.min(availableSorted.length - initialTrayCap, 99)} more`}
             </button>
           </div>
         )}
       </div>
      )}

      {/* Controls Hint Overlay */}
      {showControlsHint && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 flex items-center justify-center z-60 p-4"
          >
            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border-2 border-purple-300 w-full max-w-md">
              <div className="p-4">
                <h2 className="text-lg font-bold text-center text-purple-600 mb-2">
                  Nuevos Controles
                </h2>
               <p className="text-sm text-center text-muted-foreground mb-4">
                 Nuevo control: Toca un bloque en la bandeja para seleccionarlo; luego toca el tablero para colocarlo. Para quitar un bloque colocado, toca el bloque en el tablero.
               </p>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex flex-col items-center">
                    <span className="text-4xl">👆</span>
                    <span className="text-xs text-center text-muted-foreground">
                      Seleccionar
                    </span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-4xl">📍</span>
                    <span className="text-xs text-center text-muted-foreground">
                      Colocar
                    </span>
                  </div>
                </div>
                <Button
                  onClick={() => dismissControlsHint(true)}
                  className="w-full"
                >
                  No mostrar de nuevo
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Debug Info Badge */}
        {debugMode && (
          <div className="fixed top-24 right-4 z-60 bg-white/90 text-xs text-foreground px-2 py-1 rounded border shadow">
            <div>DEBUG</div>
            <div>Level: {currentLevel}/{game.levels.length}</div>
            <div>Available: {availableBlocks.length}</div>
            <div>Placed: {placedBlocks.length}</div>
          </div>
        )}
      </div>
    );
  };

 export default LegoBuilder;
