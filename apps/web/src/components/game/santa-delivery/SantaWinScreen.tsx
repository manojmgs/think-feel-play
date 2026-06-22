/**
 * Santa's Delivery — Win Screen (orchestrator).
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #3: No extrinsic rewards — show efficiency, not points
 * - ARCHITECT.md Commandment #6: Compare only to past self
 * - ARCHITECT.md Commandment #9: Create Wow Moments
 *
 * Heavy sections delegated to:
 *   components/ExplorerCelebration.tsx  — ages 3-5 pure celebration
 *   components/WinMetricsGrid.tsx       — stat cards
 *   components/WinThinkingPanel.tsx     — brain insights + coaching hints
 *   components/RouteVisualization.tsx   — animated route cards
 *   components/WinReflectionGate.tsx    — personal-best + reflection prompt
 *   components/WinActions.tsx           — action buttons
 */
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { SantaCharacter } from './SantaCharacter';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SantaGameResult } from './types';
import { getLevelById } from './engine/levels';
import { getLevelHint } from './engine/i18n';
import { StoryNarrator } from './components/StoryNarrator';
import { RouteVisualization } from './components/RouteVisualization';
import { ExplorerCelebration } from './components/ExplorerCelebration';
import { WinMetricsGrid } from './components/WinMetricsGrid';
import { WinThinkingPanel } from './components/WinThinkingPanel';
import { WinReflectionGate } from './components/WinReflectionGate';
import { WinActions } from './components/WinActions';
import { getEfficiencyMessage, getEfficiencyHint } from './components/winScreenHelpers';

interface SantaWinScreenProps {
  result: SantaGameResult;
  /** Surfaces reflection prompt after 2+ consecutive sub-optimal completions. */
  shouldReflect?: boolean;
  /** Player age — drives TTS auto-play for ages 3-7. */
  playerAge?: number;
  onReplay: () => void;
  onNext: () => void;
  onBackToGames: () => void;
}

export function SantaWinScreen({
  result,
  shouldReflect = false,
  playerAge,
  onReplay,
  onNext,
  onBackToGames,
}: SantaWinScreenProps) {
  const { t, language } = useLanguage();

  const isExplorerTier = result.tier === 'explorer';
  const isPlannerTier = result.tier === 'planner';

  const level = getLevelById(result.levelId);
  const ageBand = (level?.ageGroup ?? '8-10') as '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
  const efficiencyInfo = getEfficiencyMessage(result.overallEfficiency, result.completed);
  const efficiencyHint = getEfficiencyHint(result, level);

  // Story phase: reflection > personal-best > success / try-again
  const storyPhase: 'reflection' | 'personal_best' | 'success' | 'try_again' =
    shouldReflect
      ? 'reflection'
      : result.completed && result.isNewPersonalBest
        ? 'personal_best'
        : result.completed
          ? 'success'
          : 'try_again';

  const bestStrategy = useMemo(() => {
    if (!level) return null;
    const optimalUsesHub = level.optimalRoute.filter(n => n === 'start').length > 1;
    if (optimalUsesHub) {
      return {
        title: 'Best strategy idea',
        lines: [
          `🎯 Strategy: Use Santa's start as your "home base".`,
          `🏠 Try: Start → House → Start → House → Start…`,
          `⏱️ Goal for 100%: ${result.optimalTime}s`,
        ],
      };
    }
    const localizedHint = getLevelHint(level, language);
    return {
      title: 'Best strategy idea',
      lines: [
        `💡 Hint: ${localizedHint || 'Look for the fastest roads and fewer stops.'}`,
        `⏱️ Goal for 100%: ${result.optimalTime}s`,
      ],
    };
  }, [level, language, result.optimalTime]);

  const canShowBestStrategy = Boolean(
    level && !isExplorerTier && result.attempts >= 3 && result.overallEfficiency < 95 && bestStrategy,
  );

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-sky-200 to-white overflow-hidden relative">
      {/* Confetti */}
      {(result.completed || isExplorerTier) && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(isExplorerTier ? 50 : 30)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{ left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 2}s`, animationDuration: `${(isExplorerTier ? 5 : 3) + Math.random() * 2}s`, fontSize: `${16 + Math.random() * 16}px` }}
            >
              {isExplorerTier
                ? ['🎁', '⭐', '❄️', '🎄', '🎅', '🦌', '🔔'][Math.floor(Math.random() * 7)]
                : ['🎁', '⭐', '❄️', '🎄'][Math.floor(Math.random() * 4)]}
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl max-w-lg w-full p-6 text-center">

            {/* Santa avatar */}
            <div className="mb-4">
              <SantaCharacter size="large" emotion={isExplorerTier ? 'proud' : (result.completed ? 'proud' : 'tired')} />
            </div>

            {/* Story narrator — auto-TTS for ages 3-7, tap-to-hear for 8+ */}
            <div className="mb-4 flex justify-center">
              <StoryNarrator phase={storyPhase} ageBand={ageBand} playerAge={playerAge} variant="hero" />
            </div>

            {isExplorerTier ? (
              <ExplorerCelebration totalHouses={result.totalHouses} t={t} />
            ) : (
              <>
                <h1 className={cn('text-3xl font-black mb-2', result.completed ? 'text-green-600' : 'text-orange-600')}>
                  {result.completed ? t('game.winAllGifts') || '🎄 All Gifts Delivered! 🎄' : t('game.timeRanOut') || '⏰ Time Ran Out!'}
                </h1>
                <p className="text-gray-600 mb-6">{efficiencyInfo.emoji} {efficiencyInfo.message}</p>

                <WinMetricsGrid result={result} level={level} isPlannerTier={isPlannerTier} efficiencyHint={efficiencyHint} t={t} />

                {!isPlannerTier && (
                  <WinThinkingPanel result={result} efficiencyHint={efficiencyHint} canShowBestStrategy={canShowBestStrategy} bestStrategy={bestStrategy} isPlannerTier={isPlannerTier} t={t} />
                )}

                <RouteVisualization route={result.route} levelId={result.levelId} t={t} />

                <WinReflectionGate result={result} shouldReflect={shouldReflect} />

                <WinActions onNext={onNext} onReplay={onReplay} onBackToGames={onBackToGames} t={t} />
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fall {
          0%   { transform: translateY(-10vh) rotate(0deg);   opacity: 1; }
          100% { transform: translateY(110vh) rotate(360deg); opacity: 0; }
        }
        .animate-fall { animation: fall linear infinite; }
      `}</style>
    </div>
  );
}
