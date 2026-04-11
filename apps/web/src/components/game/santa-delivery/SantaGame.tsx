/**
 * Santa's Delivery - Main Game Component
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #1: No MCQ - path selection with consequences
 * - ARCHITECT.md Commandment #8: Track planning time
 * - MASTER_DESIGN_FRAMEWORK.md: Age-appropriate feedback
 */

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Play, RotateCcw, Clock, Gift, HelpCircle, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { SantaMap } from './SantaMap';
import { SantaCharacter } from './SantaCharacter';
import { HowToPlayModal } from './HowToPlayModal';
import { WeatherOverlay } from './WeatherOverlay';
import {
  GiftBoxOpeningAnimation,
  ConfettiBurstAnimation,
  useSantaAnimationTrigger
} from './SantaAnimations';
import {
  SantaMobileButton,
  SwipeableRoutePlanner,
  MobilePerformanceMonitor,
  useSantaMobile
} from './SantaMobileSystem';
import { initializeSantaSounds, getSantaSoundSystem } from './SantaSoundSystem';
import { getLevelById } from './levels';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';
import type {
  SantaLevel,
  SantaGameState,
  SantaGameResult,
  SantaStartOptions,
  SantaEmotion,
} from './types';

interface SantaGameProps {
  options: SantaStartOptions;
  attempts?: number;
  onWin: (result: SantaGameResult) => void;
  onBack: () => void;
}

const createInitialState = (level: SantaLevel): SantaGameState => ({
  currentNode: 'start',
  visitedNodes: ['start'],
  selectedPath: ['start'],
  selectedEdges: [],  // Track which specific edges are selected
  deliveredGifts: 0,
  // FIX: Count houses (nodes excluding start), not sum of gifts property
  // Per santa rule: 1 gift per house, display should show houses visited
  totalGifts: level.nodes.filter(n => n.type !== 'start').length,
  timeUsed: 0,
  timeRemaining: level.timeLimit,
  costUsed: 0,
  budgetRemaining: level.budget,
  currentVehicle: level.vehiclesAvailable[0] || 'walk',
  emotion: 'happy',
  phase: 'planning',
});

export function SantaGame({ options, attempts = 1, onWin, onBack }: SantaGameProps) {
  const { t } = useLanguage();
  const level = getLevelById(options.levelId);

  if (!level) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-100">
        <div className="text-center">
          <p className="text-xl text-gray-600">{t('game.levelNotFound') || 'Level not found'}</p>
          <Button onClick={onBack} className="mt-4">{t('common.back')}</Button>
        </div>
      </div>
    );
  }

  return <SantaGameInner level={level} options={options} attempts={attempts} onWin={onWin} onBack={onBack} />;
}

interface SantaGameInnerProps {
  level: SantaLevel;
  options: SantaStartOptions;
  attempts: number;
  onWin: (result: SantaGameResult) => void;
  onBack: () => void;
}

