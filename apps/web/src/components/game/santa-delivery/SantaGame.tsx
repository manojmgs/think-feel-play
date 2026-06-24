/**
 * Santa's Delivery — Main Game Component (orchestrator).
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #1: No MCQ — path selection with consequences
 * - ARCHITECT.md Commandment #8: Track planning time
 * - MASTER_DESIGN_FRAMEWORK.md: Age-appropriate feedback
 *
 * Heavy logic is delegated to:
 *   hooks/useDeliveryExecution.ts  — async route execution pipeline
 *   hooks/useRouteBuilder.ts       — node/edge/reset handlers
 *   components/GameCanvas.tsx      — map + animations layer
 *   components/GameHeader.tsx      — top chrome
 *   components/GameFooter.tsx      — sticky CTA + context menu
 */
import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { HowToPlayModal } from './HowToPlayModal';
import { MobilePerformanceMonitor, SwipeableRoutePlanner, useSantaMobile } from './SantaMobileSystem';
import { initializeSantaSounds, getSantaSoundSystem } from './engine/santaSounds';
import type { SantaSoundEffect } from './engine/santaSounds';
import { getLevelById, createInitialState } from './engine';
import { useSantaTTS } from './hooks/useSantaTTS';
import { SantaSaysChip } from './components/SantaSaysChip';
import { MissionIntro } from './components/cutscene/MissionIntro';
import { GameCanvas } from './components/GameCanvas';
import { GameHeader } from './components/GameHeader';
import { GameFooter } from './components/GameFooter';
import { VehicleDock } from './components/VehicleDock';
import { RouteCostMeter } from './components/RouteCostMeter';
import { useDeliveryExecution } from './hooks/useDeliveryExecution';
import { useRouteBuilder } from './hooks/useRouteBuilder';
import { projectRouteCost } from './engine';
import type { StoryPhase } from './engine';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SantaLevel, SantaGameState, SantaGameResult, SantaStartOptions, SantaEmotion, VehicleType } from './types';

interface SantaGameProps {
  options: SantaStartOptions;
  attempts?: number;
  playerAge?: number;
  onWin: (result: SantaGameResult) => void;
  onBack: () => void;
}

export function SantaGame({ options, attempts = 1, playerAge, onWin, onBack }: SantaGameProps) {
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
  return <SantaGameInner level={level} options={options} attempts={attempts} playerAge={playerAge} onWin={onWin} onBack={onBack} />;
}

interface SantaGameInnerProps { level: SantaLevel; options: SantaStartOptions; attempts: number; playerAge?: number; onWin: (result: SantaGameResult) => void; onBack: () => void; }

