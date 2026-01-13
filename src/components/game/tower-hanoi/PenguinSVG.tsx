// filepath: src/components/game/tower-hanoi/PenguinSVG.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import type { PenguinSize, PenguinEmotion, ThemeColors } from '@/types/hanoi';

type PresetSize = 'small' | 'medium' | 'large';

interface PenguinSVGProps {
  // Accept either a numeric PenguinSize (used throughout the game state)
  // or a simple preset string for UI-only places (e.g. success modal)
  size: PenguinSize | PresetSize;
  emotion?: PenguinEmotion;
  theme: ThemeColors;
  isSelected?: boolean;
  isDragging?: boolean;
  showEyePatch?: boolean;
  className?: string;
  // Multiplier for overall penguin scale (used to make penguins larger/smaller per age tier)
  scaleMultiplier?: number;
}

const SIZE_SCALES: Record<number, number> = {
  // We can just compute this dynamically or support up to ~8 disks
  0: 0.5,
  1: 0.6,
  2: 0.7,
  3: 0.8,
  4: 0.9,
  5: 1.0,
  6: 1.1,
  7: 1.2,
};

// Fallback for dynamic sizes
const getScale = (size: number) => 0.5 + (size * 0.1);
// const { width, height } = SIZE_DIMENSIONS[size];
const getDimensions = (size: number) => ({
    width: 48 + (size * 12),
    height: 56 + (size * 12)
});

