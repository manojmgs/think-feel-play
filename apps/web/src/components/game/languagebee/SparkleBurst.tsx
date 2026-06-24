// @languagebee-mode
/**
 * Warm sparkle burst — a brief, gentle shimmer when the child picks the warmest
 * reply. Code-based (Framer Motion + lucide), no Lottie asset required.
 *
 * This is *delight*, not a reward (Commandment 3): it is small, soft, and tied
 * to in-fiction warmth, never points/stars/score. Stilled under reduced-motion.
 */
import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/** Deterministic outward directions (deg) + distance for each spark. */
const SPARKS = [
  { angle: -90, dist: 46, size: 18, delay: 0 },
  { angle: -40, dist: 40, size: 14, delay: 0.04 },
  { angle: 30, dist: 44, size: 16, delay: 0.08 },
  { angle: 90, dist: 38, size: 12, delay: 0.02 },
  { angle: 150, dist: 42, size: 15, delay: 0.06 },
  { angle: -150, dist: 40, size: 13, delay: 0.1 },
] as const;

const toRad = (deg: number) => (deg * Math.PI) / 180;

export function SparkleBurst() {
  const reduce = useReducedMotion();
  if (reduce) return null;

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
      {SPARKS.map((s) => (
        <motion.span
          key={s.angle}
          className="absolute text-amber-400"
          initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
          animate={{
            x: Math.cos(toRad(s.angle)) * s.dist,
            y: Math.sin(toRad(s.angle)) * s.dist,
            scale: [0, 1, 0.6],
            opacity: [0, 1, 0],
          }}
          transition={{ duration: 0.9, delay: s.delay, ease: 'easeOut' }}
        >
          <Sparkles style={{ width: s.size, height: s.size }} />
        </motion.span>
      ))}
    </div>
  );
}