function SantaGameInner({ level, options, attempts, playerAge, onWin, onBack }: SantaGameInnerProps) {
  const { t, language } = useLanguage();
  const [gameState, setGameState] = useState<SantaGameState>(() => createInitialState(level));
  const [selectedEdge, setSelectedEdge] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [soundSystemReady, setSoundSystemReady] = useState(false);
  const [planningStartTime, setPlanningStartTime] = useState(Date.now());
  const [pathsConsidered, setPathsConsidered] = useState(0);
  const [routeChanges, setRouteChanges] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Rich scripted opening — first-ever attempt only; auto-skips on replay.
  const [showIntro, setShowIntro] = useState(attempts <= 1);

  // Reset the planning clock when the cutscene ends so intro time isn't
  // counted as planning time (keeps planningTimeMs honest).
  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setPlanningStartTime(Date.now());
  }, []);

  const { triggerHaptic, isLowEndDevice } = useSantaMobile();

  // Sound system init
  useEffect(() => {
    initializeSantaSounds({ volume: 0.6, enableSounds: true, enableMusic: false, lowDataMode: isLowEndDevice })
      .then(() => setSoundSystemReady(true))
      .catch(err => console.warn('Sound system init failed:', err));
  }, [isLowEndDevice]);

  const playSantaSound = useCallback((effect: string) => {
    if (soundSystemReady) getSantaSoundSystem().play(effect as SantaSoundEffect);
  }, [soundSystemReady]);

  // One-time nudge for second+ attempts
  useEffect(() => {
    if (typeof window === 'undefined' || attempts < 2 || gameState.phase !== 'planning') return;
    const key = `santa_howto_nudge_shown_${level.id}`;
    if (localStorage.getItem(key) === '1') return;
    setShowHowToPlay(true);
    localStorage.setItem(key, '1');
  }, [attempts, level.id, gameState.phase]);

  const { playClick } = useSoundEffects({ preferSynth: true });
  const { speak: _ttsSpeak } = useSantaTTS(playerAge);

  // Story phase → StoryNarrator owns TTS for ages 3-7
  const storyPhase: StoryPhase = (() => {
    if (gameState.phase === 'complete') return 'success';
    if (gameState.phase === 'failed') return 'try_again';
    if (gameState.phase === 'executing') return 'executing';
    if (gameState.selectedPath.length <= 1 && routeChanges === 0) return 'mission_intro';
    return 'planning';
  })();

  const isExplorer = level.tier === 'explorer';
  const isPlanner = level.tier === 'planner';
  const showLiveTimer = level.tier === 'strategist' || level.tier === 'optimizer' || level.tier === 'master';

  // The time↔money trade-off (vehicle dock + live meter) lights up only where
  // the level data actually offers a choice: a budget AND >1 vehicle. That
  // naturally scopes it to Optimizer (11-13) + Master (14-17); younger tiers
  // (walk-only, no budget) are untouched. No per-age special-casing needed.
  const isWalletTier = level.vehiclesAvailable.length > 1 && level.budget !== null;

  const projection = useMemo(
    () => projectRouteCost(level, gameState.selectedPath, gameState.selectedEdges, gameState.currentVehicle),
    [level, gameState.selectedPath, gameState.selectedEdges, gameState.currentVehicle],
  );

  const handleSelectVehicle = useCallback((vehicle: VehicleType) => {
    if (gameState.phase !== 'planning' || isAnimating) return;
    triggerHaptic({ type: 'selection' });
    playClick();
    setGameState(prev => ({ ...prev, currentVehicle: vehicle }));
  }, [gameState.phase, isAnimating, triggerHaptic, playClick]);

  // Note: planning is self-paced (pedagogy §22.2). The timer is informational
  // only — travel time is modelled per-hop during delivery, never a wall-clock
  // drain on thinking, and never a fail state.

  const getSantaEmotion = useCallback((): SantaEmotion => {
    if (gameState.phase === 'complete') return 'proud';
    if (gameState.phase === 'failed') return 'tired';
    if (gameState.phase === 'executing') return 'excited';
    if (gameState.selectedPath.length > 3) return 'thinking';
    return 'happy';
  }, [gameState]);

  const { handleNodeClick, handleEdgeClick, handleResetRoute } = useRouteBuilder({
    level, gameState, isAnimating, playSantaSound, triggerHaptic,
    setGameState, setSelectedEdge, setRouteChanges, setPathsConsidered, playClick,
  });

  const handleStartDelivery = useDeliveryExecution({
    level, options, gameState, planningStartTime, pathsConsidered, routeChanges,
    playSantaSound, triggerHaptic, setGameState, setIsAnimating, onWin,
  });

  const canStartDelivery = gameState.selectedPath.length >= 2 && gameState.phase === 'planning';
  const santaEmotion = getSantaEmotion();

  return (
    <MobilePerformanceMonitor onLowPerformance={fps => console.warn(`Santa Game: Low FPS (${fps})`)}>
      <SwipeableRoutePlanner
        onSwipeLeft={() => triggerHaptic({ type: 'light' })}
        onSwipeRight={() => triggerHaptic({ type: 'light' })}
        className="fixed inset-0 bg-gradient-to-b from-sky-200 to-sky-100 overflow-hidden font-kid select-none"
      >
        {/* Layer 1: game canvas (map + animations) */}
        <GameCanvas level={level} gameState={gameState} selectedEdge={selectedEdge} isAnimating={isAnimating} isExplorer={isExplorer} onNodeClick={handleNodeClick} onEdgeClick={handleEdgeClick} t={t} />

        {/* Layer 2: UI chrome */}
        <div className="absolute inset-0 pointer-events-none z-10 flex flex-col justify-between safe-area-inset">
          {/* Top group: header + docked narration (no longer floats over the map) */}
          <div className="flex flex-col">
            <GameHeader level={level} gameState={gameState} santaEmotion={santaEmotion} isMenuOpen={isMenuOpen} language={language} isExplorer={isExplorer} isPlanner={isPlanner} showLiveTimer={showLiveTimer} onBack={onBack} onMenuToggle={() => setIsMenuOpen(o => !o)} t={t} />

            {/* Story chip — compact, docked under the header, never covers the board */}
            <div className="pointer-events-auto px-3 pt-1 flex justify-center">
              <SantaSaysChip phase={storyPhase} ageBand={level.ageGroup} playerAge={playerAge} />
            </div>
          </div>

          {/* Bottom group: live trade-off controls (wallet tiers) + sticky CTA */}
          <div className="flex flex-col">
            {isWalletTier && gameState.phase === 'planning' && (
              <div className="flex flex-col gap-1 pb-1">
                <RouteCostMeter
                  time={projection.time}
                  cost={projection.cost}
                  optimalTime={level.optimalTime}
                  optimalCost={level.optimalCost}
                  coinsLeft={(level.budget ?? 0) - projection.cost}
                  t={t}
                />
                <VehicleDock
                  vehicles={level.vehiclesAvailable}
                  current={gameState.currentVehicle}
                  disabled={isAnimating}
                  onSelect={handleSelectVehicle}
                  t={t}
                />
              </div>
            )}

            <GameFooter gameState={gameState} isAnimating={isAnimating} canStartDelivery={canStartDelivery} isMenuOpen={isMenuOpen} onStartDelivery={handleStartDelivery} onReset={handleResetRoute} onShowHelp={() => setShowHowToPlay(true)} triggerHaptic={triggerHaptic} t={t} />
          </div>
        </div>
        {/* Rich scripted opening cutscene — first-ever attempt only */}
        {showIntro && (
          <MissionIntro ageBand={level.ageGroup} playerAge={playerAge} onComplete={handleIntroComplete} />
        )}

        <HowToPlayModal isOpen={showHowToPlay} onClose={() => setShowHowToPlay(false)} />
      </SwipeableRoutePlanner>
    </MobilePerformanceMonitor>
  );
}

