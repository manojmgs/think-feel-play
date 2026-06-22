// filepath: src/components/game/tower-hanoi/DiskSVG.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import type { ThemeColors } from '@pequemente/shared/types/hanoi';
import type { PenguinSize } from '@pequemente/shared/types/hanoi';

interface DiskSVGProps {
  size: PenguinSize | 'tiny' | 'small' | 'medium' | 'large' | 'xlarge';
  theme: ThemeColors;
  isSelected?: boolean;
  scaleMultiplier?: number;
}

// Support legacy string sizes and numeric game sizes (0..7)
const WIDTH_MAP: Record<string, number> = {
  tiny: 34,
  small: 44,
  medium: 56,
  large: 72,
  xlarge: 92,
  '0': 40,
  '1': 52,
  '2': 64,
  '3': 76,
  '4': 88,
  '5': 100,
  '6': 112,
  '7': 124,
};

// Shape configurations for "Teacher Mode" learning - progression by sides/complexity
// We use clip-path for non-standard shapes to make them look like real geometric blocks
const SHAPE_CONFIG: Record<string, { label: string; icon: string; clipPath?: string; borderRadius?: string; widthRatio?: number }> = {
  // Smallest (Top) - Circle
  '0': { label: 'Circle', icon: '●', borderRadius: '50%' },

  // Oval / Rounded Rect
  '1': { label: 'Oval', icon: '⬭', borderRadius: '20px' },

  // Triangle (Trapezoidal 3D prism look really, but we simulate a triangle top)
  '2': {
    label: 'Triangle',
    icon: '▲',
    borderRadius: '4px', // Fallback
    clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
    widthRatio: 1.2
  },

  // Square
  '3': { label: 'Square', icon: '■', borderRadius: '4px' },

  // Pentagon
  '4': {
    label: 'Pentagon',
    icon: '⬠',
    borderRadius: '4px',
    clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)'
  },

  // Hexagon
  '5': {
    label: 'Hexagon',
    icon: '⬡',
    borderRadius: '4px',
    clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)'
  },

  // Heptagon
  '6': {
    label: 'Heptagon',
    icon: '⬡',
    borderRadius: '4px',
    clipPath: 'polygon(50% 0%, 90% 20%, 100% 60%, 75% 100%, 25% 100%, 0% 60%, 10% 20%)'
  },

  // Octagon
  '7': {
    label: 'Octagon',
    icon: '🛑',
    borderRadius: '4px',
    clipPath: 'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)'
  },
};

// Distinct colors for each shape to make them visually pop
const SHAPE_COLORS: Record<string, string[]> = {
  '0': ['#F6E05E', '#D69E2E', '#B7791F'], // Yellow (Top/Smallest) - distinctive bright top
  '1': ['#F687B3', '#D53F8C', '#B83280'], // Pink
  '2': ['#4FD1C5', '#319795', '#285E61'], // Teal/Cyan
  '3': ['#F6AD55', '#DD6B20', '#C05621'], // Orange
  '4': ['#63B3ED', '#3182CE', '#2B6CB0'], // Blue
  '5': ['#9F7AEA', '#805AD5', '#6B46C1'], // Purple
  '6': ['#68D391', '#38A169', '#2F855A'], // Green (large base)
  '7': ['#F56565', '#C53030', '#9B2C2C'], // Red (largest base)
};

export function DiskSVG({ size, theme, isSelected = false, scaleMultiplier = 1 }: DiskSVGProps) {
  const key = typeof size === 'number' ? String(size) : size;
  const config = SHAPE_CONFIG[key] || SHAPE_CONFIG['0'];
  const baseW = WIDTH_MAP[key] ?? 56;

  // Adjust width if shape needs more space (like triangle)
  const adjustedBaseW = baseW * (config.widthRatio || 1);

  // Make disks thicker/chunky for better visibility and handling
  const w = Math.round(adjustedBaseW * scaleMultiplier);
  const h = Math.max(28, Math.round((adjustedBaseW / 2.5) * scaleMultiplier));

  // Get shape config or fallback
  const shape = SHAPE_CONFIG[key] || { label: '', icon: '', borderRadius: '8px' };

  // Use custom color if defined for this shape, otherwise fallback to theme
  const customColors = SHAPE_COLORS[key];
  const bgGradient = customColors
    ? `linear-gradient(180deg, ${customColors[0]} 0%, ${customColors[1]} 45%, ${customColors[2]} 120%)`
    : `linear-gradient(180deg, ${theme.belly} 0%, ${theme.highlight} 45%, ${theme.body} 120%)`;
  const borderColor = customColors ? customColors[2] : theme.body;

  // Render Strategy:
  // If it has a clip-path, we render a "block" using that shape.
  // Standard CSS border-radius is used for Circle/Square/Oval (cleaner for simple shapes).

  const isComplexShape = !!shape.clipPath;

  return (
    <div
      className={cn(
        'relative flex items-center justify-center transition-transform',
        isSelected && 'scale-105',
        !isComplexShape && 'shadow-md border-2' // Standard shapes get normal borders
      )}
      style={{
        width: `${w}px`,
        height: `${h}px`,
        // For standard shapes:
        ...(!isComplexShape ? {
          background: bgGradient,
          borderColor: borderColor,
          borderRadius: shape.borderRadius,
          boxShadow: isSelected
            ? `0 10px 30px ${customColors ? customColors[1] : theme.highlight}55`
            : `0 4px 6px rgba(0,0,0,0.2)`,
        } : {}),
        // For complex shapes, wrapper is just a container, visual is inner
      }}
      aria-label={shape.label || 'Disk'}
    >
      {isComplexShape ? (
        <>
          {/* Shadow/Base Layer for 3D effect */}
          <div
            className="absolute inset-0 top-1.5 opacity-40 bg-black/30"
            style={{ clipPath: shape.clipPath }}
          />
          {/* Main Shape Layer */}
          <div
            className="absolute inset-0 z-10"
            style={{
              background: bgGradient,
              clipPath: shape.clipPath,
              // Add a subtle internal border effect via filter since border doesn't follow clip-path
              filter: `drop-shadow(0 1px 0 ${borderColor})`,
            }}
          >
             {/* Gloss/Shine */}
             <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/30 to-white/0 opacity-50" />
          </div>
        </>
      ) : (
        /* Inner texture for standard shapes */
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(90deg, transparent 40%, rgba(255,255,255,0.4) 50%, transparent 60%)',
          }}
        />
      )}

      {/* Shape Icon */}
      <div
        className={cn(
          "relative z-20 text-[10px] sm:text-xs font-bold opacity-90 drop-shadow-sm",
          isComplexShape && "mt-1" // nudge icon down for 3D persp
        )}
        style={{ color: isComplexShape ? 'white' : theme.body }}
      >
        {shape.icon}
      </div>
    </div>
  );
}

export default DiskSVG;
