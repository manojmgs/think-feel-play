// @languagebee-mode
/**
 * Bee Café character — a small, expressive Bee that brings the roleplay to life.
 *
 * Presentational only: no engine/IO. Animation is warmth-driven, never a reward
 * spectacle (Commandment 3). The Bee breathes + blinks while idle and gives a
 * kind, in-fiction reaction to the child's choice:
 *   - warm    → a happy little hop
 *   - neutral → a calm nod
 *   - shy     → a bashful dip (modest, never sad — shame-free)
 *
 * Honours `prefers-reduced-motion`: looping life is stilled for calm-mode kids.
 */
import { motion, useReducedMotion, type Variants } from 'framer-motion';

export type BeeMood = 'idle' | 'warm' | 'neutral' | 'shy';

interface BeeCharacterProps {
  mood: BeeMood;
  /** Pixel size of the square character box. Defaults to 140. */
  size?: number;
}

const bodyVariants: Variants = {
  idle: { y: [0, -6, 0], rotate: 0, scale: 1, transition: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } },
  warm: { y: [0, -18, 0], rotate: [0, -6, 6, 0], scale: [1, 1.08, 1], transition: { duration: 0.7, ease: 'easeOut' } },
  neutral: { y: [0, -4, 0], rotate: [0, 3, 0], scale: 1, transition: { duration: 0.7, ease: 'easeInOut' } },
  shy: { y: [0, 4, 2], rotate: [0, -2, 0], scale: [1, 0.94, 0.97], transition: { duration: 0.7, ease: 'easeInOut' } },
};

/** Mouth path per mood — all kind; "shy" is a small modest smile, never a frown. */
const MOUTH: Record<BeeMood, string> = {
  idle: 'M40 64 Q50 72 60 64',
  warm: 'M38 62 Q50 78 62 62 Q50 70 38 62',
  neutral: 'M42 66 Q50 71 58 66',
  shy: 'M44 66 Q50 70 56 66',
};

export function BeeCharacter({ mood, size = 140 }: BeeCharacterProps) {
  const reduce = useReducedMotion();
  const animateState = reduce ? 'neutral' : mood;
  const happyEyes = mood === 'warm';
  const lookDown = mood === 'shy';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Bee"
      variants={bodyVariants}
      animate={animateState}
      initial={false}
      style={{ overflow: 'visible' }}
    >
      {/* Wings — gentle flutter behind the body */}
      {!reduce && (
        <>
          <motion.ellipse
            cx="32" cy="34" rx="13" ry="9" fill="#bfe3ff" opacity="0.75"
            animate={{ rotate: [0, -16, 0] }}
            transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '40px', originY: '40px' }}
          />
          <motion.ellipse
            cx="68" cy="34" rx="13" ry="9" fill="#bfe3ff" opacity="0.75"
            animate={{ rotate: [0, 16, 0] }}
            transition={{ duration: 0.28, repeat: Infinity, ease: 'easeInOut' }}
            style={{ originX: '60px', originY: '40px' }}
          />
        </>
      )}

      {/* Antennae */}
      <path d="M44 26 Q40 14 36 12" stroke="#5b4636" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M56 26 Q60 14 64 12" stroke="#5b4636" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="35" cy="11" r="3" fill="#5b4636" />
      <circle cx="65" cy="11" r="3" fill="#5b4636" />

      {/* Body */}
      <ellipse cx="50" cy="56" rx="30" ry="28" fill="#ffcf3f" />
      {/* Stripes */}
      <path d="M28 50 Q50 44 72 50 L72 56 Q50 50 28 56 Z" fill="#5b4636" opacity="0.9" />
      <path d="M30 64 Q50 60 70 64 L70 70 Q50 66 30 70 Z" fill="#5b4636" opacity="0.9" />

      {/* Cheeks */}
      <circle cx="33" cy="58" r="5" fill="#ff9aa2" opacity="0.55" />
      <circle cx="67" cy="58" r="5" fill="#ff9aa2" opacity="0.55" />

      {/* Eyes (group dips for "shy") */}
      <g transform={lookDown ? 'translate(0 3)' : undefined}>
        {happyEyes ? (
          <>
            <path d="M38 48 Q42 44 46 48" stroke="#3a2a1c" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M54 48 Q58 44 62 48" stroke="#3a2a1c" strokeWidth="3" fill="none" strokeLinecap="round" />
          </>
        ) : (
          <>
            <motion.ellipse
              cx="42" cy="48" rx="3.5" ry="4.5" fill="#3a2a1c"
              animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
              transition={{ duration: 0.32, repeat: Infinity, repeatDelay: 2.8, times: [0, 0.85, 0.92, 1] }}
              style={{ originY: '48px' }}
            />
            <motion.ellipse
              cx="58" cy="48" rx="3.5" ry="4.5" fill="#3a2a1c"
              animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
              transition={{ duration: 0.32, repeat: Infinity, repeatDelay: 2.8, times: [0, 0.85, 0.92, 1] }}
              style={{ originY: '48px' }}
            />
          </>
        )}
      </g>

      {/* Mouth */}
      <path d={MOUTH[mood]} stroke="#3a2a1c" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  );
}
