/**
 * WinMetricsGrid — stat cards + planner-tier bonuses.
 *
 * Shows: Gifts Delivered, Time Used, Route Efficiency, Cost (optional).
 * Planner tier: appends bonus-star chip and coaching hints.
 * Extracted from SantaWinScreen.tsx to keep that file under 150 LOC.
 *
 * @see SantaWinScreen.tsx, winScreenHelpers.ts
 */
import { Clock, Coins, Gift, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatTime } from './winScreenHelpers';
import type { SantaGameResult } from '../types';
import type { getLevelById } from '../engine/levels';

interface WinMetricsGridProps {
  readonly result: SantaGameResult;
  readonly level: ReturnType<typeof getLevelById>;
  readonly isPlannerTier: boolean;
  readonly efficiencyHint: string | null;
  readonly t: (key: string) => string;
}

// ── planner-tier extras — extracted to keep WinMetricsGrid cyclomatic ≤ 10 ───

interface PlannerExtrasProps {
  result: WinMetricsGridProps['result'];
  level: WinMetricsGridProps['level'];
  efficiencyHint: string | null;
}

function PlannerExtras({ result, level, efficiencyHint }: PlannerExtrasProps) {
  return (
    <>
      {result.completed && result.route.length <= (level?.optimalRoute.length ?? 999) && (
        <div className="bg-gradient-to-r from-yellow-100 to-amber-100 rounded-2xl p-4 mb-6 border-2 border-yellow-300 text-center">
          <div className="text-4xl mb-2">⭐</div>
          <p className="text-lg font-bold text-yellow-700">Bonus Star!</p>
          <p className="text-sm text-yellow-600">You found a short path!</p>
        </div>
      )}
      {efficiencyHint && result.overallEfficiency < 95 && (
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
    </>
  );
}

/** 2-column stat-card grid, with optional planner extras below. */
export function WinMetricsGrid({ result, level, isPlannerTier, efficiencyHint, t }: WinMetricsGridProps) {
  // Wallet levels (Optimizer/Master) reward the coins NOT spent — the leftover
  // reindeer-feed is the payoff for an efficient time↔money plan. Per-level
  // only; never an accumulating currency (Commandment #3 / §14).
  const isWalletLevel = level?.budget != null && (level?.vehiclesAvailable.length ?? 0) > 1;
  const coinsSaved = isWalletLevel ? (level!.budget! - result.costUsed) : null;
  const showCostCard = result.costUsed > 0 || isWalletLevel;
  return (
    <>
      <div className="grid grid-cols-2 gap-4 mb-8">
        {/* Gifts */}
        <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-green-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
          <div className="absolute top-0 right-0 p-1 opacity-10"><Gift className="h-16 w-16" /></div>
          <div className="text-green-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.delivered')}</div>
          <div className="text-3xl font-black text-green-700 flex items-baseline gap-1">
            {result.housesDelivered}
            <span className="text-sm text-green-400 font-bold">/{result.totalHouses}</span>
          </div>
        </div>

        {/* Time */}
        <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-blue-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
          <div className="absolute top-0 right-0 p-1 opacity-10"><Clock className="h-16 w-16" /></div>
          <div className="text-blue-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.time')}</div>
          <div className="text-3xl font-black text-blue-700">{formatTime(result.timeUsed)}</div>
          {!isPlannerTier && (
            <div className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full mt-1 font-bold">
              Best: {formatTime(result.optimalTime)}
            </div>
          )}
        </div>

        {/* Efficiency */}
        <div
          className={cn(
            'relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-purple-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform',
            !showCostCard ? 'col-span-2' : '',
          )}
        >
          <div className="absolute top-0 right-0 p-1 opacity-10"><TrendingUp className="h-16 w-16" /></div>
          <div className="text-purple-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.routeEfficiency')}</div>
          <div className="text-4xl font-black text-purple-700 drop-shadow-sm">{Math.round(result.overallEfficiency)}%</div>
        </div>

        {/* Cost / coins-saved (conditional) */}
        {showCostCard && (
          <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-yellow-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
            <div className="absolute top-0 right-0 p-1 opacity-10"><Coins className="h-16 w-16" /></div>
            <div className="text-yellow-600 font-bold mb-1 uppercase tracking-wider text-xs">{t('game.stats.cost')}</div>
            <div className="text-3xl font-black text-yellow-700">{result.costUsed}</div>
            {coinsSaved !== null && coinsSaved >= 0 && (
              <div className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full mt-1 font-bold">
                🪙 {t('game.santa.ui.coinsSaved')} {coinsSaved}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Planner-tier extras (bonus star + coaching hint) */}
      {isPlannerTier && <PlannerExtras result={result} level={level} efficiencyHint={efficiencyHint} />}
    </>
  );
}

