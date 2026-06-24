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
import { useState, useCallback, useEffect } from 'react';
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
import { useDeliveryExecution } from './hooks/useDeliveryExecution';
import { useRouteBuilder } from './hooks/useRouteBuilder';
import type { StoryPhase } from './engine';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SantaLevel, SantaGameState, SantaGameResult, SantaStartOptions, SantaEmotion } from './types';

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

  // Countdown timer for strategist+ tiers (paused while the intro plays)
  useEffect(() => {
    if (showIntro) return;
    if (gameState.phase === 'complete' || gameState.phase === 'failed') return;
    const interval = setInterval(() => {
      if (level.timeLimit !== null && gameState.timeRemaining !== null) {
        setGameState(prev => ({ ...prev, timeRemaining: prev.timeRemaining !== null ? Math.max(0, prev.timeRemaining - 1) : null }));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [showIntro, gameState.phase, level.timeLimit, gameState.timeRemaining]);

  const getSantaEmotion = useCallback((): SantaEmotion => {
    if (gameState.phase === 'complete') return 'proud';
    if (gameState.phase === 'failed') return 'tired';
    if (gameState.phase === 'executing') return 'excited';
    if (gameState.timeRemaining !== null && gameState.timeRemaining < 10) return 'worried';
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

          <GameFooter gameState={gameState} isAnimating={isAnimating} canStartDelivery={canStartDelivery} isMenuOpen={isMenuOpen} onStartDelivery={handleStartDelivery} onReset={handleResetRoute} onShowHelp={() => setShowHowToPlay(true)} triggerHaptic={triggerHaptic} t={t} />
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

