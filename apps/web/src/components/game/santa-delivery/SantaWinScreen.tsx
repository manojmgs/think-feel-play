/**
 * Santa's Delivery - Win Screen
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #3: No extrinsic rewards - show efficiency, not points
 * - ARCHITECT.md Commandment #6: Compare only to past self
 * - ARCHITECT.md Commandment #9: Create Wow Moments
 */

import { Button } from '@/components/ui/button';
import { SantaCharacter } from './SantaCharacter';
import { Clock, Coins, Gift, TrendingUp, Brain, RotateCcw, ArrowRight, Home, Sparkles, Target } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SantaGameResult } from './types';
import { useLanguage } from '@/contexts/LanguageContext';
import { useMemo, useState } from 'react';

import { getLevelById } from './engine/levels';
import { getLevelHint } from './engine/i18n';
import { StoryNarrator } from './components/StoryNarrator';

interface SantaWinScreenProps {
  result: SantaGameResult;
  /**
   * REFLECTION_GATE_SPECIFICATION_V1.1: when 2+ recent completions are
   * sub-optimal (rank ≤ 1) we surface a gentle reflection prompt.
   */
  shouldReflect?: boolean;
  /** Player age — drives TTS auto-play of story beats for ages 3-7. */
  playerAge?: number;
  onReplay: () => void;
  onNext: () => void;
  onBackToGames: () => void;
}

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};

// Helper to get house color (matches SantaMap logic)
const getHouseColor = (nodeId: string, levelId: string) => {
  const level = getLevelById(levelId);
  if (!level) return '#e2e8f0';

  const node = level.nodes.find(n => n.id === nodeId);
  if (!node || node.type === 'start') return '#dcfce7'; // Green for start

  const index = level.nodes.indexOf(node);
  const hue = (index * 137) % 360;
  return `hsl(${hue}, 70%, 90%)`;
};

const formatPlanningTime = (ms: number): string => {
  if (ms < 1000) return '< 1 second';
  const seconds = Math.round(ms / 1000);
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
};

const getEfficiencyMessage = (efficiency: number, completed: boolean): { emoji: string; message: string } => {
  // If delivery wasn't completed, don't show "Perfect" messages
  if (!completed) {
    if (efficiency >= 60) return { emoji: '🤔', message: 'Try to visit all houses!' };
    if (efficiency >= 30) return { emoji: '💪', message: 'Plan a route to all houses!' };
    return { emoji: '🎯', message: 'Deliver to every house to win!' };
  }

  // Completed delivery - show normal efficiency feedback
  if (efficiency >= 95) return { emoji: '🌟', message: 'Perfect route!' };
  if (efficiency >= 80) return { emoji: '⭐', message: 'Excellent planning!' };
  if (efficiency >= 60) return { emoji: '👍', message: 'Good job!' };
  if (efficiency >= 40) return { emoji: '🤔', message: 'Room to improve!' };
  return { emoji: '💪', message: 'Keep practicing!' };
};

const getPlanningInsight = (planningTimeMs: number, pathsConsidered: number, completed: boolean, routeChanges: number): string => {
  const seconds = Math.round(planningTimeMs / 1000);

  // Per MASTER_DESIGN_FRAMEWORK: "Information over Evaluation"
  // Show facts about their thinking process, not judgments

  if (!completed) {
    // Incomplete delivery - guide toward planning better
    if (seconds < 5) {
      return "Quick start! Try planning your full route before pressing Start Delivery.";
    }
    return "You started before visiting all houses. Plan a complete route first!";
  }

  // Completed delivery - celebrate their thinking approach
  if (seconds >= 30 && pathsConsidered >= 3) {
    return `${seconds}s of careful planning and ${pathsConsidered} options explored — excellent strategic thinking!`;
  }
  if (seconds >= 30) {
    return `${seconds} seconds of planning — you're developing strategic thinking! (+bonus)`;
  }
  if (seconds < 5 && routeChanges <= 1) {
    return "Quick decision! Did you consider other routes?";
  }
  if (pathsConsidered >= 4) {
    return `You explored ${pathsConsidered} different options — great exploration! (+bonus)`;
  }
  if (seconds >= 10) {
    return `${seconds} seconds of planning before acting. Good approach!`;
  }
  return `You explored ${pathsConsidered} option${pathsConsidered !== 1 ? 's' : ''} before deciding.`;
};

