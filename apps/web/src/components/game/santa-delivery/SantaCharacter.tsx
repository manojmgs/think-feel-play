/**
 * Santa Character SVG
 *
 * Expressive Santa character for the delivery game.
 * Similar to PenguinSVG in Tower of Hanoi.
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #9: Create Wow Moments
 * - Emotional feedback through character expressions
 */

import React from 'react';
import { cn } from '@/lib/utils';
import type { SantaEmotion, SantaThemeColors } from './types';
import { SANTA_THEME } from './types';

interface SantaCharacterProps {
  size?: 'small' | 'medium' | 'large';
  emotion?: SantaEmotion;
  theme?: SantaThemeColors;
  isMoving?: boolean;
  direction?: 'left' | 'right';
  className?: string;
}

const SIZE_MAP = {
  small: { width: 48, height: 64 },
  medium: { width: 72, height: 96 },
  large: { width: 96, height: 128 },
};

export function SantaCharacter({
  size = 'medium',
  emotion = 'happy',
  theme = SANTA_THEME,
  isMoving = false,
  direction = 'right',
  className,
}: SantaCharacterProps) {
  const { width, height } = SIZE_MAP[size];

  const getEyeExpression = () => {
    switch (emotion) {
      case 'happy':
        return { type: 'arc', color: '#2d3748' };
      case 'excited':
        return { type: 'sparkle', color: '#d69e2e' };
      case 'worried':
        return { type: 'wide', color: '#2d3748' };
      case 'tired':
        return { type: 'droopy', color: '#718096' };
      case 'proud':
        return { type: 'sparkle', color: '#48bb78' };
      case 'thinking':
        return { type: 'looking', color: '#2d3748' };
      default:
        return { type: 'normal', color: '#2d3748' };
    }
  };

  const getMouthPath = () => {
    switch (emotion) {
      case 'happy':
      case 'excited':
      case 'proud':
        return 'M 35 55 Q 40 62 45 55'; // Smile
      case 'worried':
        return 'M 35 58 Q 40 52 45 58'; // Frown
      case 'tired':
        return 'M 36 56 L 44 56'; // Flat
      case 'thinking':
        return 'M 38 55 Q 42 58 46 55'; // Slight smile
      default:
        return 'M 35 55 Q 40 60 45 55'; // Normal smile
    }
  };

  const eyeExpr = getEyeExpression();

  const renderEye = (cx: number, cy: number) => {
    const eyeSize = 4;

    switch (eyeExpr.type) {
      case 'arc':
        return (
          <path
            d={`M ${cx - eyeSize} ${cy} Q ${cx} ${cy - eyeSize * 1.5} ${cx + eyeSize} ${cy}`}
            fill="none"
            stroke={eyeExpr.color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        );
      case 'sparkle':
        return (
          <>
            <circle cx={cx} cy={cy} r={eyeSize} fill="white" />
            <circle cx={cx} cy={cy} r={eyeSize * 0.5} fill={eyeExpr.color} />
            <circle cx={cx - 1} cy={cy - 1} r={1} fill="white" />
          </>
        );
      case 'wide':
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize * 1.3} ry={eyeSize * 1.5} fill="white" />
            <circle cx={cx} cy={cy} r={eyeSize * 0.6} fill={eyeExpr.color} />
          </>
        );
      case 'droopy':
        return (
          <>
            <ellipse cx={cx} cy={cy + 1} rx={eyeSize} ry={eyeSize * 0.8} fill="white" />
            <circle cx={cx} cy={cy + 1} r={eyeSize * 0.4} fill={eyeExpr.color} />
          </>
        );
      case 'looking': {
        const lookOffset = direction === 'right' ? 2 : -2;
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize} ry={eyeSize * 1.1} fill="white" />
            <circle cx={cx + lookOffset} cy={cy} r={eyeSize * 0.4} fill={eyeExpr.color} />
          </>
        );
      }
      default:
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize} ry={eyeSize * 1.1} fill="white" />
            <circle cx={cx} cy={cy} r={eyeSize * 0.4} fill={eyeExpr.color} />
          </>
        );
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 80 100"
      className={cn(
        'transition-all duration-200',
        isMoving && 'animate-bounce-gentle',
        emotion === 'excited' && 'animate-pulse',
        emotion === 'worried' && 'animate-shake',
        direction === 'left' && 'scale-x-[-1]',
        className
      )}
    >
      {/* Body (Red Suit) */}
      <ellipse
        cx="40"
        cy="70"
        rx="25"
        ry="28"
        fill={theme.santaSuit}
      />

      {/* Belt */}
      <rect x="18" y="65" width="44" height="8" rx="2" fill="#1a202c" />
      <rect x="35" y="63" width="10" height="12" rx="2" fill="#d69e2e" />

      {/* White Fur Trim */}
      <ellipse cx="40" cy="48" rx="22" ry="6" fill="white" />

      {/* Head */}
      <circle cx="40" cy="35" r="18" fill={theme.santaFace} />

      {/* Hat Base */}
      <ellipse cx="40" cy="20" rx="20" ry="4" fill={theme.santaSuit} />

      {/* Hat */}
      <path
        d="M 25 20 L 40 0 L 55 20 Z"
        fill={theme.santaSuit}
      />

      {/* Hat Pom-pom */}
      <circle cx="40" cy="2" r="5" fill="white" />

      {/* Hat Fur Trim */}
      <rect x="20" y="18" width="40" height="6" rx="3" fill="white" />

      {/* Beard */}
      <ellipse cx="40" cy="50" rx="16" ry="12" fill="white" />
      <ellipse cx="32" cy="45" rx="6" ry="4" fill="white" />
      <ellipse cx="48" cy="45" rx="6" ry="4" fill="white" />

      {/* Mustache */}
      <ellipse cx="32" cy="42" rx="7" ry="3" fill="white" />
      <ellipse cx="48" cy="42" rx="7" ry="3" fill="white" />

      {/* Nose */}
      <circle cx="40" cy="40" r="4" fill="#e57373" />

      {/* Rosy Cheeks */}
      <circle cx="28" cy="40" r="4" fill="#ffab91" opacity="0.6" />
      <circle cx="52" cy="40" r="4" fill="#ffab91" opacity="0.6" />

      {/* Eyes */}
      {renderEye(32, 32)}
      {renderEye(48, 32)}

      {/* Eyebrows */}
      <path
        d={emotion === 'worried'
          ? "M 26 28 L 34 26"
          : "M 26 26 L 34 28"}
        fill="none"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
      />
      <path
        d={emotion === 'worried'
          ? "M 46 26 L 54 28"
          : "M 46 28 L 54 26"}
        fill="none"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Mouth */}
      <path
        d={getMouthPath()}
        fill="none"
        stroke="#c53030"
        strokeWidth={2}
        strokeLinecap="round"
      />

      {/* Arms */}
      <ellipse
        cx="12"
        cy="65"
        rx="8"
        ry="14"
        fill={theme.santaSuit}
        transform="rotate(-15 12 65)"
      />
      <ellipse
        cx="68"
        cy="65"
        rx="8"
        ry="14"
        fill={theme.santaSuit}
        transform="rotate(15 68 65)"
      />

      {/* Gloves */}
      <circle cx="8" cy="75" r="6" fill="white" />
      <circle cx="72" cy="75" r="6" fill="white" />

      {/* Boots */}
      <ellipse cx="30" cy="96" rx="10" ry="5" fill="#1a202c" />
      <ellipse cx="50" cy="96" rx="10" ry="5" fill="#1a202c" />

      {/* Gift bag indicator (when carrying) */}
      {emotion === 'happy' && (
        <g transform="translate(60, 50)">
          <rect x="0" y="0" width="15" height="18" rx="2" fill="#c62828" />
          <rect x="5" y="-3" width="5" height="6" rx="1" fill="#d69e2e" />
          <path d="M 3 8 L 12 8" stroke="#d69e2e" strokeWidth="2" />
          <path d="M 7.5 5 L 7.5 11" stroke="#d69e2e" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

export default SantaCharacter;
