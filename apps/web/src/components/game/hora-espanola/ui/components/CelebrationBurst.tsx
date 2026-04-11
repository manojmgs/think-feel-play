import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  distance: number;
  delay: number;
  shape: 'star' | 'circle' | 'square';
}

interface CelebrationBurstProps {
  show: boolean;
  /** EN/HI headline */
  headline: string;
  /** Sub-label below headline */
  subLabel?: string;
  /** Auto-dismiss after ms (default 2400) */
  dismissAfterMs?: number;
  onDismiss?: () => void;
}

const COLORS = [
  '#f59e0b', '#10b981', '#6366f1', '#ec4899',
  '#f97316', '#06b6d4', '#84cc16', '#a855f7',
];

function makeParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 50 + (Math.random() - 0.5) * 20,
    y: 50 + (Math.random() - 0.5) * 20,
    color: COLORS[i % COLORS.length],
    size: 8 + Math.random() * 12,
    angle: (i / count) * 360 + Math.random() * 20,
    distance: 120 + Math.random() * 160,
    delay: Math.random() * 0.3,
    shape: (['star', 'circle', 'square'] as const)[i % 3],
  }));
}

const PARTICLES = makeParticles(32);

function StarShape({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );
}

export function CelebrationBurst({
  show,
  headline,
  subLabel,
  dismissAfterMs = 2400,
  onDismiss,
}: CelebrationBurstProps) {
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (show && onDismiss) {
      timerRef.current = window.setTimeout(onDismiss, dismissAfterMs);
    }
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [show, dismissAfterMs, onDismiss]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4 } }}
          className="pointer-events-none fixed inset-0 z-[200] flex items-center justify-center overflow-hidden"
        >
          {/* Backdrop blur */}
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

          {/* Particles */}
          {PARTICLES.map((p) => {
            const rad = (p.angle * Math.PI) / 180;
            const tx = Math.cos(rad) * p.distance;
            const ty = Math.sin(rad) * p.distance;

            return (
              <motion.div
                key={p.id}
                className="absolute"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.2 }}
                animate={{ x: tx, y: ty, opacity: 0, scale: 1.2 }}
                transition={{ duration: 0.9 + Math.random() * 0.4, delay: p.delay, ease: 'easeOut' }}
              >
                {p.shape === 'star' ? (
                  <StarShape size={p.size} color={p.color} />
                ) : p.shape === 'circle' ? (
                  <div style={{ width: p.size, height: p.size, borderRadius: '50%', background: p.color }} />
                ) : (
                  <div
                    style={{ width: p.size * 0.8, height: p.size * 0.8, background: p.color, borderRadius: 2 }}
                    className="rotate-45"
                  />
                )}
              </motion.div>
            );
          })}

          {/* Central badge */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-2 px-6 text-center"
            initial={{ scale: 0.2, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.1 }}
          >
            {/* Glowing ring */}
            <motion.div
              className="absolute -inset-6 rounded-full bg-amber-400/20 blur-2xl"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            />

            {/* Shine badge */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-300 to-orange-400 px-8 py-5 shadow-2xl">
              <motion.div
                className="absolute inset-0 bg-white/40"
                initial={{ x: '-100%', skewX: '-20deg' }}
                animate={{ x: '200%' }}
                transition={{ duration: 0.7, delay: 0.4 }}
              />
              <p className="text-2xl font-black text-white drop-shadow-lg">{headline}</p>
            </div>

            {subLabel && (
              <motion.p
                className="text-sm font-semibold text-white drop-shadow"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {subLabel}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

