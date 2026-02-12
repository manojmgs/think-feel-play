/**
 * Santa's Delivery - Start Screen
 *
 * Framework Alignment:
 * - ARCHITECT.md: Age-appropriate tier selection
 * - MASTER_DESIGN_FRAMEWORK.md: Progressive complexity
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Gift, Snowflake, Star, Zap, Trophy, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SantaCharacter } from './SantaCharacter';
import { HowToPlayModal } from './HowToPlayModal';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useLanguage } from '@/contexts/LanguageContext';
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
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const { playGameStart } = useSoundEffects();
  const { t } = useLanguage();

  const handleStart = () => {
    if (selectedTier) {
      // Play start sound
      try { playGameStart(); } catch (e) { /* ignore */ }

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
          <span className="hidden sm:inline">{t('common.back')}</span>
        </Button>

        <Button
          onClick={() => setShowHowToPlay(true)}
          className="flex items-center gap-2 bg-blue-500 hover:bg-blue-600 text-white shadow-lg"
        >
          <HelpCircle className="h-5 w-5" />
          <span className="font-bold">{t('game.santa.startScreen.howToPlay')}</span>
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
            {t('game.santa.startScreen.title')}
          </h1>
          <p className="text-lg text-gray-600">
            {t('game.santa.startScreen.subtitle')}
          </p>
        </div>

        {/* Tier selection */}
        <div className="w-full max-w-4xl">
          <h2 className="text-2xl font-black text-center text-blue-900 mb-6 uppercase tracking-wider drop-shadow-sm">
            {t('game.santa.startScreen.chooseChallenge')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TIER_CARDS.map((card) => (
              <button
                key={card.tier}
                onClick={() => setSelectedTier(card)}
                className={cn(
                  "relative group flex flex-col items-center p-6 rounded-3xl transition-all duration-200 outline-none",
                  "bg-white border-2 border-transparent",
                  "shadow-[0_8px_0_0_rgba(0,0,0,0.05)] hover:shadow-[0_12px_20px_0_rgba(0,0,0,0.1)]",
                  "hover:-translate-y-2 active:translate-y-0 active:shadow-none",
                  selectedTier?.tier === card.tier ? 'ring-4 ring-offset-4 ring-blue-500 scale-[1.02]' : 'hover:border-blue-200'
                )}
              >
                {/* Card Icon Header */}
                <div className={cn(
                  "w-20 h-20 rounded-2xl flex items-center justify-center mb-4 text-white shadow-inner transform group-hover:scale-110 transition-transform duration-300",
                  "bg-gradient-to-br",
                  card.color
                )}>
                  <div className="transform scale-150 drop-shadow-md">
                     {card.icon}
                  </div>
                </div>

                <div className="text-center w-full">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <h3 className="text-xl font-black text-gray-800">{t(`game.santaTiers.${card.tier}.title`)}</h3>
                    <span className="text-2xl animate-bounce-gentle" style={{ animationDelay: '0.5s' }}>{card.emoji}</span>
                  </div>

                  <div className="inline-block px-3 py-1 bg-gray-100 rounded-full text-xs font-bold text-gray-500 mb-3 uppercase tracking-wide">
                    {t(`game.santaTiers.${card.tier}.subtitle`)}
                  </div>

                  <p className="text-sm text-gray-500 font-medium leading-relaxed">
                    {t(`game.santaTiers.${card.tier}.description`)}
                  </p>
                </div>

                {/* 'Select' indicator that appears on hover/select */}
                <div className={cn(
                  "absolute inset-x-0 bottom-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                  selectedTier?.tier === card.tier && "opacity-100"
                )}>
                </div>
              </button>
            ))}
          </div>

          {/* Start Button Area */}
          <div className="mt-12 text-center h-24">
             {selectedTier ? (
               <Button
                onClick={handleStart}
                className={cn(
                  "px-12 py-8 text-2xl font-black rounded-full animate-in zoom-in spin-in-1 duration-300",
                  "bg-gradient-to-r from-green-500 to-green-600 shadow-[0_8px_0_0_#15803d]",
                  "hover:scale-105 hover:-translate-y-1 hover:shadow-[0_12px_0_0_#15803d]",
                  "active:translate-y-1 active:shadow-none transition-all"
                )}
               >
                 {t('game.santa.startScreen.startGameButton')} 🚀
               </Button>
             ) : (
               <div className="text-gray-400 font-bold animate-pulse">{t('game.santa.startScreen.selectLevelPrompt')}</div>
             )}
          </div>
        </div>

        {/* Instructions for young children */}
        {selectedTier?.ageGroup === '3-5' && (
          <div className="mt-2 p-4 bg-white/80 backdrop-blur rounded-2xl max-w-md text-center mx-auto border-2 border-green-100 animate-in fade-in slide-in-from-bottom-2">
            <p className="text-sm text-green-800 font-medium">
              <span className="text-xl mr-2">👶</span>
              <span className="font-bold">{t('game.santa.startScreen.howToPlay')}</span>: {t('game.santa.hints.planningTip')}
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

      {/* How to Play Modal */}
      <HowToPlayModal isOpen={showHowToPlay} onClose={() => setShowHowToPlay(false)} />
    </div>
  );
}

export default SantaStartScreen;
