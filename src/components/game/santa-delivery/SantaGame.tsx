/**
 * Santa's Delivery - Main Game Component
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #1: No MCQ - path selection with consequences
 * - ARCHITECT.md Commandment #8: Track planning time
 * - MASTER_DESIGN_FRAMEWORK.md: Age-appropriate feedback
 */

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Play, RotateCcw, Clock, Coins, Gift, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SantaMap } from './SantaMap';
import { SantaCharacter } from './SantaCharacter';
import { HowToPlayModal } from './HowToPlayModal';
import { getLevelById } from './levels';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type {
  SantaLevel,
  SantaGameState,
  SantaGameResult,
  SantaStartOptions,
  SantaEmotion,
} from './types';

interface SantaGameProps {
  options: SantaStartOptions;
  onWin: (result: SantaGameResult) => void;
  onBack: () => void;
}

const createInitialState = (level: SantaLevel): SantaGameState => ({
  currentNode: 'start',
  visitedNodes: ['start'],
  selectedPath: ['start'],
  deliveredGifts: 0,
  totalGifts: level.nodes.reduce((sum, n) => sum + n.gifts, 0),
  timeUsed: 0,
  timeRemaining: level.timeLimit,
  costUsed: 0,
  budgetRemaining: level.budget,
  currentVehicle: level.vehiclesAvailable[0] || 'walk',
  emotion: 'happy',
  phase: 'planning',
});

export function SantaGame({ options, onWin, onBack }: SantaGameProps) {
  const level = getLevelById(options.levelId);

  if (!level) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-sky-100">
        <div className="text-center">
          <p className="text-xl text-gray-600">Level not found</p>
          <Button onClick={onBack} className="mt-4">Go Back</Button>
        </div>
      </div>
    );
  }

  return <SantaGameInner level={level} options={options} onWin={onWin} onBack={onBack} />;
}

interface SantaGameInnerProps {
  level: SantaLevel;
  options: SantaStartOptions;
  onWin: (result: SantaGameResult) => void;
  onBack: () => void;
}

