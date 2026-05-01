/**
 * Santa's Delivery - Start Screen
 *
 * Framework Alignment:
 * - ARCHITECT.md: Age-appropriate tier selection
 * - MASTER_DESIGN_FRAMEWORK.md: Progressive complexity
 */

import { useMemo, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Gift, Snowflake, Star, Zap, Trophy, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SantaCharacter } from './SantaCharacter';
import { HowToPlayModal } from './HowToPlayModal';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import type { SantaTier, SantaAgeGroup, SantaStartOptions } from './types';

interface SantaStartScreenProps {
  onStart: (options: SantaStartOptions) => void;
  onBack: () => void;
}

interface TierCard {
  tier: SantaTier;
  ageGroup: SantaAgeGroup;
  emoji: string;
  icon: ReactNode;
  gradient: string;
  auraColor: string;
}

interface SnowParticle {
  id: number;
  left: string;
  delay: string;
  duration: string;
  size: string;
  opacity: number;
}

const AGE_SUPPORT_BAND: SantaAgeGroup = '3-5';
const SNOW_PARTICLE_COUNT = 18;

const TIER_CARDS: TierCard[] = [
  {
    tier: 'explorer',
    ageGroup: '3-5',
    emoji: '🎁',
    icon: <Gift className="h-6 w-6" />,
    gradient: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
    auraColor: 'rgba(34, 197, 94, 0.38)',
  },
  {
    tier: 'planner',
    ageGroup: '5-7',
    emoji: '❄️',
    icon: <Snowflake className="h-6 w-6" />,
    gradient: 'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
    auraColor: 'rgba(59, 130, 246, 0.38)',
  },
  {
    tier: 'strategist',
    ageGroup: '8-10',
    emoji: '⭐',
    icon: <Star className="h-6 w-6" />,
    gradient: 'linear-gradient(135deg, #facc15 0%, #fb923c 100%)',
    auraColor: 'rgba(251, 146, 60, 0.34)',
  },
  {
    tier: 'optimizer',
    ageGroup: '11-13',
    emoji: '⚡',
    icon: <Zap className="h-6 w-6" />,
    gradient: 'linear-gradient(135deg, #c084fc 0%, #9333ea 100%)',
    auraColor: 'rgba(192, 132, 252, 0.32)',
  },
  {
    tier: 'master',
    ageGroup: '14-17',
    emoji: '🏆',
    icon: <Trophy className="h-6 w-6" />,
    gradient: 'linear-gradient(135deg, #f87171 0%, #dc2626 100%)',
    auraColor: 'rgba(248, 113, 113, 0.32)',
  },
];

