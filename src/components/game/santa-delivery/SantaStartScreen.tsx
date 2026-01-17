/**
 * Santa's Delivery - Start Screen
 *
 * Framework Alignment:
 * - ARCHITECT.md: Age-appropriate tier selection
 * - MASTER_DESIGN_FRAMEWORK.md: Progressive complexity
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Gift, Snowflake, Star, Zap, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SantaCharacter } from './SantaCharacter';
import type { SantaTier, SantaAgeGroup, SantaStartOptions } from './types';

interface SantaStartScreenProps {
  onStart: (options: SantaStartOptions) => void;
  onBack: () => void;
}

interface TierCard {
  tier: SantaTier;
  ageGroup: SantaAgeGroup;
  title: string;
  subtitle: string;
  emoji: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

const TIER_CARDS: TierCard[] = [
  {
    tier: 'explorer',
    ageGroup: '3-5',
    title: 'Little Explorer',
    subtitle: 'Ages 3-5',
    emoji: '🎁',
    icon: <Gift className="h-6 w-6" />,
    color: 'from-green-400 to-green-600',
    description: 'Help Santa deliver to nearby houses',
  },
  {
    tier: 'planner',
    ageGroup: '5-7',
    title: 'Path Planner',
    subtitle: 'Ages 5-7',
    emoji: '❄️',
    icon: <Snowflake className="h-6 w-6" />,
    color: 'from-blue-400 to-blue-600',
    description: 'Choose the best path through the village',
  },
  {
    tier: 'strategist',
    ageGroup: '8-10',
    title: 'Route Strategist',
    subtitle: 'Ages 8-10',
    emoji: '⭐',
    icon: <Star className="h-6 w-6" />,
    color: 'from-yellow-400 to-orange-500',
    description: 'Beat the clock with smart planning',
  },
  {
    tier: 'optimizer',
    ageGroup: '11-13',
    title: 'Delivery Optimizer',
    subtitle: 'Ages 11-13',
    emoji: '⚡',
    icon: <Zap className="h-6 w-6" />,
    color: 'from-purple-400 to-purple-600',
    description: 'Balance time, cost, and efficiency',
  },
  {
    tier: 'master',
    ageGroup: '14-17',
    title: 'Logistics Master',
    subtitle: 'Ages 14-17',
    emoji: '🏆',
    icon: <Trophy className="h-6 w-6" />,
    color: 'from-red-400 to-red-600',
    description: 'Master complex delivery networks',
  },
];

export function SantaStartScreen({ onStart, onBack }: SantaStartScreenProps) {
  const [selectedTier, setSelectedTier] = useState<TierCard | null>(null);

  const handleStart = () => {
    if (selectedTier) {
      onStart({
        levelId: `${selectedTier.tier}-1`, // Start with first level of tier
        tier: selectedTier.tier,
        ageGroup: selectedTier.ageGroup,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 via-sky-100 to-white flex flex-col">
      {/* Animated snow background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute text-white text-opacity-60 animate-fall"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${5 + Math.random() * 5}s`,
              fontSize: `${8 + Math.random() * 16}px`,
            }}
          >
            ❄
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="p-4 flex items-center justify-between relative z-10">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center gap-2 text-gray-700 hover:bg-white/50"
        >
          <ArrowLeft className="h-5 w-5" />
          <span className="hidden sm:inline">Back</span>
        </Button>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 pb-8 relative z-10">
        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <SantaCharacter size="large" emotion="excited" />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-red-600 mb-2 drop-shadow-lg">
            🎄 Santa's Delivery 🎄
          </h1>
          <p className="text-lg text-gray-600">
            Help Santa plan the best routes!
          </p>
        </div>

        {/* Tier selection */}
        <div className="w-full max-w-2xl">
          <h2 className="text-xl font-bold text-center text-gray-700 mb-4">
            Choose Your Challenge
          </h2>

          <div className="grid gap-3">
            {TIER_CARDS.map((card) => (
              <button
                key={card.tier}
                onClick={() => setSelectedTier(card)}
                className={cn(
                  'w-full p-4 rounded-2xl border-4 transition-all duration-200',
                  'flex items-center gap-4 text-left',
                  'hover:scale-[1.02] active:scale-[0.98]',
                  selectedTier?.tier === card.tier
                    ? 'border-yellow-400 bg-white shadow-lg scale-[1.02]'
                    : 'border-white/50 bg-white/80 hover:bg-white hover:border-gray-200'
                )}
              >
                <div className={cn(
                  'w-14 h-14 rounded-xl flex items-center justify-center text-white text-2xl',
                  `bg-gradient-to-br ${card.color}`
                )}>
                  {card.emoji}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-gray-800">{card.title}</span>
                    <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                      {card.subtitle}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">{card.description}</p>
                </div>

                {selectedTier?.tier === card.tier && (
                  <div className="text-yellow-500">
                    <Star className="h-6 w-6 fill-current" />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Start button */}
        {selectedTier && (
          <div className="mt-8 animate-fade-in">
            <Button
              onClick={handleStart}
              className={cn(
                'px-8 py-6 text-xl font-bold rounded-2xl shadow-lg',
                'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700',
                'transform hover:scale-105 active:scale-95 transition-all'
              )}
            >
              <Gift className="mr-2 h-6 w-6" />
              Start Delivering! 🛷
            </Button>
          </div>
        )}

        {/* Instructions for young children */}
        {selectedTier?.ageGroup === '3-5' && (
          <div className="mt-6 p-4 bg-white/80 rounded-xl max-w-md text-center">
            <p className="text-sm text-gray-600">
              <span className="font-bold">👨‍👩‍👧 Parents:</span> This mode is designed for
              exploration. There's no timer or failure—just fun path discovery!
            </p>
          </div>
        )}
      </main>

      {/* CSS for falling snow animation */}
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall linear infinite;
        }
        .animate-fade-in {
          animation: fadeIn 0.3s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default SantaStartScreen;