function SantaGameInner({ level, options, onWin, onBack }: SantaGameInnerProps) {
  const [gameState, setGameState] = useState<SantaGameState>(() => createInitialState(level));
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  // Planning time tracking (per ARCHITECT.md Commandment #8)
  const [planningStartTime] = useState(Date.now());
  const [planningTimeMs, setPlanningTimeMs] = useState(0);
  const [pathsConsidered, setPathsConsidered] = useState(0);
  const [routeChanges, setRouteChanges] = useState(0);

  // Sound effects
  const { playClick, playCorrect, playVictory } = useSoundEffects({ preferSynth: true });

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

    playClick();

    // Track that user explored this option
    setPathsConsidered(prev => prev + 1);

    // Check if there's a valid path from the last node in route to this node
    const lastNode = gameState.selectedPath[gameState.selectedPath.length - 1];
    const edge = level.edges.find(
      e => (e.from === lastNode && e.to === nodeId) || (e.to === lastNode && e.from === nodeId)
    );

    if (edge && edge.type !== 'blocked') {
      setGameState(prev => ({
        ...prev,
        selectedPath: [...prev.selectedPath, nodeId],
      }));
      setRouteChanges(prev => prev + 1);
    }
  }, [gameState.phase, gameState.selectedPath, isAnimating, level.edges, playClick]);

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
    }));
    setSelectedEdge(null);
    setRouteChanges(prev => prev + 1);
  }, []);

  // Execute the planned route
  const handleStartDelivery = useCallback(async () => {
    if (gameState.selectedPath.length < 2) return;

    // Record planning time
    const finalPlanningTime = Date.now() - planningStartTime;
    setPlanningTimeMs(finalPlanningTime);

    setIsAnimating(true);
    setGameState(prev => ({ ...prev, phase: 'executing' }));

    // Animate through each step
    let totalTime = 0;
    let totalCost = 0;
    let deliveredGifts = 0;

    for (let i = 1; i < gameState.selectedPath.length; i++) {
      const fromNode = gameState.selectedPath[i - 1];
      const toNode = gameState.selectedPath[i];

      // Find the edge
      const edge = level.edges.find(
        e => (e.from === fromNode && e.to === toNode) || (e.to === fromNode && e.from === toNode)
      );

      if (edge) {
        totalTime += edge.baseTime;
        totalCost += edge.cost;

        // Animate movement
        await new Promise(resolve => setTimeout(resolve, 500));

        setGameState(prev => ({
          ...prev,
          currentNode: toNode,
          visitedNodes: [...prev.visitedNodes, toNode],
          timeUsed: totalTime,
          costUsed: totalCost,
          timeRemaining: level.timeLimit ? level.timeLimit - totalTime : null,
        }));

        // Count gifts
        const targetNode = level.nodes.find(n => n.id === toNode);
        if (targetNode && targetNode.gifts > 0) {
          deliveredGifts += targetNode.gifts;
          playCorrect();
          setGameState(prev => ({
            ...prev,
            deliveredGifts,
          }));

          // ✨ Delivery Animation Pause: visual delight
          // Allows time for the gift animation to play at the house
          await new Promise(resolve => setTimeout(resolve, 600));
        }
      }
    }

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
      playVictory();
    }

    // Calculate result
    const result: SantaGameResult = {
      levelId: level.id,
      tier: options.tier,
      completed,
      housesDelivered: deliveredGifts,
      totalHouses: level.nodes.filter(n => n.type !== 'start').length,
      timeUsed: totalTime,
      optimalTime: level.optimalTime,
      costUsed: totalCost,
      optimalCost: level.optimalCost,
      timeEfficiency: level.optimalTime > 0
        ? Math.max(0, 100 - ((totalTime - level.optimalTime) / level.optimalTime) * 100)
        : 100,
      costEfficiency: level.optimalCost >= 0
        ? (level.optimalCost === 0 && totalCost === 0)
          ? 100
          : Math.max(0, 100 - ((totalCost - level.optimalCost) / Math.max(1, level.optimalCost)) * 100)
        : 100,
      overallEfficiency: 0, // Calculated below
      planningTimeMs: finalPlanningTime,
      pathsConsidered,
      routeChanges,
      isNewPersonalBest: false, // TODO: Compare with stored best
      previousBestEfficiency: null,
      route: gameState.selectedPath,
    };

    result.overallEfficiency = (result.timeEfficiency + result.costEfficiency) / 2;

    // Delay before showing win screen
    setTimeout(() => {
      onWin(result);
    }, 1500);

  }, [
    gameState.selectedPath,
    level,
    options.tier,
    planningStartTime,
    pathsConsidered,
    routeChanges,
    playCorrect,
    playVictory,
    onWin,
  ]);

  // Reset game
  const handleReset = useCallback(() => {
    setGameState(createInitialState(level));
    setSelectedEdge(null);
    setIsAnimating(false);
    setPathsConsidered(0);
    setRouteChanges(0);
  }, [level]);

  const santaEmotion = getSantaEmotion();
  const canStartDelivery = gameState.selectedPath.length >= 2 && gameState.phase === 'planning';

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-sky-200 to-sky-100 overflow-hidden font-kid">
      {/*
        LAYER 1: GAME CANVAS
        Centered, aspect-ratio locked, scales to fit without cropping.
      */}
      <div className="absolute inset-0 flex items-center justify-center p-4 pb-24 sm:pb-32">
        <div className="relative w-full h-full max-w-5xl max-h-[85vh] aspect-[4/3] mx-auto">
          <SantaMap
            level={level}
            gameState={gameState}
            onNodeClick={handleNodeClick}
            onEdgeClick={handleEdgeClick}
            selectedEdge={selectedEdge}
            className="w-full h-full drop-shadow-xl"
          />

          {/* Floating Route Display (Attached to Canvas) */}
          {gameState.selectedPath.length > 1 && (
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 bg-white/90 backdrop-blur-md rounded-2xl p-3 shadow-lg max-w-[200px] sm:max-w-xs animate-in slide-in-from-left-2">
              <div className="text-xs sm:text-sm font-bold text-gray-700 mb-1">Your Route:</div>
              <div className="flex flex-wrap gap-1">
                {gameState.selectedPath.map((nodeId, index) => (
                  <span key={`${nodeId}-${index}`} className="flex items-center">
                    <span className={cn(
                      'px-1.5 py-0.5 rounded text-[10px] sm:text-xs font-bold',
                      nodeId === 'start' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                    )}>
                      {nodeId === 'start' ? '🎅' : '🏠'}
                      {nodeId.replace('house', '')}
                    </span>
                    {index < gameState.selectedPath.length - 1 && (
                      <span className="mx-0.5 text-gray-400">→</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/*
        LAYER 2: UI OVERLAY
        Floating elements above the canvas. pointer-events-none allows clicking through to map.
        Children must re-enable pointer-events-auto.
      */}
      <div className="absolute inset-0 pointer-events-none flex flex-col justify-between safe-area-inset">

        {/* Header Bar */}
        <header className="p-2 sm:p-4 flex items-start justify-between pointer-events-auto bg-gradient-to-b from-white/90 to-transparent pb-8">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="flex items-center gap-2 bg-white/50 hover:bg-white/80 backdrop-blur shadow-sm rounded-full"
            >
              <ArrowLeft className="h-5 w-5" />
              <span className="hidden sm:inline font-bold">Back</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHowToPlay(true)}
              className="flex items-center gap-2 bg-blue-500/90 hover:bg-blue-600 text-white backdrop-blur shadow-sm rounded-full"
              title="How to Play"
            >
              <HelpCircle className="h-5 w-5" />
              <span className="hidden sm:inline font-bold">How to Play</span>
            </Button>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 bg-white/90 backdrop-blur-md p-1.5 rounded-full shadow-md border border-white/50">
            {/* Level Info */}
            <div className="flex items-center gap-2 px-3 border-r border-gray-200">
               <SantaCharacter size="small" emotion={santaEmotion} className="h-8 w-8" />
               <span className="font-bold text-sm sm:text-base text-gray-700 hidden sm:inline">{level.name}</span>
            </div>

            {/* Stats Capsules */}
            {level.timeLimit !== null && (
              <div className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-colors',
                gameState.timeRemaining !== null && gameState.timeRemaining < 10
                  ? 'bg-red-100 text-red-700 animate-pulse'
                  : 'bg-blue-50 text-blue-700'
              )}>
                <Clock className="h-4 w-4" />
                <span className="font-bold text-sm sm:text-base font-mono">
                  {gameState.timeRemaining ?? level.timeLimit}s
                </span>
              </div>
            )}

            {/* Gifts */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-green-700">
              <Gift className="h-4 w-4" />
              <span className="font-bold text-sm sm:text-base font-mono">
                {gameState.deliveredGifts}/{gameState.totalGifts}
              </span>
            </div>
          </div>

          <div className="w-[70px] hidden sm:block"></div> {/* Spacer for symmetry */}
        </header>

        {/* Footer Controls - Bottom Thumb Zone */}
        <footer className="pointer-events-auto flex flex-col items-center gap-3 p-4 pb-6 sm:pb-8 bg-gradient-to-t from-white/95 via-white/80 to-transparent">

          {/* Hint Toast (for young kids) */}
          {level.ageGroup === '3-5' && level.hint && (
            <div className="bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm text-gray-600 animate-bounce-gentle border border-blue-100">
              💡 {level.hint}
            </div>
          )}

          <div className="flex items-center justify-center gap-4 w-full max-w-xl mx-auto">
             <Button
              variant="outline"
              size="icon"
              onClick={handleResetRoute}
              disabled={gameState.selectedPath.length < 2 || isAnimating}
              className="h-16 w-16 rounded-2xl bg-white shadow-[0_4px_0_0_rgba(0,0,0,0.1)] border-2 border-gray-200 hover:bg-gray-50 hover:border-gray-300 active:shadow-none active:translate-y-[4px] transition-all text-gray-500"
              title="Reset Route"
            >
              <RotateCcw className="h-7 w-7" />
            </Button>

            <Button
              onClick={handleStartDelivery}
              disabled={!canStartDelivery || isAnimating}
              className={cn(
                'flex-1 h-20 text-xl sm:text-2xl font-black rounded-3xl transition-all transform',
                'bg-gradient-to-b from-red-500 to-red-600 border-2 border-red-700',
                'shadow-[0_6px_0_0_#991b1b] hover:shadow-[0_8px_0_0_#991b1b] hover:translate-y-[-2px] hover:brightness-110',
                'active:shadow-none active:translate-y-[6px] active:border-t-4',
                'disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none disabled:bg-gray-300 disabled:border-gray-400',
                isAnimating && 'bg-orange-500 border-orange-700 shadow-[0_6px_0_0_#c2410c]'
              )}
            >
              <span className="flex items-center justify-center gap-3 drop-shadow-md">
                {isAnimating ? (
                  <>🚀 Delivering...</>
                ) : (
                  <>
                    <Play className="h-8 w-8 fill-current" />
                    START DELIVERY
                  </>
                )}
              </span>
            </Button>
          </div>
        </footer>
      </div>

      {/* How to Play Modal */}
      <HowToPlayModal isOpen={showHowToPlay} onClose={() => setShowHowToPlay(false)} />
    </div>
  );
}

export default SantaGame;