function createSnowParticles(count: number): SnowParticle[] {
  return Array.from({ length: count }, (_, id) => ({
    id,
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 5}s`,
    duration: `${6 + Math.random() * 6}s`,
    size: `${10 + Math.random() * 16}px`,
    opacity: 0.28 + Math.random() * 0.36,
  }));
}

function SnowBackdrop({ particles }: { particles: SnowParticle[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.22),transparent_42%),linear-gradient(180deg,rgba(255,255,255,0.12),transparent_62%)]" />
      {particles.map((particle) => (
        <span
          key={particle.id}
          className="pm-santa-snowflake absolute select-none text-white"
          style={{
            left: particle.left,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
            fontSize: particle.size,
            opacity: particle.opacity,
          }}
        >
          ❄
        </span>
      ))}
      <div className="absolute inset-x-0 bottom-0 h-40 bg-[linear-gradient(180deg,transparent_0%,rgba(255,255,255,0.10)_100%)]" />
    </div>
  );
}

interface ChallengeCardProps {
  card: TierCard;
  index: number;
  isSelected: boolean;
  onSelect: (card: TierCard) => void;
  shouldReduceMotion: boolean;
  t: (key: string) => string;
}

function ChallengeCard({
  card,
  index,
  isSelected,
  onSelect,
  shouldReduceMotion,
  t,
}: ChallengeCardProps) {
  const title = t(`game.santaTiers.${card.tier}.title`);
  const subtitle = t(`game.santaTiers.${card.tier}.subtitle`);
  const description = t(`game.santaTiers.${card.tier}.description`);

  return (
    <motion.button
      type="button"
      aria-pressed={isSelected}
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={shouldReduceMotion ? { opacity: 1, y: 0, scale: 1 } : { opacity: 1, y: [0, -4, 0], scale: 1 }}
      transition={shouldReduceMotion
        ? { duration: 0.3, delay: index * 0.05 }
        : {
            opacity: { duration: 0.3, delay: index * 0.05 },
            scale: { duration: 0.3, delay: index * 0.05 },
            y: { duration: 4.8 + index * 0.25, repeat: Infinity, ease: 'easeInOut', delay: index * 0.08 },
          }}
      whileHover={shouldReduceMotion ? undefined : { y: -8, scale: 1.02 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.985 }}
      onClick={() => onSelect(card)}
      className={cn(
        'group relative flex min-h-[286px] w-full flex-col overflow-hidden rounded-[calc(var(--theme-radius-lg)+8px)] border-2 p-5 text-left touch-manipulation pm-surface-frosted',
        isSelected
          ? 'border-[var(--theme-primary)] pm-win-glow'
          : 'pm-border-subtle hover:border-[var(--color-border-accent)]'
      )}
      style={{
        boxShadow: isSelected ? 'var(--theme-shadow-lg)' : 'var(--theme-shadow-md)',
      }}
    >
      <div className="absolute right-4 top-3 h-24 w-24 rounded-full blur-3xl" style={{ background: card.auraColor }} />

      <div className="mb-5 flex items-start justify-between gap-3">
        <span className="inline-flex rounded-full border px-3 py-1.5 text-xs font-black uppercase tracking-[0.18em] pm-surface-neutral pm-border-subtle pm-text sm:text-sm">
          {subtitle}
        </span>
        <span className={cn('text-2xl drop-shadow-sm', isSelected ? 'text-primary' : 'opacity-90')} aria-hidden="true">
          {isSelected ? '✨' : card.emoji}
        </span>
      </div>

      <div className="mb-5 flex items-center gap-4">
        <motion.div
          animate={shouldReduceMotion ? undefined : { rotate: [0, -3, 3, 0], scale: [1, 1.04, 1] }}
          transition={{ duration: 3.8 + index * 0.2, repeat: Infinity, ease: 'easeInOut' }}
          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[calc(var(--theme-radius-md)+2px)] text-white shadow-lg"
          style={{ backgroundImage: card.gradient }}
        >
          <span className="scale-[1.35] drop-shadow-md">{card.icon}</span>
        </motion.div>

        <div className="min-w-0">
          <h3 className="pm-game-heading pm-heading text-[1.55rem] leading-tight sm:text-[1.75rem]">
            {title}
          </h3>
        </div>
      </div>

      <p className="flex-1 text-sm font-semibold leading-6 pm-text-secondary sm:text-base">
        {description}
      </p>

      <div className="mt-5 flex items-center gap-2 text-sm font-bold pm-text">
        <span className="inline-flex h-2.5 w-2.5 rounded-full" style={{ background: card.auraColor }} />
        <span>{subtitle}</span>
      </div>
    </motion.button>
  );
}

/**
 * Premium, mobile-first challenge selection screen for Santa's Delivery.
 */
export function SantaStartScreen({ onStart, onBack }: SantaStartScreenProps) {
  const [selectedTier, setSelectedTier] = useState<TierCard | null>(null);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  const { playClick, playGameStart } = useSoundEffects();
  const { hapticClick, hapticSuccess } = useDeviceFeedback();
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const snowParticles = useMemo(() => createSnowParticles(SNOW_PARTICLE_COUNT), []);

  const handleTierSelect = (card: TierCard) => {
    setSelectedTier(card);

    try {
      playClick();
      hapticClick();
    } catch {
      // Non-critical delight only.
    }
  };

  const handleStart = () => {
    if (!selectedTier) {
      return;
    }

    try {
      playGameStart();
      hapticSuccess();
    } catch {
      // Non-critical delight only.
    }

    onStart({
      levelId: `${selectedTier.tier}-1`,
      tier: selectedTier.tier,
      ageGroup: selectedTier.ageGroup,
    });
  };

  const selectedTitle = selectedTier ? t(`game.santaTiers.${selectedTier.tier}.title`) : null;
  const selectedDescription = selectedTier ? t(`game.santaTiers.${selectedTier.tier}.description`) : null;

  return (
    <div className="pm-page-bg relative min-h-screen overflow-x-hidden">
      <SnowBackdrop particles={snowParticles} />

      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 pt-4 sm:px-6 lg:px-8 pm-floating-ui-safe">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="ghost"
            onClick={onBack}
            className="min-h-[52px] w-full justify-center gap-2 rounded-full border-2 px-5 text-base font-bold pm-surface-frosted pm-border-subtle pm-text sm:w-auto"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>{t('common.back')}</span>
          </Button>

          <Button
            onClick={() => setShowHowToPlay(true)}
            className="pm-cta-btn min-h-[54px] w-full rounded-full px-6 text-base sm:w-auto"
          >
            <HelpCircle className="h-5 w-5" />
            <span>{t('game.santa.startScreen.howToPlay')}</span>
          </Button>
        </header>

        <main className="flex flex-1 flex-col gap-8 pb-2 sm:gap-10 lg:gap-12">
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="rounded-[calc(var(--theme-radius-xl)+6px)] border border-white/15 px-4 py-6 shadow-[var(--theme-shadow-lg)] pm-surface-frosted sm:px-6 lg:px-8"
          >
            <div className="grid items-center gap-6 lg:grid-cols-[auto,1fr] lg:gap-8">
              <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full border border-white/15 bg-white/10 shadow-lg sm:h-32 sm:w-32 lg:mx-0">
                <SantaCharacter size="large" emotion="excited" />
              </div>

              <div className="text-center lg:text-left">
                <div className="mb-4 inline-flex items-center rounded-full border px-4 py-2 text-xs font-black uppercase tracking-[0.22em] pm-surface-neutral pm-border-subtle pm-text sm:text-sm">
                  {t('game.santa.startScreen.chooseChallenge')}
                </div>
                <h1 className="pm-game-heading pm-heading text-4xl leading-none sm:text-5xl lg:text-6xl">
                  {t('game.santa.startScreen.title')}
                </h1>
                <p className="mx-auto mt-4 max-w-2xl text-base font-semibold leading-7 pm-text-secondary sm:text-lg lg:mx-0 lg:text-xl">
                  {t('game.santa.startScreen.subtitle')}
                </p>
              </div>
            </div>
          </motion.section>

          <section className="flex flex-col gap-5 sm:gap-6">
            <div className="text-center">
              <h2 className="pm-game-heading pm-heading text-2xl sm:text-3xl">
                {t('game.santa.startScreen.chooseChallenge')}
              </h2>
              <p className="mt-2 text-sm font-bold pm-text-secondary sm:text-base">
                {t('game.santa.startScreen.selectLevelPrompt')}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
              {TIER_CARDS.map((card, index) => (
                <ChallengeCard
                  key={card.tier}
                  card={card}
                  index={index}
                  isSelected={selectedTier?.tier === card.tier}
                  onSelect={handleTierSelect}
                  shouldReduceMotion={shouldReduceMotion}
                  t={t}
                />
              ))}
            </div>
          </section>

          <section className="mt-auto flex flex-col gap-4 pb-2">
            {selectedTier ? (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="rounded-[calc(var(--theme-radius-lg)+4px)] border-2 p-5 shadow-[var(--theme-shadow-md)] pm-info-card lg:flex-1">
                  <p className="text-xs font-black uppercase tracking-[0.2em] pm-text-secondary">
                    {t('game.santa.startScreen.chooseChallenge')}
                  </p>
                  <h3 className="mt-2 pm-game-heading pm-heading text-2xl">
                    {selectedTitle}
                  </h3>
                  <p className="mt-2 text-sm font-semibold leading-6 pm-text-secondary sm:text-base">
                    {selectedDescription}
                  </p>
                </div>

                <Button
                  onClick={handleStart}
                  className="pm-cta-btn min-h-[64px] w-full rounded-[calc(var(--theme-radius-md)+6px)] px-8 py-4 text-lg sm:text-xl lg:w-auto lg:min-w-[17rem]"
                >
                  {t('game.santa.startScreen.startGameButton')}
                  <span aria-hidden="true">🚀</span>
                </Button>
              </motion.div>
            ) : (
              <div className="mx-auto inline-flex max-w-full items-center justify-center rounded-full border px-5 py-3 text-center text-sm font-black shadow-[var(--theme-shadow-sm)] pm-surface-frosted pm-border-subtle pm-text sm:px-8 sm:text-base">
                {t('game.santa.startScreen.selectLevelPrompt')}
              </div>
            )}

            {selectedTier?.ageGroup === AGE_SUPPORT_BAND && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="mx-auto max-w-2xl rounded-[calc(var(--theme-radius-lg)+2px)] border-2 p-4 text-center shadow-[var(--theme-shadow-sm)] pm-info-card-success"
              >
                <p className="text-sm font-bold leading-6 sm:text-base">
                  <span className="mr-2 text-xl" aria-hidden="true">👶</span>
                  <span className="pm-heading">{t('game.santa.startScreen.howToPlay')}</span>
                  <span className="pm-text-secondary">: {t('game.santa.hints.planningTip')}</span>
                </p>
              </motion.div>
            )}
          </section>
        </main>
      </div>

      <style>{`
        @keyframes pm-santa-fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 0;
          }
          12% {
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) translateX(12px) rotate(360deg);
            opacity: 0;
          }
        }

        .pm-santa-snowflake {
          animation: pm-santa-fall linear infinite;
        }
      `}</style>

      <HowToPlayModal isOpen={showHowToPlay} onClose={() => setShowHowToPlay(false)} />
    </div>
  );
}

export default SantaStartScreen;
