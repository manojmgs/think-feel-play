/**
 * SantaSaysChip — compact, collapsible in-play narration for Santa's Delivery.
 *
 * Replaces the full-width story card on the live board (gap S-01..S-04 done
 * differently): a small chip docked in the HUD that NEVER overlaps the map.
 *
 * Behaviour:
 *   • On each phase/beat change it briefly expands to show the line, then
 *     auto-collapses to a tiny "Santa says" pill so the board stays clear.
 *   • Tapping toggles expand and (re)speaks the line.
 *   • Ages 3-7: TTS auto-plays on beat change (via `useSantaTTS`); the line
 *     stays visible longer since they can't read.
 *   • Respects `prefers-reduced-motion` and the ≥60/≥48 px touch floors.
 *
 * Pure presentational — narration comes from `engine/storyBeats.ts`.
 *
 * @see StoryNarrator (hero variant still used on the win screen)
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import { tField } from '@pequemente/shared/types/localizedString';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSantaTTS } from '../hooks/useSantaTTS';
import { getStoryBeat, type StoryPhase } from '../engine/storyBeats';
import type { SantaAgeGroup } from '../types/core';

interface SantaSaysChipProps {
  readonly phase: StoryPhase;
  readonly ageBand: SantaAgeGroup;
  readonly playerAge?: number;
  readonly className?: string;
}

/** How long the line stays expanded before auto-collapsing (ms). */
const DWELL_BY_BAND: Record<SantaAgeGroup, number> = {
  '3-5': 7000,
  '6-7': 6000,
  '8-10': 4500,
  '11-13': 4000,
  '14-18': 4000,
};

const TOUCH_BY_BAND: Record<SantaAgeGroup, string> = {
  '3-5': 'min-h-[60px] text-base',
  '6-7': 'min-h-[52px] text-base',
  '8-10': 'min-h-[44px] text-sm',
  '11-13': 'min-h-[44px] text-sm',
  '14-18': 'min-h-[44px] text-sm',
};

export function SantaSaysChip({ phase, ageBand, playerAge, className }: SantaSaysChipProps) {
  const { language } = useLanguage();
  const { autoPlayEnabled, speak } = useSantaTTS(playerAge);
  const prefersReducedMotion = useReducedMotion();

  const beat = useMemo(() => getStoryBeat(phase, ageBand), [phase, ageBand]);
  const text = useMemo(() => tField(beat.text, language), [beat.text, language]);
  const icon = beat.icon ?? '🎅';

  const [expanded, setExpanded] = useState(true);
  const timerRef = useRef<number | null>(null);

  // On every new beat: speak (3-7), expand, then auto-collapse after the dwell.
  useEffect(() => {
    if (!text) return;
    if (autoPlayEnabled) speak(text);
    setExpanded(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setExpanded(false), DWELL_BY_BAND[ageBand]);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [text, ageBand, autoPlayEnabled, speak]);

  if (!text) return null;

  const handleTap = () => {
    speak(text);
    setExpanded((e) => !e);
  };

  const motionProps = prefersReducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: -8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 } };

  return (
    <motion.button
      type="button"
      onClick={handleTap}
      aria-label={text}
      layout={!prefersReducedMotion}
      className={cn(
        'pointer-events-auto flex items-center gap-2 rounded-full border-2 border-amber-200 bg-white/90 px-3 shadow-lg backdrop-blur-md',
        'text-slate-800 font-bold active:scale-95 focus-visible:ring-4 focus-visible:ring-amber-300/60 transition-transform',
        TOUCH_BY_BAND[ageBand],
        className,
      )}
    >
      <span aria-hidden="true" className="shrink-0 text-xl">{icon}</span>

      <AnimatePresence mode="wait" initial={false}>
        {expanded ? (
          <motion.span
            key={`${phase}-${language}`}
            {...motionProps}
            className="max-w-[60vw] flex-1 truncate text-left leading-snug sm:max-w-xs"
          >
            {text}
          </motion.span>
        ) : (
          <motion.span
            key="collapsed"
            {...motionProps}
            aria-hidden="true"
            className="flex h-2 w-2 shrink-0 rounded-full bg-amber-400"
          />
        )}
      </AnimatePresence>

      <Volume2 aria-hidden="true" className="h-4 w-4 shrink-0 text-amber-500" />
    </motion.button>
  );
}
