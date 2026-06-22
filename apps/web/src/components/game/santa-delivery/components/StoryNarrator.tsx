/**
 * StoryNarrator — mobile-first narration card for Santa's Delivery.
 *
 * Closes gap S-01..S-04 from `SANTA_DELIVERY_GAPS.md`.
 *
 * Renders a Christmas-themed card at the top of the play surface that:
 *   • Shows the story beat for the current `(phase, ageBand)`
 *   • Auto-plays TTS for ages 3-7 on every beat change (via `useSantaTTS`)
 *   • Lets older players tap to re-hear the line
 *   • Respects `prefers-reduced-motion`
 *   • Honours the ≥60 px touch target floor for ages 3-5
 *
 * Pure presentational — narration data comes from `engine/storyBeats.ts`,
 * resolution comes from `tField` in `@pequemente/shared`.
 *
 * @see ARCHITECT.md §"Wow moments" + Commandment #9
 */

import { useEffect, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { tField } from '@pequemente/shared/types/localizedString';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSantaTTS } from '../hooks/useSantaTTS';
import { getStoryBeat, type StoryPhase } from '../engine/storyBeats';
import type { SantaAgeGroup } from '../types/core';

interface StoryNarratorProps {
  readonly phase: StoryPhase;
  readonly ageBand: SantaAgeGroup;
  readonly playerAge?: number;
  /** Visual density — `compact` for in-game header, `hero` for win screen. */
  readonly variant?: 'compact' | 'hero';
  readonly className?: string;
}

const TOUCH_TARGET_BY_BAND: Record<SantaAgeGroup, string> = {
  '3-5': 'min-h-[60px] text-lg sm:text-xl',
  '5-7': 'min-h-[52px] text-base sm:text-lg',
  '8-10': 'min-h-[48px] text-base',
  '11-13': 'min-h-[44px] text-sm sm:text-base',
  '14-17': 'min-h-[44px] text-sm sm:text-base',
};

export function StoryNarrator({
  phase,
  ageBand,
  playerAge,
  variant = 'compact',
  className,
}: StoryNarratorProps) {
  const { language } = useLanguage();
  const { autoPlayEnabled, speak } = useSantaTTS(playerAge);
  const prefersReducedMotion = useReducedMotion();

  const beat = useMemo(() => getStoryBeat(phase, ageBand), [phase, ageBand]);
  const text = useMemo(() => tField(beat.text, language), [beat.text, language]);

  // Auto-play TTS for ages 3-7 whenever the phase (and therefore the beat) changes.
  useEffect(() => {
    if (!autoPlayEnabled) return;
    if (!text) return;
    speak(text);
  }, [autoPlayEnabled, text, speak]);

  if (!text) return null;

  const sizingClasses = TOUCH_TARGET_BY_BAND[ageBand];
  const isHero = variant === 'hero';
  // Respect prefers-reduced-motion: skip translate/scale animation but keep fade.
  const variants = prefersReducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: -16, scale: 0.95 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -16, scale: 0.95 } };

  return (
    <AnimatePresence mode="wait">
      <motion.button
        key={`${phase}-${language}`}
        type="button"
        onClick={() => speak(text)}
        aria-label={text}
        {...variants}
        transition={{ type: prefersReducedMotion ? 'tween' : 'spring', stiffness: 220, damping: 22 }}
        className={cn(
          'flex items-center gap-3 rounded-2xl border-2 shadow-lg backdrop-blur-md',
          'bg-gradient-to-br from-white/95 to-amber-50/95 border-amber-200',
          'text-slate-800 font-bold text-left',
          'active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-amber-300/60',
          'transition-transform select-none',
          isHero ? 'p-4 sm:p-5 max-w-md w-full' : 'px-3 py-2 sm:px-4 sm:py-2 max-w-[90vw]',
          sizingClasses,
          className,
        )}
      >
        <span aria-hidden="true" className={cn('shrink-0', isHero ? 'text-3xl' : 'text-2xl')}>
          {beat.icon ?? '🎅'}
        </span>
        <span className="flex-1 leading-snug">
          {text}
        </span>
        {/* Tap-to-hear icon — visible cue for ages 8+, decorative for 3-7 */}
        <Volume2
          aria-hidden="true"
          className={cn(
            'shrink-0 text-amber-500',
            isHero ? 'h-5 w-5' : 'h-4 w-4',
          )}
        />
      </motion.button>
    </AnimatePresence>
  );
}

