// filepath: src/components/game/tower-hanoi/HanoiSuccessModal.tsx
import React from 'react';
import { Button } from '@/components/ui/button';
import { PenguinSVG } from './PenguinSVG';
import type { ThemeColors, HanoiTheme } from '@pequemente/shared/types/hanoi';
import { Sparkles } from 'lucide-react';

interface HanoiSuccessModalProps {
  open: boolean;
  moves: number;
  optimal: number;
  disks: number;
  theme: ThemeColors;
  themeName: HanoiTheme;
  onPlayAgain: () => void;
  onContinue: () => void;
}

export function HanoiSuccessModal({
  open,
  moves,
  optimal,
  disks,
  theme,
  themeName,
  onPlayAgain,
  onContinue,
}: HanoiSuccessModalProps) {
  if (!open) return null;

  const optimalMoves = optimal ?? Math.pow(2, disks) - 1;
  const twoStarThreshold = Math.ceil(optimalMoves * 1.5);
  const stars = moves <= optimalMoves ? 3 : moves <= twoStarThreshold ? 2 : 1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
      <div
        className="bg-white rounded-[2rem] p-8 max-w-sm w-full mx-auto text-center shadow-2xl animate-scale-in border-8 relative overflow-hidden"
        style={{ borderColor: theme.base }}
      >
        {/* Confetti / background decorations could go here */}

        {/* Celebrating penguin */}
        <div className="flex justify-center mb-6 animate-bounce-gentle relative z-10">
          <PenguinSVG
            size="large"
            emotion="proud"
            theme={theme}
            showEyePatch={themeName === 'pirate'}
          />
        </div>

        <h2 className="text-3xl font-extrabold mb-3 tracking-tight" style={{ color: theme.body }}>
          🎉 You Did It! 🎉
        </h2>

        <p className="text-lg font-medium text-gray-600 mb-6">
          You finished in <strong>{moves}</strong> moves (best possible: {optimalMoves}).
        </p>

        {/* Stars */}
        <div className="flex justify-center gap-3 mb-8">
          {[1, 2, 3].map((star) => (
            <div
              key={star}
              className={`transform transition-all duration-500 ${star <= stars ? 'scale-100 rotate-0' : 'scale-75 opacity-30 grayscale'}`}
              style={{ transitionDelay: `${star * 150}ms` }}
            >
              <div className="relative">
                <span className="text-5xl drop-shadow-md">⭐</span>
                 {star <= stars && (
                    <Sparkles
                      className="absolute -top-2 -right-2 text-yellow-400 w-6 h-6 animate-pulse"
                      style={{ animationDelay: `${star * 200}ms` }}
                    />
                 )}
              </div>
            </div>
          ))}
        </div>

        {moves <= optimalMoves && (
          <div className="mb-6 bg-green-50 text-green-700 py-2 px-4 rounded-xl font-bold text-sm animate-pulse-gentle">
            🏆 Perfect Score! You're a Genius!
          </div>
        )}

        <div className="flex flex-col gap-4">
          <Button
            onClick={onPlayAgain}
            className="w-full text-xl py-8 rounded-2xl font-black shadow-lg hover:translate-y-[-2px] hover:shadow-xl transition-all"
            style={{ backgroundColor: theme.highlight }}
          >
            Play Again 🔄
          </Button>
          <Button
            variant="ghost"
            onClick={onContinue}
            className="w-full font-bold text-lg hover:bg-gray-100 rounded-xl"
            style={{ color: theme.body }}
          >
            Back to Games
          </Button>
        </div>
      </div>
    </div>
  );
}
