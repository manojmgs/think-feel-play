// @languagebee-mode
/**
 * Bee Café scene backdrop — a warm, living café behind the roleplay.
 *
 * Purely decorative (aria-hidden, pointer-events-none): a counter, pendant
 * lamps, a sunny window, a steaming cup and a few drifting motes. Motion is
 * gentle and *ambient*, never a reward spectacle (Commandment 3) and never
 * competing with the prompt/choices for attention.
 *
 * Honours `prefers-reduced-motion`: drifting/steam/flicker are stilled so the
 * scene stays a calm, static café for kids who need quiet.
 */
import { motion, useReducedMotion } from 'framer-motion';

/** Deterministic drifting motes (no Math.random — stable across renders). */
const MOTES = [
  { cx: 14, cy: 30, r: 1.6, delay: 0 },
  { cx: 38, cy: 18, r: 1.1, delay: 1.4 },
  { cx: 63, cy: 26, r: 1.8, delay: 0.7 },
  { cx: 82, cy: 16, r: 1.2, delay: 2.1 },
  { cx: 90, cy: 38, r: 1.5, delay: 1.0 },
] as const;

interface CafeSceneProps {
  /** True while the barista is "talking" (narration / responding) → lip-sync. */
  speaking?: boolean;
}

export function CafeScene({ speaking = false }: CafeSceneProps) {
  const reduce = useReducedMotion();

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {/* Warm back wall */}
      <rect x="0" y="0" width="100" height="100" fill="#fff7ea" />
      <rect x="0" y="62" width="100" height="38" fill="#f3e2c7" />

      {/* Sunny window with soft light */}
      <rect x="6" y="20" width="26" height="30" rx="2" fill="#dcefff" opacity="0.8" />
      <rect x="6" y="20" width="26" height="30" rx="2" fill="none" stroke="#e7c89a" strokeWidth="1.4" />
      <line x1="19" y1="20" x2="19" y2="50" stroke="#e7c89a" strokeWidth="1.2" />
      <line x1="6" y1="35" x2="32" y2="35" stroke="#e7c89a" strokeWidth="1.2" />
      <polygon points="6,50 32,50 24,62 14,62" fill="#fff2cf" opacity="0.5" />

      {/* Wall shelf with cups */}
      <rect x="52" y="30" width="42" height="2.2" rx="1" fill="#cBaa78" />
      {[58, 66, 74, 82].map((x) => (
        <g key={x}>
          <rect x={x} y="24" width="5.5" height="6" rx="1" fill="#ffd98a" />
          <path d={`M${x + 5.5} 25 q2 1 0 3`} stroke="#cBaa78" strokeWidth="1" fill="none" />
        </g>
      ))}

      {/* Pendant lamps */}
      {[40, 70].map((x) => (
        <g key={x}>
          <line x1={x} y1="0" x2={x} y2="10" stroke="#bba" strokeWidth="0.8" />
          <path d={`M${x - 5} 16 Q${x} 8 ${x + 5} 16 Z`} fill="#3a2a1c" />
          <motion.circle
            cx={x} cy="17" r="2.4" fill="#ffe89a"
            animate={reduce ? undefined : { opacity: [0.6, 1, 0.7, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      ))}

      {/* Counter */}
      <rect x="0" y="70" width="100" height="8" fill="#a9733f" />
      <rect x="0" y="70" width="100" height="2.4" fill="#c68a4e" />
      <rect x="0" y="78" width="100" height="22" fill="#8a5a2e" />

      {/* Barista Bee behind the counter — talks (lip-sync) while narrating */}
      <g>
        {/* antennae + cap */}
        <path d="M20 49 Q18 44 16 43" stroke="#5b4636" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M28 49 Q30 44 32 43" stroke="#5b4636" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <circle cx="16" cy="42.5" r="1.3" fill="#5b4636" />
        <circle cx="32" cy="42.5" r="1.3" fill="#5b4636" />
        {/* head */}
        <circle cx="24" cy="60" r="9.5" fill="#ffcf3f" />
        <path d="M15 58 Q24 55 33 58 L33 60 Q24 57 15 60 Z" fill="#5b4636" opacity="0.85" />
        {/* barista cap */}
        <path d="M14.5 52 Q24 45 33.5 52 Z" fill="#ffffff" />
        <rect x="14" y="51" width="20" height="2.4" rx="1.2" fill="#e9e2d4" />
        {/* eyes */}
        <circle cx="20.5" cy="60" r="1.4" fill="#3a2a1c" />
        <circle cx="27.5" cy="60" r="1.4" fill="#3a2a1c" />
        {/* mouth — opens/closes while speaking, gentle smile otherwise */}
        {speaking && !reduce ? (
          <motion.ellipse
            cx="24" cy="64.5" rx="2.2" ry="2" fill="#7a3b2a"
            animate={{ scaleY: [0.3, 1, 0.4, 1, 0.3] }}
            transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originY: '64.5px' }}
          />
        ) : (
          <path d="M21 64 Q24 67 27 64" stroke="#3a2a1c" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        )}
      </g>

      {/* Steaming cup on the counter */}
      <ellipse cx="78" cy="70" rx="5" ry="1.6" fill="#5b3c1e" />
      <path d="M73 70 h10 v4 a5 4 0 0 1 -10 0 Z" fill="#ffffff" />
      <path d="M83 71 q4 0 4 2.4 t-4 2" stroke="#ffffff" strokeWidth="1.2" fill="none" />
      {!reduce && (
        <>
          <motion.path
            d="M76 68 q-2 -4 0 -8" stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.6"
            animate={{ y: [-1, -5, -1], opacity: [0.0, 0.6, 0.0] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.path
            d="M80 68 q2 -4 0 -8" stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.5"
            animate={{ y: [-1, -5, -1], opacity: [0.0, 0.5, 0.0] }}
            transition={{ duration: 2.6, repeat: Infinity, delay: 0.9, ease: 'easeInOut' }}
          />
        </>
      )}

      {/* Drifting motes of warm light */}
      {MOTES.map((m) => (
        <motion.circle
          key={`${m.cx}-${m.cy}`}
          cx={m.cx} cy={m.cy} r={m.r} fill="#ffd98a"
          animate={reduce ? undefined : { y: [0, -6, 0], opacity: [0.25, 0.6, 0.25] }}
          transition={{ duration: 5, repeat: Infinity, delay: m.delay, ease: 'easeInOut' }}
        />
      ))}
    </svg>
  );
}