// Generate efficiency hint comparing player route vs optimal
// NOTE: Does NOT show the optimal route (that's cheating!) - only coaching hints
const getEfficiencyHint = (result: SantaGameResult, level: ReturnType<typeof getLevelById>): string | null => {
  if (!level || result.overallEfficiency >= 95) return null; // Already near perfect

  const timeDiff = result.timeUsed - result.optimalTime;
  const costDiff = result.costUsed - result.optimalCost;

  // Age-appropriate hint generation
  if (level.ageGroup === '3-5') {
    // Explorer tier: no hints, just celebration
    return null;
  }

  const hints: string[] = [];

  // Use the ACTUAL selected edges (routeEdges) when available.
  // This prevents false claims like "you used snowy" when multiple edges exist between nodes.
  const usedEdgeTypes: Set<string> = new Set();
  const edgesUsed = (result.routeEdges || [])
    .map(id => level.edges.find(e => e.id === id))
    .filter((e): e is NonNullable<typeof e> => Boolean(e));

  edgesUsed.forEach(e => usedEdgeTypes.add(e.type));

  const playerUsedSnowyPaths = usedEdgeTypes.has('snowy');

  // Hub strategy detection (planner-3 and similar "return to center" puzzles)
  const optimalUsesHub = level.optimalRoute.filter(n => n === 'start').length > 1;
  const playerUsesHub = result.route.filter(n => n === 'start').length > 1;

  if (level.ageGroup === '5-7') {
    // Planner tier: Simple, encouraging hints

    // Always show a clear goal for 100%: the best possible time
    if (timeDiff > 0) {
      hints.push(`⏱️ Your time: ${result.timeUsed}s. For 100%, try: ${result.optimalTime}s.`);
    }

    if (timeDiff > 0 && timeDiff <= 4) {
      hints.push(`🌟 So close! You can save ${timeDiff} seconds with a better route.`);
    } else if (timeDiff > 4) {
      hints.push(`🌟 You can save ${timeDiff} seconds! Let's find the fastest way.`);
    }

    // Pick ONE best coaching hint (avoid stacking conflicting hints for young kids)
    if (optimalUsesHub && !playerUsesHub) {
      hints.push(`💡 Hint: Try going back to Santa's starting point between deliveries!`);
    } else if (playerUsedSnowyPaths) {
      hints.push(`❄️ Snowy paths are slower. Can you make a route using only the clear roads?`);
    } else if (result.route.length > level.optimalRoute.length) {
      hints.push(`📍 Try a shorter route! Fewer stops can be faster.`);
    } else {
      // Generic fallback when we can't infer a concrete idea
      hints.push(`🔎 Try a different order and watch the time numbers on the roads.`);
    }

    hints.push(`💪 You can do it! Try again and find the fastest path.`);

  } else {
    // Older tiers: More detailed hints

    if (timeDiff > 0) {
      hints.push(`⏱️ Your time: ${result.timeUsed}s | Best possible: ${result.optimalTime}s (${timeDiff}s difference)`);
    }

    if (costDiff > 0) {
      hints.push(`💰 You spent ${costDiff} more coins than needed.`);
    }

    if (optimalUsesHub && !playerUsesHub) {
      hints.push(`💡 Strategy: Sometimes returning to the center is faster than traveling between houses!`);
    }

    if (playerUsedSnowyPaths) {
      hints.push(`❄️ You used snowy paths. Check if there's a way to avoid them!`);
    }

    if (result.route.length > level.optimalRoute.length) {
      hints.push(`📍 Route length: ${result.route.length} stops (optimal: ${level.optimalRoute.length})`);
    }

    // Age-specific tips
    if (level.ageGroup === '8-10') {
      hints.push(`💡 Tip: Plan your whole route before starting!`);
    } else if (level.ageGroup === '11-13') {
      hints.push(`💡 Tip: Balance time vs cost - sometimes paying saves time!`);
    } else if (level.ageGroup === '14-17') {
      hints.push(`💡 Tip: Consider all trade-offs between time, cost, and distance.`);
    }
  }

  if (hints.length === 0) return null;


  return hints.join('\n\n');
};

