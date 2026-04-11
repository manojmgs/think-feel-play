/**
 * POST-HOC CHECK — Ages 3-5 only (PEDAGOGY_REFERENCE §9.3)
 *
 * After the child answers, ask: "Did you think that would happen?"
 * Binary response: 👍 (yes) or 👎 (no).
 *
 * This is the second half of proto-metacognition:
 *   1. PredictionPrompt (before action) — "What do you think?"
 *   2. PostHocCheck (after action) — "Did you think that would happen?"
 *
 * Both build the *habit* of predicting → comparing → noticing.
 * The response itself doesn't matter — the ACT of pausing to check is the goal.
 */
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { HoraUiLanguage } from '../../types/core';

interface PostHocCheckProps {
  language: HoraUiLanguage;
  /** Whether the child got the answer right — used to pick encouragement text */
  wasCorrect: boolean;
  /** Called when child taps either option — the value is informational, not scored */
  onRespond: (predicted: boolean) => void;
}

const TEXTS: Record<string, { title: string; celebrate: string; yes: string; no: string }> = {
  en: {
    title: 'Did you think that would happen?',
    celebrate: 'You made a guess! That helps your brain grow! 🧠✨',
    yes: '👍 Yes!',
    no: '👎 No!',
  },
  hi: {
    title: 'क्या तुमने सोचा था ऐसा होगा?',
    celebrate: 'तुमने अंदाज़ा लगाया! इससे दिमाग बढ़ता है! 🧠✨',
    yes: '👍 हाँ!',
    no: '👎 नहीं!',
  },
  es: {
    title: '¿Pensaste que eso pasaría?',
    celebrate: '¡Hiciste una predicción! ¡Eso ayuda a tu cerebro! 🧠✨',
    yes: '👍 ¡Sí!',
    no: '👎 ¡No!',
  },
};

export function PostHocCheck({ language, wasCorrect: _wasCorrect, onRespond }: PostHocCheckProps) {
  const t = TEXTS[language] ?? TEXTS.en;
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2 }}
      className="rounded-[24px] border-2 border-violet-200 bg-violet-50/95 p-4 shadow-lg backdrop-blur"
    >
      <p className="mb-1 text-base font-black text-violet-900">{t.title}</p>
      <p className="mb-3 text-xs font-semibold text-violet-700">{t.celebrate}</p>
      <div className="grid grid-cols-2 gap-3">
        <Button
          className="min-h-14 rounded-2xl bg-emerald-400 text-lg font-black text-white shadow hover:bg-emerald-500"
          onClick={() => onRespond(true)}
        >
          {t.yes}
        </Button>
        <Button
          className="min-h-14 rounded-2xl bg-rose-400 text-lg font-black text-white shadow hover:bg-rose-500"
          onClick={() => onRespond(false)}
        >
          {t.no}
        </Button>
      </div>
    </motion.div>
  );
}

