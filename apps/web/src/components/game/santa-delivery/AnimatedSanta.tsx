/**
 * Animated Santa Character - SVG with real walking animation
 *
 * Features:
 * - Leg walking animation (alternating steps)
 * - Arm swinging with gift
 * - Body bounce while walking
 * - Cape/coat sway
 * - Facial expressions
 */

import React, { memo } from 'react';
import { motion } from 'framer-motion';

interface AnimatedSantaProps {
  isWalking: boolean;
  facingLeft?: boolean;
  /** -1..1 normalized direction toward target */
  lookX?: number;
  /** -1..1 normalized direction toward target */
  lookY?: number;
  size?: number;
  className?: string;
}

export const AnimatedSanta = memo(function AnimatedSanta({
  isWalking,
  facingLeft = false,
  lookX = 0,
  lookY = 0,
  size = 80,
  className = ''
}: AnimatedSantaProps) {

  // Animation variants

  // Gift idle sway when standing
  const idleGift = {
    y: [0, -0.8, 0],
    rotate: [0, -1.2, 0],
    transition: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' as const },
  };

  // Smoother, more realistic cadence
  const gait = {
    duration: 0.65,
    repeat: Infinity,
    ease: 'easeInOut' as const,
  };

  // Subtle weight shift (hips) + tiny forward lean while walking
  const hipShift = {
    x: [0, 1.2, 0, -1.2, 0],
    rotate: [0, 0.8, 0, -0.8, 0],
    transition: { ...gait, duration: gait.duration * 2 },
  };

  const walkLean = {
    rotate: [0.6, 1.2, 0.6],
    transition: { ...gait },
  };

  const walkingBodyBounce = {
    y: [0, -2.2, 0],
    transition: { ...gait },
  };

  const idleBodyBounce = {
    y: [0, -1.2, 0],
    transition: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' as const },
  };

  // Legs: smaller swing angles + shorter lift for realistic steps
  const leftThigh = { rotate: [10, -14, 10], transition: gait };
  const rightThigh = { rotate: [-14, 10, -14], transition: gait };

  const leftShin = { rotate: [-6, 14, -6], transition: gait };
  const rightShin = { rotate: [14, -6, 14], transition: gait };

  // Stride: shorter x/y
  const leftFootLift = { y: [0, -3.5, 0], x: [1.2, -1.2, 1.2], transition: gait };
  const rightFootLift = { y: [-3.5, 0, -3.5], x: [-1.2, 1.2, -1.2], transition: gait };

  const leftToe = { rotate: [4, -6, 4], transition: gait };
  const rightToe = { rotate: [-6, 4, -6], transition: gait };

  // Arms: smaller swing
  const leftArmSwing = { rotate: [-10, 12, -10], transition: gait };
  const rightArmSwing = { rotate: [12, -10, 12], transition: gait };

  const giftBounce = { y: [0, -1.5, 0], rotate: [-3, 3, -3], transition: gait };

  const beardWiggle = { skewX: [-1, 1, -1], transition: gait };

  const resolvedHatBobble = {
    rotate: [0, 4, 0, -3, 0],
    x: [0, 1, 0, -1, 0],
    transition: gait,
  };

  // Look: subtle, continuous
  const lookPxX = isWalking ? lookX * 2.4 : lookX * 1.2;
  const lookPxY = isWalking ? lookY * 1.4 : lookY * 0.8;
  const lookDeg = isWalking ? lookX * 2.4 : lookX * 1.6;

  const pupilX = lookPxX * 0.35;
  const pupilY = lookPxY * 0.35;

  // Phase helper: means we can put the swing leg in front via opacity/order cues.
  const frontLegOpacity = isWalking ? 1 : 1;
  const backLegOpacity = isWalking ? 0.92 : 1;

  // Gift idle sway when standing

  // Scale from the original 100x120 design space
  const scale = size / 100;

  return (
    <motion.g className={className} transform={`scale(${scale})`} style={{ transformOrigin: '0px 0px' }}>
      <defs>
        {/* Gradients for depth */}
        <linearGradient id="santaCoatGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#b91c1c" />
        </linearGradient>
        <linearGradient id="santaFaceGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fcd9b6" />
          <stop offset="100%" stopColor="#f5c49c" />
        </linearGradient>
        <linearGradient id="giftGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="100%" stopColor="#dc2626" />
        </linearGradient>
        <filter id="santaShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="rgba(0,0,0,0.3)" />
        </filter>
      </defs>

      {/* Mirror wrapper */}
      <motion.g style={{ transform: facingLeft ? 'scaleX(-1)' : 'scaleX(1)', transformOrigin: '50px 60px' }}>
        {/* Main body group */}
        <motion.g animate={isWalking ? { ...walkingBodyBounce, ...hipShift, ...walkLean } : idleBodyBounce}>
          {/* Shadow */}
          <motion.ellipse
            cx="50"
            cy="115"
            rx={isWalking ? 22 : 20}
            ry="5"
            fill="rgba(0,0,0,0.2)"
            animate={{ rx: isWalking ? [20, 24, 20] : [20, 21, 20] }}
            transition={{ duration: isWalking ? 0.65 : 2.4, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* BACK leg */}
          <motion.g
            opacity={backLegOpacity}
            style={{ originX: '55px', originY: '75px' }}
            animate={isWalking ? rightThigh : { rotate: 0 }}
          >
            <motion.g style={{ originX: '58px', originY: '88px' }} animate={isWalking ? rightShin : { rotate: 0 }}>
              <motion.g animate={isWalking ? rightFootLift : { x: 0, y: 0 }}>
                <path d="M52 75 L55 95 L65 95 L60 75 Z" fill="url(#santaCoatGradient)" />
                <motion.g style={{ originX: '60px', originY: '100px' }} animate={isWalking ? rightToe : { rotate: 0 }}>
                  <ellipse cx="60" cy="100" rx="8" ry="5" fill="#1a1a1a" />
                  <rect x="52" y="93" width="16" height="8" rx="2" fill="#1a1a1a" />
                  <rect x="52" y="92" width="16" height="3" rx="1" fill="#f5f5f5" />
                </motion.g>
              </motion.g>
            </motion.g>
          </motion.g>

          {/* FRONT leg */}
          <motion.g
            opacity={frontLegOpacity}
            style={{ originX: '45px', originY: '75px' }}
            animate={isWalking ? leftThigh : { rotate: 0 }}
          >
            <motion.g style={{ originX: '42px', originY: '88px' }} animate={isWalking ? leftShin : { rotate: 0 }}>
              <motion.g animate={isWalking ? leftFootLift : { x: 0, y: 0 }}>
                <path d="M40 75 L35 95 L45 95 L48 75 Z" fill="url(#santaCoatGradient)" />
                <motion.g style={{ originX: '40px', originY: '100px' }} animate={isWalking ? leftToe : { rotate: 0 }}>
                  <ellipse cx="40" cy="100" rx="8" ry="5" fill="#1a1a1a" />
                  <rect x="32" y="93" width="16" height="8" rx="2" fill="#1a1a1a" />
                  <rect x="32" y="92" width="16" height="3" rx="1" fill="#f5f5f5" />
                </motion.g>
              </motion.g>
            </motion.g>
          </motion.g>

          {/* Body/Coat */}
          <path
            d="M30 40 C30 35 35 30 50 30 C65 30 70 35 70 40 L72 78 L28 78 Z"
            fill="url(#santaCoatGradient)"
            filter="url(#santaShadow)"
          />
          <rect x="28" y="73" width="44" height="6" rx="3" fill="#f5f5f5" />

          {/* Belt */}
          <rect x="32" y="58" width="36" height="8" rx="2" fill="#1a1a1a" />
          <rect x="45" y="56" width="10" height="12" rx="2" fill="#fbbf24" />
          <rect x="48" y="59" width="4" height="6" rx="1" fill="#92400e" />

          <rect x="45" y="38" width="10" height="18" rx="2" fill="#f5f5f5" />

          {/* Left Arm */}
          <motion.g style={{ originX: '32px', originY: '42px' }} animate={isWalking ? leftArmSwing : { rotate: 0 }}>
            <path d="M32 42 C25 45 20 55 22 60 L28 58 C28 55 30 48 35 45 Z" fill="url(#santaCoatGradient)" />
            <circle cx="22" cy="62" r="5" fill="#1a1a1a" />
            <rect x="25" y="55" width="6" height="5" rx="2" fill="#f5f5f5" />
          </motion.g>

          {/* Right Arm + Gift */}
          <motion.g style={{ originX: '68px', originY: '42px' }} animate={isWalking ? rightArmSwing : { rotate: 0 }}>
            <path d="M68 42 C75 45 80 55 78 60 L72 58 C72 55 70 48 65 45 Z" fill="url(#santaCoatGradient)" />
            <rect x="69" y="55" width="6" height="5" rx="2" fill="#f5f5f5" />
            <circle cx="78" cy="62" r="5" fill="#1a1a1a" />

            <motion.g animate={isWalking ? giftBounce : idleGift}>
              <rect x="70" y="50" width="18" height="15" rx="2" fill="url(#giftGradient)" />
              <rect x="77" y="50" width="4" height="15" fill="#fbbf24" />
              <rect x="70" y="55" width="18" height="4" fill="#fbbf24" />
              <ellipse cx="79" cy="50" rx="5" ry="3" fill="#fbbf24" />
              <ellipse cx="75" cy="48" rx="3" ry="4" fill="#fbbf24" />
              <ellipse cx="83" cy="48" rx="3" ry="4" fill="#fbbf24" />
              <circle cx="79" cy="49" r="2" fill="#b45309" />
            </motion.g>
          </motion.g>

          {/* Head */}
          <motion.g
            animate={isWalking ? { x: [0, lookPxX, 0], y: [0, lookPxY * 0.35, 0], rotate: [0, lookDeg * 0.5, 0] } : {}}
            transition={{ duration: 0.65, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="50" cy="22" r="18" fill="url(#santaFaceGradient)" />
            <circle cx="38" cy="24" r="4" fill="#fca5a5" opacity="0.6" />
            <circle cx="62" cy="24" r="4" fill="#fca5a5" opacity="0.6" />

            <motion.g
              animate={isWalking ? { x: [0, lookPxX * 0.6, 0], y: [0, lookPxY * 0.5, 0], scaleY: [1, 1, 0.1, 1, 1] } : { scaleY: [1, 1, 1, 0.1, 1] }}
              transition={{ duration: isWalking ? 1.2 : 4, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ellipse cx="43" cy="18" rx="4.2" ry="4.6" fill="white" opacity="0.9" />
              <ellipse cx="57" cy="18" rx="4.2" ry="4.6" fill="white" opacity="0.9" />
              <circle cx={43 + pupilX} cy={18 + pupilY} r="2.2" fill="#1a1a1a" />
              <circle cx={57 + pupilX} cy={18 + pupilY} r="2.2" fill="#1a1a1a" />
              <circle cx={44 + pupilX * 0.6} cy={17 + pupilY * 0.6} r="1.1" fill="white" />
              <circle cx={58 + pupilX * 0.6} cy={17 + pupilY * 0.6} r="1.1" fill="white" />
            </motion.g>

            <circle cx="50" cy="24" r="4" fill="#ef4444" />
            <circle cx="51" cy="23" r="1.5" fill="#fca5a5" opacity="0.5" />

            <motion.path
              d="M44 29 Q50 35 56 29"
              fill="none"
              stroke="#1a1a1a"
              strokeWidth="2"
              strokeLinecap="round"
              animate={isWalking ? { d: ["M44 29 Q50 35 56 29", "M44 30 Q50 36 56 30", "M44 29 Q50 35 56 29"] } : {}}
              transition={{ duration: 0.4, repeat: Infinity, ease: 'easeInOut' }}
            />

            <motion.g animate={isWalking ? beardWiggle : {}}>
              <ellipse cx="50" cy="34" rx="14" ry="10" fill="white" />
              <ellipse cx="42" cy="30" rx="6" ry="5" fill="white" />
              <ellipse cx="58" cy="30" rx="6" ry="5" fill="white" />
              <path d="M38 38 Q42 42 46 38 Q50 42 54 38 Q58 42 62 38" fill="none" stroke="#e5e5e5" strokeWidth="1" />
            </motion.g>

            <ellipse cx="45" cy="27" rx="5" ry="2" fill="white" />
            <ellipse cx="55" cy="27" rx="5" ry="2" fill="white" />

            <motion.g animate={isWalking ? { y: [0, -1, 0] } : {}} transition={{ duration: 0.4, repeat: Infinity }}>
              <rect x="39" y="12" width="8" height="2" rx="1" fill="white" transform="rotate(-5 43 13)" />
              <rect x="53" y="12" width="8" height="2" rx="1" fill="white" transform="rotate(5 57 13)" />
            </motion.g>

            <path d="M30 12 C30 5 40 -2 50 -2 C60 -2 70 5 70 12 L68 15 L32 15 Z" fill="url(#santaCoatGradient)" />
            <rect x="28" y="10" width="44" height="7" rx="3" fill="white" />

            <motion.g
              animate={isWalking ? resolvedHatBobble : { rotate: [0, 2, 0, -2, 0], transition: { duration: 3, repeat: Infinity } }}
              style={{ originX: '50px', originY: '5px' }}
            >
              <path d="M50 -2 C55 -5 65 -15 70 -20 L75 -18 C72 -12 62 0 55 5 Z" fill="url(#santaCoatGradient)" />
              <circle cx="73" cy="-19" r="6" fill="white" />
              <circle cx="71" cy="-21" r="2" fill="#f5f5f5" />
            </motion.g>
          </motion.g>
        </motion.g>
      </motion.g>
    </motion.g>
  );
});