export function SantaWinScreen({ result, shouldReflect = false, playerAge, onReplay, onNext, onBackToGames }: SantaWinScreenProps) {
  const { t, language } = useLanguage();
  const [showBestStrategy, setShowBestStrategy] = useState(false);

  // Per santa rule blueprint: Explorer tier (ages 3-5) shows NO metrics, only celebration
  // "🎉 Confetti always", "No wrong moves ☺️"
  const isExplorerTier = result.tier === 'explorer';

  // Per santa rule Level 2: "⭐ Bonus star for fewer steps"
  const isPlannerTier = result.tier === 'planner';

  const efficiencyInfo = getEfficiencyMessage(result.overallEfficiency, result.completed);
  const planningInsight = getPlanningInsight(result.planningTimeMs, result.pathsConsidered, result.completed, result.routeChanges);
  const level = getLevelById(result.levelId);
  const efficiencyHint = getEfficiencyHint(result, level);

  const bestStrategy = useMemo(() => {
    if (!level) return null;

    const optimalUsesHub = level.optimalRoute.filter(n => n === 'start').length > 1;

    // Keep it as a "strategy" (idea), not a full route reveal.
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

    // Fallback: use the level hint (already designed to be non-spoilery)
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
    level &&
    !isExplorerTier &&
    result.attempts >= 3 &&
    result.overallEfficiency < 95 &&
    bestStrategy
  );

  // ── Story phase derivation (gap S-01..S-04 → SANTA_DELIVERY_GAPS.md) ─────
  // Reflection takes precedence (it's a teaching moment), then personal-best
  // celebration, then success / try-again. The narrator owns auto-TTS for 3-7.
  const storyPhase: 'reflection' | 'personal_best' | 'success' | 'try_again' =
    shouldReflect
      ? 'reflection'
      : result.completed && result.isNewPersonalBest
        ? 'personal_best'
        : result.completed
          ? 'success'
          : 'try_again';

  const ageBand = (level?.ageGroup ?? '8-10') as
    | '3-5' | '5-7' | '8-10' | '11-13' | '14-17';

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-sky-200 to-white overflow-hidden relative">
      {/* Confetti effect - ALWAYS for explorer tier, otherwise only on completion */}
      {(result.completed || isExplorerTier) && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(isExplorerTier ? 50 : 30)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${(isExplorerTier ? 5 : 3) + Math.random() * 2}s`,
                fontSize: `${16 + Math.random() * 16}px`,
              }}
            >
              {isExplorerTier
                ? ['🎁', '⭐', '❄️', '🎄', '🎅', '🦌', '🔔'][Math.floor(Math.random() * 7)]
                : ['🎁', '⭐', '❄️', '🎄'][Math.floor(Math.random() * 4)]
              }
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl max-w-lg w-full p-6 text-center">
            {/* Header */}
            <div className="mb-4">
              <SantaCharacter
                size="large"
                emotion={isExplorerTier ? 'proud' : (result.completed ? 'proud' : 'tired')}
              />
            </div>

            {/* Story narrator — owns auto-TTS for ages 3-7, tap-to-hear for 8+ */}
            <div className="mb-4 flex justify-center">
              <StoryNarrator
                phase={storyPhase}
                ageBand={ageBand}
                playerAge={playerAge}
                variant="hero"
              />
            </div>

            {/* === EXPLORER TIER (Ages 3-5): Pure celebration, NO metrics === */}
            {isExplorerTier ? (
              <>
                <h1 className="text-3xl font-black mb-4 text-green-600">
                  🎄 Santa Visited Everyone! 🎄
                </h1>
                <p className="text-xl text-gray-600 mb-6">
                  🎅 Great exploring! Santa is so happy! 🎁
                </p>

                {/* Big celebration graphic for young children */}
                <div className="bg-gradient-to-br from-green-100 to-yellow-100 rounded-2xl p-8 mb-6 border-4 border-yellow-300">
                  <div className="text-6xl mb-4 animate-bounce">🎉</div>
                  <p className="text-2xl font-black text-green-700">
                    You did it!
                  </p>
                  <p className="text-lg text-green-600 mt-2">
                    All {result.totalHouses} houses are happy! 🏠
                  </p>
                </div>
              </>
            ) : (
              <>
                {/* === NORMAL TIERS: Show metrics === */}
                <h1 className={cn(
                  'text-3xl font-black mb-2',
                  result.completed ? 'text-green-600' : 'text-orange-600'
                )}>
                  {result.completed ? t('game.winAllGifts') || '🎄 All Gifts Delivered! 🎄' : t('game.timeRanOut') || '⏰ Time Ran Out!'}
                </h1>

                <p className="text-gray-600 mb-6">
                  {efficiencyInfo.emoji} {efficiencyInfo.message}
                </p>

                {/* Stats Grid - Game Cards */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  {/* Gifts Card */}
                  <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-green-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
                    <div className="absolute top-0 right-0 p-1 opacity-10">
                      <Gift className="h-16 w-16" />
                    </div>
                    <div className="text-green-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.delivered')}</div>
                    <div className="text-3xl font-black text-green-700 flex items-baseline gap-1">
                      {result.housesDelivered}
                      <span className="text-sm text-green-400 font-bold">/{result.totalHouses}</span>
                    </div>
                  </div>

                  {/* Time Card */}
                  <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-blue-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
                    <div className="absolute top-0 right-0 p-1 opacity-10">
                      <Clock className="h-16 w-16" />
                    </div>
                    <div className="text-blue-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.time')}</div>
                    <div className="text-3xl font-black text-blue-700">
                      {formatTime(result.timeUsed)}
                    </div>
                    {/* Only show "Best" time comparison for non-planner tiers */}
                    {!isPlannerTier && (
                      <div className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full mt-1 font-bold">
                        Best: {formatTime(result.optimalTime)}
                      </div>
                    )}
                  </div>

                  {/* Efficiency Card (Full Width if no cost, else half) */}
                  <div className={cn(
                    "relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-purple-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform",
                    result.costUsed === 0 ? "col-span-2" : ""
                  )}>
                    <div className="absolute top-0 right-0 p-1 opacity-10">
                      <TrendingUp className="h-16 w-16" />
                    </div>
                    <div className="text-purple-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.routeEfficiency')}</div>
                    <div className="text-4xl font-black text-purple-700 drop-shadow-sm">
                      {Math.round(result.overallEfficiency)}%
                    </div>
                  </div>

                  {/* Cost Card (Conditional) */}
                  {result.costUsed > 0 && (
                    <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-yellow-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
                      <div className="absolute top-0 right-0 p-1 opacity-10">
                        <Coins className="h-16 w-16" />
                      </div>
                      <div className="text-yellow-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.cost')}</div>
                      <div className="text-3xl font-black text-yellow-700">
                        {result.costUsed}
                      </div>
                    </div>
                  )}
                </div>

                {/* Planner Tier bonus - Per santa rule Level 2: "⭐ Bonus star for fewer steps" */}
                {isPlannerTier && result.completed && result.route.length <= (level?.optimalRoute.length || 999) && (
                  <div className="bg-gradient-to-r from-yellow-100 to-amber-100 rounded-2xl p-4 mb-6 border-2 border-yellow-300 text-center">
                    <div className="text-4xl mb-2">⭐</div>
                    <p className="text-lg font-bold text-yellow-700">Bonus Star!</p>
                    <p className="text-sm text-yellow-600">You found a short path!</p>
                  </div>
                )}

                {/* Efficiency Improvement Hint for Planner Tier - Show when not 100% */}
                {isPlannerTier && efficiencyHint && result.overallEfficiency < 95 && (
                  <div className="bg-gradient-to-br from-blue-50 to-green-50 rounded-2xl p-4 mb-6 text-center border-2 border-green-200">
                    <div className="text-3xl mb-2">🎯</div>
                    <p className="text-lg font-bold text-green-700 mb-2">Want 100%?</p>
                    <div className="space-y-2 text-sm text-gray-700">
                      {efficiencyHint.split('\n\n').map((hint, i) => (
                        <p key={i} className="leading-relaxed">{hint}</p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Thinking Insights - Per ARCHITECT.md Commandment #8 */}
                {/* Only show for strategist+ tiers, not for planner */}
                {!isPlannerTier && (
                <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
                  <div className="flex items-center gap-2 text-gray-700 font-bold mb-2">
                    <Brain className="h-5 w-5" />
                    {t('game.santa.ui.yourThinking')}
                  </div>

                  <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                      <span>{t('game.thinking.planningTime')}:</span>
                      <span className="font-medium">{formatPlanningTime(result.planningTimeMs)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('game.thinking.pathsExplored')}:</span>
                      <span className="font-medium">{result.pathsConsidered}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>{t('game.thinking.routeChanges')}:</span>
                      <span className="font-medium">{result.routeChanges}</span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-500 mt-3 italic">
                    {planningInsight}
                  </p>
                </div>
                )}

                {/* Efficiency Improvement Hint - for strategist, optimizer, master tiers */}
                {!isPlannerTier && !isExplorerTier && efficiencyHint && (
                  <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 mb-6 text-left border-2 border-yellow-200">
                    <div className="flex items-center gap-2 text-orange-700 font-bold mb-3">
                      <TrendingUp className="h-5 w-5" />
                      {t('game.santa.ui.howToGet100') || 'How to Get 100%'}
                    </div>

                    <div className="space-y-2 text-sm text-gray-700 whitespace-pre-line">
                      {efficiencyHint.split('\n\n').map((line, i) => {
                        if (line.startsWith('💡') || line.startsWith('✨')) {
                          return <p key={i} className="font-bold text-orange-600 mt-2">{line}</p>;
                        }
                        if (line.trim()) {
                          return <p key={i}>{line}</p>;
                        }
                        return null;
                      })}
                    </div>
                  </div>
                )}

                {/* GATED: Best strategy reveal after 3 attempts (per docs: reflection/scaffolding gate) */}
                {canShowBestStrategy && (
                  <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-4 mb-6 border-2 border-purple-200 text-left">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="text-sm font-black text-purple-800 uppercase tracking-wide">Need a nudge?</div>
                        <div className="text-xs text-purple-700">After {result.attempts} tries, here's a best-strategy idea.</div>
                      </div>
                      <Button
                        variant="outline"
                        className="border-purple-200 text-purple-800 font-bold"
                        onClick={() => setShowBestStrategy(s => !s)}
                      >
                        {showBestStrategy ? 'Hide' : 'Show'}
                      </Button>
                    </div>

                    {showBestStrategy && bestStrategy && (
                      <div className="mt-3 space-y-2 text-sm text-gray-800">
                        {bestStrategy.lines.map((l, idx) => (
                          <p key={idx} className="leading-relaxed">{l}</p>
                        ))}
                        {/* Planner tier keeps it extra simple */}
                        {isPlannerTier && (
                          <p className="text-xs text-purple-700 font-medium mt-2">Tip: You don't need to copy a route — just try the idea.</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Route visualization - shown for all tiers */}
                <div className="bg-white/50 rounded-2xl p-4 mb-6 border border-white/50 shadow-inner">
                  <div className="text-sm font-black text-gray-700 mb-4 flex items-center justify-center gap-2 uppercase tracking-wide">
                    <Brain className="h-5 w-5 text-purple-500" />
                    {t('game.santa.ui.yourJourney')}
                  </div>

                  <div className="flex flex-wrap justify-center gap-2 items-center">
                    {result.route.map((nodeId, index) => {
                      const level = getLevelById(result.levelId);
                      const color = getHouseColor(nodeId, result.levelId);
                      const isStart = nodeId === 'start';

                      // Calculate strictly consistent House Number matches Map logic
                      const housesOnly = level?.nodes.filter(n => n.type !== 'start') || [];
                      const houseIndex = housesOnly.findIndex(n => n.id === nodeId) + 1;

                      return (
                        <div key={`${nodeId}-${index}`} className="flex items-center animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${index * 150}ms` }}>

                          <div className="flex flex-col items-center">
                             <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                               {t('game.step')} {index + 1}
                             </span>

                             <div
                              className={cn(
                                "px-4 py-3 rounded-xl flex flex-col items-center gap-1 shadow-md border-2 transform transition-all hover:scale-110 hover:-rotate-2 bg-white",
                                 isStart ? "border-green-200" : "border-gray-100"
                              )}
                              style={{ backgroundColor: !isStart ? color : '#f0fdf4' }}
                            >
                              <span className="text-2xl filter drop-shadow-sm">{isStart ? '🎅' : '🏠'}</span>
                              <span className={cn(
                                "text-xs font-black uppercase tracking-tight",
                                isStart ? "text-green-700" : "text-gray-700"
                              )}>
                                {isStart ? t('game.start') : t('game.houseLabel', { index: houseIndex })}
                              </span>
                            </div>
                          </div>

                          {index < result.route.length - 1 && (
                            <div className="mx-1 mt-4 text-gray-300">
                              <ArrowRight className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* ── Personal Best (Commandment #6: compare to past self) ── */}
                {result.completed && result.isNewPersonalBest && (
                  <div className="bg-gradient-to-r from-amber-100 to-yellow-100 rounded-2xl p-4 mb-6 border-2 border-amber-300 text-center">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Sparkles className="h-5 w-5 text-amber-600" />
                      <p className="text-lg font-black text-amber-700 uppercase tracking-wide">
                        New Personal Best!
                      </p>
                    </div>
                    <p className="text-sm text-amber-700">
                      {result.previousBestEfficiency !== null
                        ? `Up from ${Math.round(result.previousBestEfficiency)}% — that's growth.`
                        : 'Your first completion of this level. Beat it next time!'}
                    </p>
                  </div>
                )}
                {result.completed && !result.isNewPersonalBest && result.previousBestEfficiency !== null && (
                  <div className="bg-slate-50 rounded-xl p-3 mb-4 text-center text-xs text-slate-500">
                    Your best on this level: <span className="font-bold text-slate-700">{Math.round(result.previousBestEfficiency)}%</span>
                  </div>
                )}

                {/* ── Reflection Gate (REFLECTION_GATE_SPECIFICATION_V1.1) ── */}
                {/* Surfaces only after 2+ consecutive sub-optimal completions. */}
                {/* Identity language ("you ARE a careful thinker"), no judgement. */}
                {shouldReflect && (
                  <div
                    className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 mb-6 border-2 border-indigo-200 text-left"
                    role="region"
                    aria-label="Reflection prompt"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-5 w-5 text-indigo-600" />
                      <p className="text-sm font-black text-indigo-800 uppercase tracking-wide">
                        Pause and think
                      </p>
                    </div>
                    <p className="text-sm text-indigo-700 leading-relaxed">
                      You ARE a careful thinker. Before the next try, ask yourself:
                    </p>
                    <ul className="text-sm text-indigo-700 mt-2 space-y-1 list-disc list-inside">
                      <li>Which path took the longest?</li>
                      <li>Could you visit a closer house first?</li>
                      <li>What would you change about your route?</li>
                    </ul>
                  </div>
                )}

                {/* Action buttons */}
                <div className="space-y-4">
                  <Button
                    onClick={onNext}
                    className={cn(
                      'w-full py-8 text-2xl font-black rounded-3xl shadow-[0_8px_0_0_#15803d]',
                      'bg-gradient-to-r from-green-500 to-green-600 border-2 border-green-400',
                      'hover:from-green-600 hover:to-green-700 hover:shadow-[0_10px_0_0_#15803d] hover:-translate-y-1',
                      'active:translate-y-2 active:shadow-none transition-all animate-pulse-subtle'
                    )}
                  >
                    <span className="flex items-center gap-3 drop-shadow-md">
                      {t('game.santa.ui.nextLevel')}
                      <ArrowRight className="h-8 w-8" />
                    </span>
                  </Button>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      onClick={onReplay}
                      className="flex-1 h-14 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-wide"
                    >
                      <RotateCcw className="mr-2 h-5 w-5" />
                      {t('game.santa.ui.replay')}
                    </Button>

                    <Button
                      variant="outline"
                      onClick={onBackToGames}
                      className="flex-1 h-14 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-wide"
                    >
                      <Home className="mr-2 h-5 w-5" />
                      {t('game.santa.ui.menu')}
                    </Button>
                  </div>
                </div>

                {/* Parent insight */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-500">
                    👨‍👩‍👧 Parents: This game develops route planning, cost-benefit analysis,
                    and algorithmic thinking through consequence-based learning.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
}

