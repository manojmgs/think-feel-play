import { motion, AnimatePresence } from 'framer-motion';

interface StreakFlameProps {
  streak: number;
  /** max streak for full burn (default 3) */
  maxStreak?: number;
}

const FLAME_STAGES = [
  { emoji: '✨', label: 'First!',   color: 'text-indigo-400', ring: 'ring-indigo-200 bg-indigo-50' },
  { emoji: '🔥', label: 'Hot!',     color: 'text-orange-400', ring: 'ring-orange-200 bg-orange-50' },
  { emoji: '⚡', label: 'On Fire!', color: 'text-amber-500',  ring: 'ring-amber-200 bg-amber-50'  },
];

export function StreakFlame({ streak, maxStreak = 3 }: StreakFlameProps) {
  if (streak <= 0) return null;

  const stageIdx = Math.min(streak - 1, FLAME_STAGES.length - 1);
  const stage = FLAME_STAGES[stageIdx];
  const pct = Math.min(streak / maxStreak, 1);

  return (
    <AnimatePresence>
      <motion.div
        key={streak}
        initial={{ scale: 0.5, opacity: 0, y: -8 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.5, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 14 }}
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-2 ${stage.ring}`}
      >
        {/* Progress arc */}
        <svg width="18" height="18" viewBox="0 0 36 36" className="flex-shrink-0">
          <circle cx="18" cy="18" r="15" fill="none" stroke="#e5e7eb" strokeWidth="4" />
          <circle
            cx="18" cy="18" r="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={`${94 * pct} 94`}
            strokeDashoffset="23.5"
            className={stage.color}
          />
        </svg>

        <span className="text-base leading-none">{stage.emoji}</span>
        <span className={stage.color}>{streak}×</span>
        <span className="text-slate-500">{stage.label}</span>
      </motion.div>
    </AnimatePresence>
  );
}

