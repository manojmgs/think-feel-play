/**
 * VehicleDock — vehicle picker for the time↔money trade-off (Optimizer/Master).
 *
 * Renders only when a level offers more than one vehicle. Each chip shows the
 * vehicle's emoji, localized name, and its per-hop coin cost, so the trade-off
 * (faster = costlier) is legible *before* the child commits. Selecting a
 * vehicle updates `currentVehicle`, which drives both the live meter and the
 * actual delivery maths.
 *
 * @see RouteCostMeter.tsx
 * @see SantaGame.tsx
 */
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { VEHICLES } from '../engine';
import type { VehicleType } from '../types';

interface VehicleDockProps {
  readonly vehicles: readonly VehicleType[];
  readonly current: VehicleType;
  readonly disabled: boolean;
  readonly onSelect: (vehicle: VehicleType) => void;
  readonly t: (key: string) => string;
}

/** Horizontal row of tappable vehicle chips; highlights the active vehicle. */
export function VehicleDock({ vehicles, current, disabled, onSelect, t }: VehicleDockProps) {
  return (
    <div className="pointer-events-auto px-3 pb-1 flex flex-col items-center gap-1">
      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
        {t('game.santa.ui.chooseRide')}
      </span>
      <div className="flex items-center gap-1.5">
        {vehicles.map(v => {
          const data = VEHICLES[v];
          const isActive = v === current;
          return (
            <motion.button
              key={v}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(v)}
              whileTap={{ scale: 0.94 }}
              aria-pressed={isActive}
              aria-label={t(`game.santa.vehicles.${v}.name`)}
              className={cn(
                'flex flex-col items-center rounded-2xl px-3 py-1.5 border transition-colors min-w-[64px] shadow-sm',
                isActive
                  ? 'bg-emerald-500 text-white border-emerald-600 ring-2 ring-emerald-300'
                  : 'bg-white/85 text-slate-700 border-white/60 hover:bg-white',
                disabled && 'opacity-50 cursor-not-allowed',
              )}
            >
              <span className="text-xl leading-none">{data.emoji}</span>
              <span className="text-[11px] font-bold leading-tight mt-0.5">
                {t(`game.santa.vehicles.${v}.name`)}
              </span>
              <span className={cn('text-[10px] font-mono', isActive ? 'text-emerald-50' : 'text-slate-400')}>
                🪙 {data.costPerMove}/hop
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
