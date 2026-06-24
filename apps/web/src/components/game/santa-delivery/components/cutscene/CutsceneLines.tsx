/**
 * CutsceneLines — narration card + controls for the Mission Intro.
 *
 * Shows the current scripted line in a frosted Christmas card with progress
 * dots, a Skip affordance (top-right), and a Next/Start CTA. Touch targets
 * meet the ≥60 px (3-5) / ≥48 px floors per AGE_COGNITIVE_PROFILES.md.
 *
 * Pure presentational — all state lives in `useMissionIntro`.
 */

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SantaAgeGroup } from '../../types/core';

interface CutsceneLinesProps {
  readonly ageBand: SantaAgeGroup;
  readonly line: string;
  readonly lineIndex: number;
  readonly totalLines: number;
  readonly isLastLine: boolean;
  readonly nextLabel: string;
  readonly startLabel: string;
  readonly skipLabel: string;
  readonly reducedMotion: boolean;
  readonly onNext: () => void;
  readonly onSkip: () => void;
}

const CTA_SIZE_BY_BAND: Record<SantaAgeGroup, string> = {
  '3-5': 'min-h-[60px] text-xl px-8',
  '5-7': 'min-h-[52px] text-lg px-7',
  '8-10': 'min-h-[48px] text-base px-6',
  '11-13': 'min-h-[48px] text-base px-6',
  '14-17': 'min-h-[48px] text-base px-6',
};

export function CutsceneLines({
  ageBand,
  line,
  lineIndex,
  totalLines,
  isLastLine,
  nextLabel,
  startLabel,
  skipLabel,
  reducedMotion,
  onNext,
  onSkip,
}: CutsceneLinesProps) {
  const lineVariants = reducedMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -18 } };

  return (
    <>
      {/* Skip — top-right, always reachable */}
      <button
        type="button"
        onClick={onSkip}
        className="absolute right-4 top-4 min-h-[44px] rounded-full bg-white/15 px-4 text-sm font-bold text-white/90 backdrop-blur-md transition-colors hover:bg-white/25 active:scale-95 focus-visible:ring-4 focus-visible:ring-white/40"
      >
        {skipLabel} ⏭
      </button>

      {/* Narration card */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-4 px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={lineIndex}
            {...lineVariants}
            transition={{ type: reducedMotion ? 'tween' : 'spring', stiffness: 240, damping: 24 }}
            className="flex w-full max-w-md items-center gap-3 rounded-3xl border-2 border-amber-200/70 bg-white/95 p-5 text-left shadow-2xl backdrop-blur-md"
          >
            <span aria-hidden="true" className="shrink-0 text-3xl">🎅</span>
            <p className="flex-1 text-lg font-bold leading-snug text-slate-800">{line}</p>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots */}
        <div className="flex items-center gap-2" aria-hidden="true">
          {Array.from({ length: totalLines }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-2 rounded-full transition-all',
                i === lineIndex ? 'w-6 bg-amber-300' : 'w-2 bg-white/40',
              )}
            />
          ))}
        </div>

        {/* CTA */}
        <button
          type="button"
          onClick={onNext}
          className={cn(
            'flex items-center justify-center gap-2 rounded-2xl font-black text-white shadow-lg transition-transform active:scale-95 focus-visible:ring-4 focus-visible:ring-emerald-300/60',
            'bg-gradient-to-b from-emerald-500 to-emerald-600 border-b-4 border-emerald-700',
            CTA_SIZE_BY_BAND[ageBand],
          )}
        >
          {isLastLine ? (
            <>
              <Sparkles className="h-5 w-5" />
              {startLabel}
            </>
          ) : (
            <>
              {nextLabel}
              <ChevronRight className="h-5 w-5" />
            </>
          )}
        </button>
      </div>
    </>
  );
}