export function PenguinSVG({
  size,
  emotion = 'normal',
  theme,
  isSelected,
  isDragging,
  showEyePatch,
  className,
  scaleMultiplier,
}: PenguinSVGProps) {
  // Normalize preset sizes to numeric PenguinSize values
  const presetMap: Record<PresetSize, number> = {
    small: 1,
    medium: 4,
    large: 6,
  };

  const numericSize = typeof size === 'number' ? size : presetMap[size as PresetSize];

  // Apply optional scale multiplier
  const finalScaleMultiplier = typeof (scaleMultiplier) === 'number' ? scaleMultiplier : 1;

  const scale = getScale(numericSize) * finalScaleMultiplier;
  const { width, height } = getDimensions(numericSize);
  // Scale width/height too so the SVG box grows/shrinks slightly with multiplier
  const scaledWidth = Math.round(width * finalScaleMultiplier);
  const scaledHeight = Math.round(height * finalScaleMultiplier);

  const getEyeExpression = () => {
    switch (emotion) {
      case 'happy':
        return { leftEye: 'arc', rightEye: 'arc', eyeColor: '#2d3748' };
      case 'sad':
        return { leftEye: 'droopy', rightEye: 'droopy', eyeColor: '#2d3748' };
      case 'warning':
        return { leftEye: 'wide', rightEye: 'wide', eyeColor: '#c53030' };
      case 'proud':
        return { leftEye: 'sparkle', rightEye: 'sparkle', eyeColor: '#d69e2e' };
      default:
        return { leftEye: 'normal', rightEye: 'normal', eyeColor: '#2d3748' };
    }
  };

  const eyeExpr = getEyeExpression();

  const renderEye = (type: string, cx: number, cy: number, isLeft: boolean) => {
    const eyeSize = 4 * scale;

    switch (type) {
      case 'arc':
        // Happy - curved line (closed eye smile)
        return (
          <path
            d={`M ${cx - eyeSize} ${cy} Q ${cx} ${cy - eyeSize * 1.5} ${cx + eyeSize} ${cy}`}
            fill="none"
            stroke={eyeExpr.eyeColor}
            strokeWidth={2 * scale}
            strokeLinecap="round"
          />
        );
      case 'droopy':
        // Sad - droopy eye
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize} ry={eyeSize * 1.2} fill="white" />
            <circle cx={cx} cy={cy + eyeSize * 0.3} r={eyeSize * 0.5} fill={eyeExpr.eyeColor} />
            <path
              d={`M ${cx - eyeSize * 1.2} ${cy - eyeSize * 0.5} L ${cx + eyeSize * 0.5} ${cy - eyeSize * 1.2}`}
              fill="none"
              stroke={eyeExpr.eyeColor}
              strokeWidth={1.5 * scale}
            />
          </>
        );
      case 'wide':
        // Warning - wide eyes
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize * 1.3} ry={eyeSize * 1.5} fill="white" />
            <circle cx={cx} cy={cy} r={eyeSize * 0.6} fill={eyeExpr.eyeColor} />
          </>
        );
      case 'sparkle':
        // Proud - sparkle eyes
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize} ry={eyeSize * 1.1} fill="white" />
            <circle cx={cx} cy={cy} r={eyeSize * 0.5} fill={eyeExpr.eyeColor} />
            <circle cx={cx - eyeSize * 0.3} cy={cy - eyeSize * 0.3} r={eyeSize * 0.2} fill="white" />
          </>
        );
      default:
        // Normal - simple eyes
        return (
          <>
            <ellipse cx={cx} cy={cy} rx={eyeSize} ry={eyeSize * 1.1} fill="white" />
            <circle cx={cx} cy={cy} r={eyeSize * 0.4} fill={eyeExpr.eyeColor} />
          </>
        );
    }
  };

  const baseWidth = 80;
  const baseHeight = 88;
  const centerX = baseWidth / 2;

  // Check if we're on a dark theme (space) to add glow for visibility
  const isDarkTheme = theme.background === '#1a202c';

  return (
    <svg
      width={scaledWidth}
      height={scaledHeight}
      viewBox={`0 0 ${baseWidth} ${baseHeight}`}
      className={cn(
        'transition-all duration-200',
        isSelected && 'filter drop-shadow-lg',
        isDragging && 'scale-110',
        emotion === 'happy' && 'animate-bounce-gentle',
        emotion === 'warning' && 'animate-shake',
        className
      )}
      style={{
        filter: isSelected
          ? `drop-shadow(0 0 8px ${theme.highlight})`
          : isDarkTheme
            ? 'drop-shadow(0 0 6px rgba(255,255,255,0.4)) drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
            : undefined,
      }}
    >
      {/* Glow effect for dark themes */}
      {isDarkTheme && (
        <defs>
          <filter id="penguin-glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
      )}

      {/* Body */}
      <ellipse
        cx={centerX}
        cy={50}
        rx={32 * scale}
        ry={38 * scale}
        fill={theme.body}
      />

      {/* Belly */}
      <ellipse
        cx={centerX}
        cy={55}
        rx={22 * scale}
        ry={28 * scale}
        fill={theme.belly}
      />

      {/* Left Wing */}
      <ellipse
        cx={centerX - 28 * scale}
        cy={50}
        rx={8 * scale}
        ry={20 * scale}
        fill={theme.body}
        transform={`rotate(-15 ${centerX - 28 * scale} 50)`}
      />

      {/* Right Wing */}
      <ellipse
        cx={centerX + 28 * scale}
        cy={50}
        rx={8 * scale}
        ry={20 * scale}
        fill={theme.body}
        transform={`rotate(15 ${centerX + 28 * scale} 50)`}
      />

      {/* Head */}
      <ellipse
        cx={centerX}
        cy={22}
        rx={20 * scale}
        ry={18 * scale}
        fill={theme.body}
      />

      {/* Face (white area) */}
      <ellipse
        cx={centerX}
        cy={24}
        rx={14 * scale}
        ry={12 * scale}
        fill={theme.belly}
      />

      {/* Eyes */}
      {showEyePatch ? (
        <>
          {/* Eye patch for pirate theme */}
          <circle cx={centerX - 8 * scale} cy={22} r={5 * scale} fill="#2d3748" />
          <line
            x1={centerX - 14 * scale}
            y1={18}
            x2={centerX + 14 * scale}
            y2={14}
            stroke="#2d3748"
            strokeWidth={2}
          />
          {renderEye(eyeExpr.rightEye, centerX + 8 * scale, 22, false)}
        </>
      ) : (
        <>
          {renderEye(eyeExpr.leftEye, centerX - 8 * scale, 22, true)}
          {renderEye(eyeExpr.rightEye, centerX + 8 * scale, 22, false)}
        </>
      )}

      {/* Beak */}
      <path
        d={`M ${centerX} ${28} L ${centerX - 6 * scale} ${34} L ${centerX + 6 * scale} ${34} Z`}
        fill={theme.beak}
      />

      {/* Feet */}
      <ellipse
        cx={centerX - 10 * scale}
        cy={86}
        rx={10 * scale}
        ry={4 * scale}
        fill={theme.feet}
      />
      <ellipse
        cx={centerX + 10 * scale}
        cy={86}
        rx={10 * scale}
        ry={4 * scale}
        fill={theme.feet}
      />

      {/* Blinking animation overlay */}
      {emotion === 'normal' && (
        <g className="animate-blink" opacity="0">
          <rect
            x={centerX - 16 * scale}
            y={18}
            width={32 * scale}
            height={8 * scale}
            fill={theme.belly}
          />
        </g>
      )}
    </svg>
  );
}