function SantaGameInner({ level, options, attempts, onWin, onBack }: SantaGameInnerProps) {
  const [gameState, setGameState] = useState<SantaGameState>(() => createInitialState(level));
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [soundSystemReady, setSoundSystemReady] = useState(false);

  // Mobile optimizations
  const { triggerHaptic, isLowEndDevice } = useSantaMobile();

  // Animation triggers
  const showGiftAnimation = useSantaAnimationTrigger(gameState.deliveredGifts > 0, 100);
  const showWinAnimation = useSantaAnimationTrigger(gameState.phase === 'complete', 200);

  // Initialize sound system
  useEffect(() => {
    const initSounds = async () => {
      try {
        await initializeSantaSounds({
          volume: 0.6,
          enableSounds: true,
          enableMusic: false,
          lowDataMode: isLowEndDevice
        });
        setSoundSystemReady(true);
      } catch (error) {
        console.warn('Sound system initialization failed:', error);
      }
    };

    initSounds();
  }, [isLowEndDevice]);

  // Enhanced sound effects using Santa sound system
  const playSantaSound = useCallback((effect: string) => {
    if (soundSystemReady) {
      const soundSystem = getSantaSoundSystem();
      soundSystem.play(effect as any);
    }
  }, [soundSystemReady]);

  // One-time gentle nudge after 2+ attempts (per design docs: scaffold before reveal)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (attempts < 2) return;

    const key = `santa_howto_nudge_shown_${level.id}`;
    if (localStorage.getItem(key) === '1') return;

    // Only nudge during planning phase
    if (gameState.phase !== 'planning') return;

    // Show the modal one time, but with user control to close
    setShowHowToPlay(true);
    localStorage.setItem(key, '1');
  }, [attempts, level.id, gameState.phase]);

  const { t } = useLanguage();

  // Planning time tracking (per ARCHITECT.md Commandment #8)
  const [planningStartTime] = useState(Date.now());
  const [pathsConsidered, setPathsConsidered] = useState(0);
  const [routeChanges, setRouteChanges] = useState(0);

  // Sound effects
  const { playClick, playCorrect, playVictory } = useSoundEffects({ preferSynth: true });

  // NEW: Determine tier-specific UI behavior
  const isExplorer = level.tier === 'explorer';
  const isPlanner = level.tier === 'planner';
  const showLiveTimer = level.tier === 'strategist' || level.tier === 'optimizer' || level.tier === 'master';

  // NEW: Timer that counts UP from game start (background tracking for all tiers)
  useEffect(() => {
    if (gameState.phase === 'complete' || gameState.phase === 'failed') {
      return;
    }

    const interval = setInterval(() => {
      // For strategist+ tiers with time limits, countdown the displayed timer
      if (level.timeLimit !== null && gameState.timeRemaining !== null) {
        setGameState(prev => ({
          ...prev,
          timeRemaining: prev.timeRemaining !== null ? Math.max(0, prev.timeRemaining - 1) : null,
        }));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState.phase, level.timeLimit, gameState.timeRemaining]);

  // Calculate Santa's emotion based on game state
  const getSantaEmotion = useCallback((): SantaEmotion => {
    if (gameState.phase === 'complete') return 'proud';
    if (gameState.phase === 'failed') return 'tired';
    if (gameState.phase === 'executing') return 'excited';

    if (gameState.timeRemaining !== null && gameState.timeRemaining < 10) return 'worried';
    if (gameState.selectedPath.length > 3) return 'thinking';

    return 'happy';
  }, [gameState]);

  // Handle node click - add to route
  const handleNodeClick = useCallback((nodeId: string) => {
    if (gameState.phase !== 'planning' || isAnimating) return;

    // Enhanced feedback for mobile
    triggerHaptic({ type: 'selection' });
    playSantaSound('pathSelect');

    // Track that user explored this option
    setPathsConsidered(prev => prev + 1);

    // Check if there's a valid path from the last node in route to this node
    const lastNode = gameState.selectedPath[gameState.selectedPath.length - 1];

    // Find ALL edges connecting these nodes, then pick the shortest (best default for node-click)
    const connectingEdges = level.edges.filter(
      e => ((e.from === lastNode && e.to === nodeId) || (e.to === lastNode && e.from === nodeId))
           && e.type !== 'blocked'
    );

    // Sort by baseTime to pick the shortest path when clicking a node
    const edge = connectingEdges.sort((a, b) => a.baseTime - b.baseTime)[0];

    if (edge) {
      setGameState(prev => ({
        ...prev,
        selectedPath: [...prev.selectedPath, nodeId],
        selectedEdges: [...prev.selectedEdges, edge.id],  // Store the edge ID
      }));
      setRouteChanges(prev => prev + 1);
    } else {
      // No valid path - provide feedback
      triggerHaptic({ type: 'impact' });
    }
  }, [gameState.phase, gameState.selectedPath, isAnimating, level.edges, triggerHaptic, playSantaSound]);

  // Handle edge click - select path
  const handleEdgeClick = useCallback((edgeId: string) => {
    if (gameState.phase !== 'planning' || isAnimating) return;

    playClick();
    setSelectedEdge(prev => prev === edgeId ? null : edgeId);
    setPathsConsidered(prev => prev + 1);

    // Find the edge and add destination to route
    const edge = level.edges.find(e => e.id === edgeId);
    if (edge && edge.type !== 'blocked') {
      const lastNode = gameState.selectedPath[gameState.selectedPath.length - 1];

      // Determine which node to add
      let nextNode: string | null = null;
      if (edge.from === lastNode) {
        nextNode = edge.to;
      } else if (edge.to === lastNode) {
        nextNode = edge.from;
      }

      if (nextNode && !gameState.selectedPath.includes(nextNode)) {
        setGameState(prev => ({
          ...prev,
          selectedPath: [...prev.selectedPath, nextNode!],
          // CRITICAL FIX: Store the actual edge ID that was clicked
          selectedEdges: [...prev.selectedEdges, edgeId],
        }));
        setRouteChanges(prev => prev + 1);
      }
    }
  }, [gameState.phase, gameState.selectedPath, isAnimating, level.edges, playClick]);

  // Reset route
  const handleResetRoute = useCallback(() => {
    setGameState(prev => ({
      ...prev,
      selectedPath: ['start'],
      selectedEdges: [],  // Also reset selected edges
    }));
    setSelectedEdge(null);
    setRouteChanges(prev => prev + 1);
  }, []);

  // Execute the planned route
  const handleStartDelivery = useCallback(async () => {
    if (gameState.selectedPath.length < 2) return;

    // Record planning time
    const finalPlanningTime = Date.now() - planningStartTime;

    // Start delivery with sleigh whoosh sound
    playSantaSound('sleighWhoosh');
    triggerHaptic({ type: 'medium' });

    setIsAnimating(true);
    setGameState(prev => ({ ...prev, phase: 'executing' }));

    // Animate through each step
    let totalTime = 0;
    let totalCost = 0;
    // FIX: Track unique houses delivered to prevent double-counting on revisits
    const housesDeliveredSet = new Set<string>();

    for (let i = 1; i < gameState.selectedPath.length; i++) {
      const fromNode = gameState.selectedPath[i - 1];
      const toNode = gameState.selectedPath[i];

      // CRITICAL FIX: Use the stored edge ID from selectedEdges array
      // This ensures we use the EXACT edge the user clicked, not just any edge between nodes
      const edgeId = gameState.selectedEdges[i - 1];
      let edge = edgeId ? level.edges.find(e => e.id === edgeId) : null;

      // Fallback: if no stored edge (legacy/node-click), find any matching edge
      if (!edge) {
        edge = level.edges.find(
          e => (e.from === fromNode && e.to === toNode) || (e.to === fromNode && e.from === toNode)
        );
      }

      if (edge) {
        // Play movement sound based on path type
        if (edge.type === 'snowy') {
          playSantaSound('sleighWhoosh');
        } else if (edge.type === 'toll') {
          playSantaSound('bellChime');
        }

        totalTime += edge.baseTime;
        totalCost += edge.cost;

        // Animate movement with dynamic timing based on edge type
        const animationDuration = Math.max(500, edge.baseTime * 50); // Scale with travel time
        await new Promise(resolve => setTimeout(resolve, animationDuration));

        setGameState(prev => ({
          ...prev,
          currentNode: toNode,
          visitedNodes: [...prev.visitedNodes, toNode],
          timeUsed: totalTime,
          costUsed: totalCost,
          timeRemaining: level.timeLimit ? level.timeLimit - totalTime : null,
        }));

        // Count gifts - FIX: Only count each house ONCE (1 gift per house rule)
        const targetNode = level.nodes.find(n => n.id === toNode);
        if (targetNode && targetNode.type !== 'start' && !housesDeliveredSet.has(toNode)) {
          housesDeliveredSet.add(toNode);

          // Enhanced delivery feedback
          playSantaSound('deliveryComplete');
          triggerHaptic({ type: 'impact' });

          setGameState(prev => ({
            ...prev,
            deliveredGifts: housesDeliveredSet.size,
          }));

          // ✨ Delivery Animation Pause: visual delight
          // Allows time for the gift animation to play at the house
          await new Promise(resolve => setTimeout(resolve, 800));
        }
      }
    }

    // FIX: Use housesDeliveredSet.size for accurate count
    const deliveredGifts = housesDeliveredSet.size;

    // Check completion
    const allHousesVisited = level.nodes
      .filter(n => n.type !== 'start')
      .every(n => gameState.selectedPath.includes(n.id));

    const completed = allHousesVisited &&
      (level.timeLimit === null || totalTime <= level.timeLimit);

    setIsAnimating(false);
    setGameState(prev => ({
      ...prev,
      phase: completed ? 'complete' : 'failed',
      emotion: completed ? 'proud' : 'tired',
    }));

    if (completed) {
      // Enhanced victory feedback
      playSantaSound('levelWin');
      triggerHaptic({ type: 'notification' });

      // Delayed victory fanfare for extra celebration
      setTimeout(() => {
        playSantaSound('victoryFanfare');
        triggerHaptic({ type: 'heavy' });
      }, 500);
    } else {
      // Failure feedback
      triggerHaptic({ type: 'impact' });
    }

    // Calculate result
    const totalHouses = level.nodes.filter(n => n.type !== 'start').length;
    const deliveryCompletionRate = totalHouses > 0 ? deliveredGifts / totalHouses : 0;

    const result: SantaGameResult = {
      levelId: level.id,
      tier: options.tier,
      completed,
      attempts: 1,
      housesDelivered: deliveredGifts,
      totalHouses,
      timeUsed: totalTime,
      optimalTime: level.optimalTime,
      costUsed: totalCost,
      optimalCost: level.optimalCost,
      timeEfficiency: level.optimalTime > 0
        ? Math.min(100, Math.max(0, 100 - ((totalTime - level.optimalTime) / level.optimalTime) * 100))
        : 100,
      costEfficiency: level.optimalCost >= 0
        ? (level.optimalCost === 0 && totalCost === 0)
          ? 100
          : Math.min(100, Math.max(0, 100 - ((totalCost - level.optimalCost) / Math.max(1, level.optimalCost)) * 100))
        : 100,
      overallEfficiency: 0, // Calculated below
      planningTimeMs: finalPlanningTime,
      pathsConsidered,
      routeChanges,
      isNewPersonalBest: false, // TODO: Compare with stored best
      previousBestEfficiency: null,
      route: gameState.selectedPath,
      routeEdges: gameState.selectedEdges,
    };

    // Overall efficiency factors in: time, cost, delivery completion, AND planning quality
    // Per MASTER_DESIGN_FRAMEWORK: "Thou Shalt Make Thinking Visible" + track planning time

    // 1. Base efficiency from time + cost
    const baseEfficiency = (result.timeEfficiency + result.costEfficiency) / 2;

    // 2. Delivery completion is CRITICAL - if not all houses, efficiency is scaled down
    // Delivering 1/3 houses = 33% of potential efficiency
    const completionAdjustedEfficiency = baseEfficiency * deliveryCompletionRate;

    // 3. Planning quality bonus (per framework: reward "thoughtful planning 30+ seconds")
    // Only applies if delivery was completed - no bonus for incomplete deliveries
    let planningBonus = 0;
    if (completed && finalPlanningTime >= 30000) {
      // Took 30+ seconds to plan = thoughtful approach, small bonus (max 5%)
      planningBonus = Math.min(5, Math.floor((finalPlanningTime - 30000) / 10000) + 2);
    } else if (completed && finalPlanningTime >= 10000) {
      // Took 10-30 seconds = some planning
      planningBonus = 1;
    }
    // Note: Rushing (<10s) gets no bonus, but also no penalty - consequence is natural inefficiency

    // 4. Paths explored bonus (per framework: reward exploration)
    let explorationBonus = 0;
    if (completed && pathsConsidered >= 3) {
      // Explored multiple options before deciding
      explorationBonus = Math.min(3, pathsConsidered - 2);
    }

    // Final efficiency: capped at 100%
    result.overallEfficiency = Math.min(100, Math.round(
      completionAdjustedEfficiency + planningBonus + explorationBonus
    ));

    // Delay before showing win screen
    setTimeout(() => {
      onWin(result);
    }, 1500);

  }, [
    gameState.selectedPath,
    gameState.selectedEdges,  // CRITICAL: needed to use correct edges during execution
    level,
    options.tier,
    planningStartTime,
    pathsConsidered,
    routeChanges,
    playCorrect,
    playVictory,
    onWin,
  ]);


  const santaEmotion = getSantaEmotion();
  const canStartDelivery = gameState.selectedPath.length >= 2 && gameState.phase === 'planning';

  // Mobile Context Menu State
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <MobilePerformanceMonitor
      onLowPerformance={(fps) => {
        console.warn(`Santa Game: Low performance detected (${fps} FPS)`);
        // Could disable some animations here if needed
      }}
    >
      <SwipeableRoutePlanner
        onSwipeLeft={() => triggerHaptic({ type: 'light' })}
        onSwipeRight={() => triggerHaptic({ type: 'light' })}
        className="fixed inset-0 bg-gradient-to-b from-sky-200 to-sky-100 overflow-hidden font-kid select-none"
      >

      {/* GLOBAL: Weather Overlay - Subtle snow for all levels, heavier for hard ones? */}
      <WeatherOverlay type="snow" intensity={level.tier === 'explorer' ? 'light' : 'medium'} />

      {/*
        LAYER 1: GAME CANVAS
        Takes up maximum screen real estate.
      */}
      <div className="absolute inset-0 z-0 flex items-center justify-center p-0 pb-32 sm:pb-24">
        {/* Map Container */}
        <div className="relative w-full h-full max-w-6xl transition-all duration-500 ease-in-out">
          <SantaMap
            level={level}
            gameState={gameState}
            onNodeClick={handleNodeClick}
            onEdgeClick={handleEdgeClick}
            selectedEdge={selectedEdge}
            isAnimating={isAnimating}
            className="w-full h-full"
          />

          {/* Gift Delivery Animations */}
          <AnimatePresence>
            {gameState.deliveredGifts > 0 && (
              <>
                <GiftBoxOpeningAnimation
                  trigger={showGiftAnimation}
                  size="medium"
                  className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
                  onComplete={() => {
                    // Animation complete
                  }}
                />
              </>
            )}
          </AnimatePresence>

          {/* Victory Animation */}
          <AnimatePresence>
            {gameState.phase === 'complete' && (
              <ConfettiBurstAnimation
                trigger={showWinAnimation}
                size="large"
                className="absolute top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30"
                onComplete={() => {
                  // Victory animation complete
                }}
              />
            )}
          </AnimatePresence>

          {/* Floating Route Badge - Simplified for Mobile */}
          <AnimatePresence>
            {gameState.selectedPath.length > 1 && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={cn(
                  "absolute top-24 left-4 bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-lg max-w-[150px] sm:max-w-xs z-10",
                  isExplorer && "top-20" // Adjust for Explorer layout
                )}
              >
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 px-1">
                  {t('game.santa.ui.yourJourney')}
                </div>
                <div className="flex flex-wrap gap-1">
                  <span className="text-xl">🎅</span>
                  <span className="text-gray-400 text-xs flex items-center">→</span>
                  <span className="text-sm font-bold text-blue-600 bg-blue-50 px-1.5 rounded-md">
                    {gameState.selectedPath.length - 1} {isExplorer ? '' : 'stops'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/*
        LAYER 2: UI CHROME
        Fixed Header & Footer logic per UX principles.
      */}
      <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between safe-area-inset">

        {/* --- HEADER: Low Profile --- */}
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="p-3 flex items-start justify-between pointer-events-auto"
        >
          {/* Back / Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            className="h-10 w-10 bg-white/40 hover:bg-white/60 backdrop-blur-md shadow-sm rounded-full text-slate-700"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>

          {/* Level Title & Stats Capsule */}
          <div className="flex flex-col items-center gap-2">

            {/* Main Status Capsule */}
            <div className="flex items-center gap-0.5 bg-white/80 backdrop-blur-md p-1 pl-1.5 rounded-full shadow-lg border border-white/40 ring-1 ring-black/5 mx-auto">
              {/* Santa Emotional Avatar */}
              <div className="relative">
                <SantaCharacter size="small" emotion={santaEmotion} className="h-9 w-9" />
                {/* Thinking Indicator */}
                {gameState.phase === 'planning' && gameState.selectedPath.length > 2 && (
                  <motion.div
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 text-xs bg-yellow-400 rounded-full w-4 h-4 flex items-center justify-center shadow-sm border border-white"
                  >
                    🤔
                  </motion.div>
                )}
              </div>

              {/* Age-Specific Stats Display */}
              {!isExplorer && !isPlanner && (
                <div className="flex items-center gap-2 px-2 border-l border-gray-200 ml-1">
                  {/* Timer - ONLY for Strategist+ tiers */}
                  {showLiveTimer && level.timeLimit !== null && (
                    <div className={cn(
                      "flex items-center gap-1 font-mono font-bold text-sm",
                      gameState.timeRemaining !== null && gameState.timeRemaining < 10 ? "text-red-600 animate-pulse" : "text-slate-600"
                    )}>
                      <Clock className="h-3.5 w-3.5" />
                      {gameState.timeRemaining ?? level.timeLimit}
                    </div>
                  )}

                  {/* Divider */}
                  {showLiveTimer && level.timeLimit !== null && <span className="text-gray-300">|</span>}

                  {/* Gifts */}
                  <div className={cn("flex items-center gap-1 font-mono font-bold text-sm text-slate-600")}>
                    <Gift className="h-3.5 w-3.5" />
                    <span>{gameState.deliveredGifts}/{gameState.totalGifts}</span>
                  </div>
                </div>
              )}

              {/* Planner Mode: Show encouragement instead of timer */}
              {isPlanner && (
                <div className="flex items-center gap-2 px-2 border-l border-gray-200 ml-1">
                  <span className="text-xs font-medium text-green-700 whitespace-nowrap">
                    {t('game.santa.planning.takeYourTime')}
                  </span>
                </div>
              )}

              {/* Explorer Mode: Just show simple level name */}
              {isExplorer && (
                <span className="px-3 font-bold text-slate-700 text-sm">
                  {level.name}
                </span>
              )}
            </div>

            {/* Hint Chip (Auto-appears for young kids) */}
            <AnimatePresence>
               {isExplorer && level.hint && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-sky-100/90 text-sky-800 text-xs font-bold px-3 py-1 rounded-full shadow-sm border border-sky-200"
                >
                  💡 {level.hint}
                </motion.div>
              )}
            </AnimatePresence>

          </div>

          {/* Context Options Trigger (More Menu) */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={cn(
               "h-10 w-10 backdrop-blur-md shadow-sm rounded-full transition-colors",
               isMenuOpen ? "bg-slate-800 text-white" : "bg-white/40 text-slate-700 hover:bg-white/60"
            )}
          >
            <Menu className="h-6 w-6" />
          </Button>
        </motion.header>


        {/* --- FOOTER: Critical Action Zone --- */}
        <div className="pointer-events-auto flex flex-col items-center w-full z-20">

          {/* Action Helper / Context Menu (Collapsible) */}
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="mb-4 flex gap-3 p-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50"
              >
                <Button
                   variant="ghost"
                   className="flex-col gap-1 h-auto py-2 px-4 hover:bg-sky-50 rounded-xl"
                   onClick={() => setShowHowToPlay(true)}
                >
                  <div className="bg-sky-100 p-2 rounded-full text-sky-600">
                    <HelpCircle className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-600 uppercase">Help</span>
                </Button>

                <div className="w-px bg-gray-200 my-2"></div>

                <Button
                   variant="ghost"
                   className="flex-col gap-1 h-auto py-2 px-4 hover:bg-red-50 rounded-xl"
                   onClick={handleResetRoute}
                   disabled={gameState.selectedPath.length < 2 || isAnimating}
                >
                  <div className={cn("p-2 rounded-full", gameState.selectedPath.length < 2 ? "bg-gray-100 text-gray-400" : "bg-red-100 text-red-600")}>
                    <RotateCcw className="h-5 w-5" />
                  </div>
                  <span className="text-[10px] font-bold text-slate-600 uppercase">Reset</span>
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Primary CTA Button (Sticky Bottom) - Enhanced Mobile */}
          <motion.div
            className="w-full max-w-md px-4 pb-6 sm:pb-8"
            initial={{ y: 100 }}
            animate={{ y: 0 }}
          >
            <SantaMobileButton
              onClick={handleStartDelivery}
              disabled={!canStartDelivery || isAnimating}
              hapticPattern={{ type: 'impact' }}
              baseSize={64}
              variant="primary"
              className={cn(
                'w-full h-16 sm:h-20 text-xl sm:text-2xl font-black rounded-[2rem] transition-all relative overflow-hidden group',
                isAnimating
                  ? 'bg-gradient-to-r from-orange-400 to-orange-500 border-none shadow-none cursor-default'
                  : canStartDelivery
                    ? 'bg-gradient-to-b from-green-500 to-green-600 border-b-4 border-green-700 shadow-[0_8px_20px_rgba(22,163,74,0.4)] hover:translate-y-[1px] hover:border-b-[3px] active:translate-y-[3px] active:border-b-0'
                    : 'bg-slate-200 text-slate-400 border-b-4 border-slate-300'
              )}
            >
              {/* Inner Glow Effect */}
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />

              <span className="flex items-center justify-center gap-3 drop-shadow-sm relative z-10">
                {isAnimating ? (
                   <>
                     <span className="animate-spin text-2xl">❄️</span>
                     {t('game.santa.ui.delivering')}
                   </>
                ) : (
                   <>
                     {canStartDelivery ? <Play className="h-8 w-8 fill-current" /> : <Gift className="h-6 w-6 opacity-50" />}
                     {canStartDelivery ? t('game.santa.ui.startDelivery') : t('game.santa.startScreen.planRoute')}
                   </>
                )}
              </span>
            </SantaMobileButton>
          </motion.div>

        </div>
      </div>

      {/* How to Play Modal */}
      <HowToPlayModal isOpen={showHowToPlay} onClose={() => setShowHowToPlay(false)} />
      </SwipeableRoutePlanner>
    </MobilePerformanceMonitor>
  );
}

// Helper icon
const MapIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
    <line x1="9" x2="9" y1="3" y2="18" />
    <line x1="15" x2="15" y1="6" y2="21" />
  </svg>
);

// NOTE: SantaGame is already a named export above.
// Avoid default export to prevent TS2323 redeclare/export conflicts.
