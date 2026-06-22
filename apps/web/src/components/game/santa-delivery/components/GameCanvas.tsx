/**
 * GameCanvas — map + animation layer for SantaGame.
 *
 * Extracted from SantaGame.tsx to keep that file under 150 LOC.
 * Renders: weather overlay, SantaMap, gift/victory animations, route badge.
 *
 * @see SantaGame.tsx
 */
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { SantaMap } from '../SantaMap';
import { WeatherOverlay } from '../WeatherOverlay';
import {
  GiftBoxOpeningAnimation,
  ConfettiBurstAnimation,
  useSantaAnimationTrigger,
} from '../SantaAnimations';
import type { SantaLevel, SantaGameState } from '../types';

interface GameCanvasProps {
  readonly level: SantaLevel;
  readonly gameState: SantaGameState;
  readonly selectedEdge: string | null;
  readonly isAnimating: boolean;
  readonly isExplorer: boolean;
  readonly onNodeClick: (id: string) => void;
  readonly onEdgeClick: (id: string) => void;
  readonly t: (key: string) => string;
}

/** Full-screen map layer: weather ↦ map ↦ animations ↦ route badge. */
export function GameCanvas({
  level,
  gameState,
  selectedEdge,
  isAnimating,
  isExplorer,
  onNodeClick,
  onEdgeClick,
  t,
}: GameCanvasProps) {
  const showGiftAnimation = useSantaAnimationTrigger(gameState.deliveredGifts > 0, 100);
  const showWinAnimation = useSantaAnimationTrigger(gameState.phase === 'complete', 200);

  return (
    <>
      <WeatherOverlay type="snow" intensity={level.tier === 'explorer' ? 'light' : 'medium'} />

      <div className="absolute inset-0 z-0 flex items-center justify-center p-0 pb-32 sm:pb-24">
        <div className="relative w-full h-full max-w-6xl transition-all duration-500 ease-in-out">
          <SantaMap
            level={level}
            gameState={gameState}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            selectedEdge={selectedEdge}
            isAnimating={isAnimating}
            className="w-full h-full"
          />

          {/* Gift delivery animation */}
          <AnimatePresence>
            {gameState.deliveredGifts > 0 && (
              <GiftBoxOpeningAnimation
                trigger={showGiftAnimation}
                size="medium"
                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
                onComplete={() => {}}
              />
            )}
          </AnimatePresence>

          {/* Victory confetti */}
          <AnimatePresence>
            {gameState.phase === 'complete' && (
              <ConfettiBurstAnimation
                trigger={showWinAnimation}
                size="large"
                className="absolute top-1/4 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-30"
                onComplete={() => {}}
              />
            )}
          </AnimatePresence>

          {/* Floating route badge */}
          <AnimatePresence>
            {gameState.selectedPath.length > 1 && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={cn(
                  'absolute top-24 left-4 bg-white/90 backdrop-blur-md rounded-2xl p-2 shadow-lg max-w-[150px] sm:max-w-xs z-10',
                  isExplorer && 'top-20',
                )}
              >
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 px-1">
                  {t('game.santa.ui.yourJourney')}
                </div>
                <div className="flex flex-wrap gap-1">
                  <span className="text-xl">🎅</span>
                  <span className="text-gray-400 text-xs flex items-center">→</span>
                  <span className="text-sm font-bold text-blue-600 bg-blue-50 px-1.5 rounded-md">
                    {gameState.selectedPath.length - 1}
                    {isExplorer ? '' : ' stops'}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}

