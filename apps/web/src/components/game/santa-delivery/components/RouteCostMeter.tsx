/**
 * RouteCostMeter — live planning readout of the time↔money trade-off.
 *
 * During planning (Optimizer/Master tiers) this shows the projected travel
 * time, coin cost, and remaining coins for the current route + vehicle, each
 * against the authored "best" (par). It is informational only — neutral colors,
 * no countdown, no red pulse, never a fail cue (pedagogy §22.2). The numbers
 * mirror the real delivery maths via `projectRouteCost`, so the par is honest
 * and reachable.
 *
 * @see VehicleDock.tsx
 * @see engine/santaEngine.ts projectRouteCost
 */
import type { ReactNode } from 'react';
import { Clock, Coins } from 'lucide-react';
import { cn } from '@/lib/utils';

interface RouteCostMeterProps {
  readonly time: number;
  readonly cost: number;
  readonly optimalTime: number;
  readonly optimalCost: number;
  readonly coinsLeft: number;
  readonly t: (key: string) => string;
}

/** Compact capsule: ⏱ time / par · 🪙 coins / par · coins left. */
export function RouteCostMeter({ time, cost, optimalTime, optimalCost, coinsLeft, t }: RouteCostMeterProps) {
  const overBudget = coinsLeft < 0;
  return (
    <div className="pointer-events-auto mx-auto flex items-center gap-2 bg-white/85 backdrop-blur-md rounded-full px-3 py-1 shadow-md border border-white/50 text-sm">
      <Stat icon={<Clock className="h-3.5 w-3.5 text-slate-500" />} value={`${time}s`} par={`${optimalTime}s`} best={t('game.santa.ui.best')} />
      <span className="text-slate-300">|</span>
      <Stat
        icon={<Coins className="h-3.5 w-3.5 text-slate-500" />}
        value={`${cost}`}
        par={`${optimalCost}`}
        best={t('game.santa.ui.best')}
        valueClass={overBudget ? 'text-amber-600' : undefined}
      />
      <span className="text-slate-300">|</span>
      <span className={cn('font-mono text-xs whitespace-nowrap', overBudget ? 'text-amber-600' : 'text-emerald-600')}>
        {t('game.santa.ui.coinsLeft')}: {coinsLeft}
      </span>
    </div>
  );
}

interface StatProps {
  icon: ReactNode;
  value: string;
  par: string;
  best: string;
  valueClass?: string;
}

function Stat({ icon, value, par, best, valueClass }: StatProps) {
  return (
    <span className="flex items-center gap-1">
      {icon}
      <span className={cn('font-mono font-bold text-slate-700', valueClass)}>{value}</span>
      <span className="text-[10px] text-slate-400 whitespace-nowrap">{best} {par}</span>
    </span>
  );
}
