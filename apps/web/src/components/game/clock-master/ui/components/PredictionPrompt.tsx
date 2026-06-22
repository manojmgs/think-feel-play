/**
 * PROTO-METACOGNITION — Ages 3-5 only (PEDAGOGY_REFERENCE §9.3)
 *
 * Before the child interacts with the clock, ask a concrete prediction:
 *   "Where do you think the little hand goes? 🤔"
 *
 * This is NOT metacognition. It is proto-metacognition — building the *habit*
 * of pausing, predicting, and noticing, which scaffolds true metacognition at ages 7+.
 *
 * Design Rules (§9.3):
 *   ✅ Always use concrete, visible objects
 *   ✅ Prediction, not reflection — "What do you think?" NOT "How did you think?"
 *   ✅ Binary response — tap-to-choose (no text)
 *   ✅ Celebrate the act of predicting — "You made a guess! Let's see what happens!"
 *   ❌ NEVER ask "Why did you choose that?" (too abstract at this age)
 */
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { HoraUiLanguage } from '../../types/core';

interface PredictionPromptProps {
  language: HoraUiLanguage;
  /** Called when child taps "I'm ready to try!" — dismisses the prediction nudge */
  onReady: () => void;
}

const TEXTS: Record<string, { title: string; body: string; cta: string }> = {
  en: {
    title: '🤔 What do you think?',
    body: 'Look at the clock. Where do you think the hands should go?',
    cta: "I'm ready to try! 🖐️",
  },
  hi: {
    title: '🤔 तुम क्या सोचते हो?',
    body: 'घड़ी को देखो। तुम्हें लगता है सुइयाँ कहाँ जानी चाहिए?',
    cta: 'मैं तैयार हूँ! 🖐️',
  },
  es: {
    title: '🤔 ¿Qué piensas?',
    body: 'Mira el reloj. ¿Dónde crees que van las manecillas?',
    cta: '¡Estoy listo! 🖐️',
  },
};

export function PredictionPrompt({ language, onReady }: PredictionPromptProps) {
  const t = TEXTS[language] ?? TEXTS.en;
  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className="rounded-[24px] border-2 border-sky-200 bg-sky-50/95 p-4 shadow-lg backdrop-blur"
    >
      <p className="mb-1 text-lg font-black text-sky-900">{t.title}</p>
      <p className="mb-4 text-sm font-semibold text-sky-800">{t.body}</p>
      <Button
        className="w-full min-h-14 rounded-2xl bg-sky-500 text-base font-bold text-white shadow-md hover:bg-sky-600"
        onClick={onReady}
      >
        {t.cta}
      </Button>
    </motion.div>
  );
}

