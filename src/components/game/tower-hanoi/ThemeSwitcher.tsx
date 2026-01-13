// filepath: src/components/game/tower-hanoi/ThemeSwitcher.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import type { HanoiTheme } from '@/types/hanoi';
import { THEME_COLORS } from '@/types/hanoi';

interface ThemeSwitcherProps {
  currentTheme: HanoiTheme;
  onThemeChange: (theme: HanoiTheme) => void;
}

const THEME_INFO: Record<HanoiTheme, { label: string; emoji: string }> = {
  winter: { label: 'Winter', emoji: '❄️' },
  space: { label: 'Space', emoji: '🚀' },
  pirate: { label: 'Pirate', emoji: '🏴‍☠️' },
  jungle: { label: 'Jungle', emoji: '🌴' },
};

export function ThemeSwitcher({ currentTheme, onThemeChange }: ThemeSwitcherProps) {
  return (
    <div className="flex gap-2 flex-wrap justify-center font-kid">
      {(Object.keys(THEME_INFO) as HanoiTheme[]).map((theme) => {
        const { label, emoji } = THEME_INFO[theme];
        const colors = THEME_COLORS[theme];
        const isActive = currentTheme === theme;

        return (
          <button
            key={theme}
            onClick={() => onThemeChange(theme)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-full',
              'text-sm font-medium transition-all duration-200',
              'border-2 hover:scale-105 active:scale-95',
              isActive && 'ring-2 ring-offset-2'
            )}
            style={{
              backgroundColor: colors.belly,
              borderColor: colors.body,
              color: colors.body,
              boxShadow: isActive ? `0 0 0 2px ${colors.highlight}` : undefined,
            }}
          >
            <span className="text-xl">{emoji}</span>
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

