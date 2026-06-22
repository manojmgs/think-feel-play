// filepath: src/components/game/tower-hanoi/ThemeSwitcher.tsx
import React from 'react';
import { cn } from '@/lib/utils';
import type { HanoiTheme } from '@pequemente/shared/types/hanoi';
import { THEME_COLORS } from '@pequemente/shared/types/hanoi';

interface ThemeSwitcherProps {
  currentTheme: HanoiTheme;
  onThemeChange: (theme: HanoiTheme) => void;
}

const THEME_INFO: Record<HanoiTheme, { label: string; emoji: string; animation: string }> = {
  winter: { label: 'Winter', emoji: '❄️', animation: 'animate-spin-slow' },
  space: { label: 'Space', emoji: '🚀', animation: 'animate-bounce-rocket' },
  pirate: { label: 'Pirate', emoji: '🏴‍☠️', animation: 'animate-wave-flag' },
  jungle: { label: 'Jungle', emoji: '🌴', animation: 'animate-sway-tree' },
};

export function ThemeSwitcher({ currentTheme, onThemeChange }: ThemeSwitcherProps) {
  return (
    <div className="flex gap-2 flex-wrap justify-center font-kid">
      {(Object.keys(THEME_INFO) as HanoiTheme[]).map((theme) => {
        const { label, emoji, animation } = THEME_INFO[theme];
        const colors = THEME_COLORS[theme];
        const isActive = currentTheme === theme;

        return (
          <button
            key={theme}
            onClick={() => onThemeChange(theme)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 rounded-full',
              'text-sm font-bold transition-all duration-300',
              'border-3 hover:scale-110 active:scale-95',
              'shadow-lg hover:shadow-xl',
              isActive && 'ring-4 ring-offset-2 scale-105'
            )}
            style={{
              backgroundColor: colors.belly,
              borderColor: colors.body,
              color: colors.body,
              boxShadow: isActive ? `0 4px 20px ${colors.highlight}40` : undefined,
            }}
          >
            <span className={cn('text-2xl', isActive && animation)}>{emoji}</span>
            <span className="hidden sm:inline">{label}</span>
          </button>
        );
      })}

      {/* Animation keyframes */}
      <style>{`
        @keyframes spin-slow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }

        @keyframes bounce-rocket {
          0%, 100% { transform: translateY(0) rotate(-10deg); }
          50% { transform: translateY(-8px) rotate(10deg); }
        }
        .animate-bounce-rocket {
          animation: bounce-rocket 1s ease-in-out infinite;
        }

        @keyframes wave-flag {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(5deg); }
        }
        .animate-wave-flag {
          animation: wave-flag 0.5s ease-in-out infinite;
          transform-origin: bottom left;
        }

        @keyframes sway-tree {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        .animate-sway-tree {
          animation: sway-tree 2s ease-in-out infinite;
          transform-origin: bottom center;
        }
      `}</style>
    </div>
  );
}
