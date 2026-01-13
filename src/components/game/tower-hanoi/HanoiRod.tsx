// filepath: src/components/game/tower-hanoi/HanoiRod.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import { PenguinSVG } from './PenguinSVG';
import type { PenguinSize, ThemeColors, PenguinEmotion, HanoiTheme } from '@/types/hanoi';
import type { HanoiTier } from './HanoiStartScreen';

interface HanoiRodProps {
  penguins: PenguinSize[];
  rodIndex: number;
  theme: ThemeColors;
  themeName: HanoiTheme;
  tier?: HanoiTier;
  selectedRod: number | null;
  isValidTarget: boolean;
  penguinEmotions: Record<string, PenguinEmotion>;
  onRodClick: (rodIndex: number) => void;
  onDragStart: (rodIndex: number) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (rodIndex: number) => void;
}

export function HanoiRod({
  penguins,
  rodIndex,
  theme,
  themeName,
  tier,
  selectedRod,
  isValidTarget,
  penguinEmotions,
  onRodClick,
  onDragStart,
  onDragOver,
  onDrop,
}: HanoiRodProps) {
  const isSelected = selectedRod === rodIndex;
  const hasMovablePenguin = penguins.length > 0;

  // Visual adjustments per tier to make stacks easier to read for younger kids
  const tierScaleMap: Record<string, number> = {
    baby: 1.18,
    little: 1.05,
    clever: 0.95,
    master: 0.9,
  };

  const tierSpacingMap: Record<string, number> = {
    baby: -8,
    little: -12,
    clever: -15,
    master: -18,
  };

  // Normalize the optional `tier` to string (we use 'baby' as the youngest tier)
  const normalizedTier = String(tier ?? '');
  const scaleMultiplier = normalizedTier ? (tierScaleMap[normalizedTier] ?? 1) : 1;
  const overlapMargin = normalizedTier ? (tierSpacingMap[normalizedTier] ?? -15) : -15;

  return (
    <div
      className={cn(
        'relative flex flex-col items-center justify-end',
        'w-32 sm:w-40 h-72 sm:h-96 mx-2', // increased size for kids
        'transition-all duration-300',
        isValidTarget && !isSelected && 'ring-4 ring-offset-4 rounded-xl',
        isValidTarget && !isSelected && 'animate-pulse-gentle shadow-lg'
      )}
      style={{
        '--ring-color': theme.highlight,
        borderColor: isValidTarget ? theme.highlight : 'transparent',
      } as React.CSSProperties}
      onClick={() => onRodClick(rodIndex)}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver(e);
      }}
      onDrop={() => onDrop(rodIndex)}
      aria-label={`Tower ${['A', 'B', 'C'][rodIndex]}`}
      role="button"
    >
      {/* Rod */}
      <div
        className="absolute bottom-8 w-4 sm:w-5 rounded-t-full shadow-inner"
        style={{
          height: '75%',
          backgroundColor: theme.rod,
        }}
      />

      {/* Base */}
      <div
        className="absolute bottom-0 w-full h-10 rounded-xl shadow-md"
        style={{ backgroundColor: theme.base }}
      />

      {/* Penguins stacked from bottom */}
      <div className="relative z-10 flex flex-col-reverse items-center pb-12 w-full">
        {penguins.map((size, index) => {
          const isTop = index === penguins.length - 1;
          const penguinKey = `${rodIndex}-${index}`;
          const emotion = penguinEmotions[penguinKey] || 'normal';

          return (
            <div
              key={`${size}-${index}`}
              draggable={isTop}
              onDragStart={(e) => {
                if (isTop) {
                  e.dataTransfer.setData('text/plain', String(rodIndex));
                  onDragStart(rodIndex);
                }
              }}
              className={cn(
                'transition-all duration-300 cursor-pointer select-none',
                isTop && hasMovablePenguin && 'hover:scale-105 hover:-translate-y-1',
                isTop && isSelected && 'scale-110 -translate-y-6 z-20'
              )}
              style={{
                 marginBottom: overlapMargin // slightly overlap for stack effect per tier
              }}
            >
              <PenguinSVG
                size={size}
                emotion={emotion}
                theme={theme}
                isSelected={isTop && isSelected}
                showEyePatch={themeName === 'pirate'}
                scaleMultiplier={scaleMultiplier}
              />
            </div>
          );
        })}
      </div>

      {/* Rod label */}
      <div
        className="absolute -bottom-8 px-3 py-1 rounded-full text-lg font-bold shadow-sm"
        style={{
          backgroundColor: theme.belly,
          color: theme.body
        }}
      >
        {['Left', 'Middle', 'Right'][rodIndex]}
      </div>
    </div>
  );
}
