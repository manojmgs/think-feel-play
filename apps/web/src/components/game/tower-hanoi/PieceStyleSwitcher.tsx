// filepath: src/components/game/tower-hanoi/PieceStyleSwitcher.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import type { ThemeColors } from '@pequemente/shared/types/hanoi';

export type HanoiPieceStyle = 'penguin' | 'disk';

interface PieceStyleSwitcherProps {
  value: HanoiPieceStyle;
  onChange: (value: HanoiPieceStyle) => void;
  theme: ThemeColors;
}

export function PieceStyleSwitcher({ value, onChange, theme }: PieceStyleSwitcherProps) {
  const options: Array<{ id: HanoiPieceStyle; label: string; emoji: string }> = [
    { id: 'penguin', label: 'Penguin', emoji: '🐧' },
    { id: 'disk', label: 'Disk', emoji: '🟠' },
  ];

  return (
    <div
      className="inline-flex items-center gap-1 bg-white/70 backdrop-blur-sm rounded-full p-1 shadow-md"
      style={{ border: `2px solid ${theme.highlight}` }}
      aria-label="Choose piece style"
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-bold transition-all',
              active ? 'shadow-sm' : 'opacity-80 hover:opacity-100',
            )}
            style={
              active
                ? { backgroundColor: theme.belly, color: theme.body }
                : { backgroundColor: 'transparent', color: theme.body }
            }
          >
            <span className="text-base">{opt.emoji}</span>
            <span className="hidden sm:inline">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default PieceStyleSwitcher;

