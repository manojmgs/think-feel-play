/**
 * ParallaxVillage — layered night-village backdrop for the Mission Intro.
 *
 * Pure presentational. Built entirely from CSS gradients + SVG (no image
 * assets) so it stays offline-first and bundle-safe (F-01).
 *
 * Depth layers (back → front):
 *   sky gradient → moon + stars → far snow hills → house silhouettes → snow.
 *
 * Each parallax layer drifts slowly; all motion is disabled when
 * `reducedMotion` is set (accessibility + low-end devices), leaving a calm
 * static scene.
 */

import { useMemo } from 'react';
import { motion } from 'framer-motion';

interface ParallaxVillageProps {
  readonly reducedMotion: boolean;
}

interface Star {
  readonly id: number;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
}

const STAR_COUNT = 14;

function buildStars(count: number): readonly Star[] {
  // Deterministic positions (no Math.random in render) — stable across renders.
  return Array.from({ length: count }, (_, id) => ({
    id,
    cx: (id * 67) % 100,
    cy: (id * 23) % 42,
    r: id % 3 === 0 ? 1.4 : 0.9,
  }));
}

const HOUSES = [
  { x: 6, w: 16, h: 20, roof: '#b91c1c' },
  { x: 26, w: 20, h: 26, roof: '#1d4ed8' },
  { x: 50, w: 18, h: 22, roof: '#15803d' },
  { x: 70, w: 22, h: 28, roof: '#a16207' },
] as const;

export function ParallaxVillage({ reducedMotion }: ParallaxVillageProps) {
  const stars = useMemo(() => buildStars(STAR_COUNT), []);
  const drift = (amount: number) =>
    reducedMotion ? undefined : { x: [0, amount, 0] };

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Sky */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0b1026_0%,#1e2a55_45%,#3b4f8a_100%)]" />

      {/* Moon + stars */}
      <motion.svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 60"
        preserveAspectRatio="xMidYMid slice"
        animate={drift(2)}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      >
        <circle cx="82" cy="12" r="7" fill="#fef9c3" opacity="0.95" />
        <circle cx="79" cy="10" r="6" fill="#fde68a" opacity="0.5" />
        {stars.map((s) => (
          <circle key={s.id} cx={s.cx} cy={s.cy} r={s.r} fill="#ffffff" opacity="0.85" />
        ))}
      </motion.svg>

      {/* Far hills */}
      <motion.svg
        className="absolute inset-x-0 bottom-0 h-1/2 w-full"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        animate={drift(-4)}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path d="M0 24 Q25 8 50 22 T100 18 V40 H0 Z" fill="#cbd5e1" opacity="0.65" />
      </motion.svg>

      {/* House silhouettes with lit windows */}
      <motion.svg
        className="absolute inset-x-0 bottom-0 h-2/5 w-full"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        animate={drift(-7)}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      >
        <rect x="0" y="34" width="100" height="6" fill="#f8fafc" />
        {HOUSES.map((h) => {
          const y = 40 - h.h;
          return (
            <g key={h.x}>
              <rect x={h.x} y={y} width={h.w} height={h.h} rx="1" fill="#334155" />
              <path d={`M${h.x - 1} ${y} L${h.x + h.w / 2} ${y - 6} L${h.x + h.w + 1} ${y} Z`} fill={h.roof} />
              <rect x={h.x + h.w / 2 - 2} y={y + 4} width="4" height="4" rx="0.5" fill="#fde68a" />
            </g>
          );
        })}
      </motion.svg>

      {/* Soft foreground snow glow */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.18))]" />
    </div>
  );
}
