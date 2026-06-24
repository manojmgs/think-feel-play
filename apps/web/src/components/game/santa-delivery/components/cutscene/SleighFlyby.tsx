/**
 * SleighFlyby — Santa's sleigh sweeping across the night sky.
 *
 * Pure presentational. Uses framer-motion keyframes to arc the sleigh across
 * the screen with a gentle bob + tilt and a sparkle trail. When `reducedMotion`
 * is set, the sleigh is shown static (no travel) for a calm, accessible scene.
 */

import { motion } from 'framer-motion';

interface SleighFlybyProps {
  readonly reducedMotion: boolean;
}

const TRAIL = [0, 1, 2, 3] as const;

export function SleighFlyby({ reducedMotion }: SleighFlybyProps) {
  if (reducedMotion) {
    return (
      <div className="pointer-events-none absolute left-1/2 top-[14%] -translate-x-1/2" aria-hidden="true">
        <span className="text-5xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]">🛷</span>
      </div>
    );
  }

  return (
    <motion.div
      className="pointer-events-none absolute top-0 left-0 flex items-center gap-1"
      aria-hidden="true"
      initial={{ x: '-25vw', y: '14vh' }}
      animate={{ x: ['-25vw', '50vw', '120vw'], y: ['14vh', '7vh', '16vh'], rotate: [-5, 4, -3] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Sparkle trail */}
      {TRAIL.map((i) => (
        <motion.span
          key={i}
          className="text-base"
          animate={{ opacity: [0, 0.9, 0], scale: [0.6, 1, 0.6] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
        >
          ✨
        </motion.span>
      ))}
      <span className="text-5xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]">🦌</span>
      <span className="text-5xl drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]">🛷</span>
    </motion.div>
  );
}
