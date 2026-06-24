// @languagebee-mode
/**
 * LevelUpCelebration — shared CEFR level-up overlay.
 *
 * A "wow moment" (Commandment 9) shown when a child reaches a new CEFR level.
 * Identity/growth framing only — no points, no score. Reused by both the classic
 * home and the Today-with-Bee mission home so the moment stays consistent (DRY).
 */
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CEFR_LEVEL_META, TARGET_LANGUAGES } from './types/languageBeeLanguage';
import type { CEFRLevel, TargetLanguage } from './types/languageBeeLanguage';
import { tUI } from './i18n/i18n';

export interface LevelUpCelebrationProps {
  level: CEFRLevel;
  language: TargetLanguage;
  onDismiss: () => void;
  uiLang: string;
}

export function LevelUpCelebration({
  level,
  language,
  onDismiss,
  uiLang,
}: LevelUpCelebrationProps) {
  const meta = CEFR_LEVEL_META[level];
  const langMeta = TARGET_LANGUAGES[language];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-6"
      onClick={onDismiss}
    >
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        className="bg-white rounded-3xl p-8 text-center max-w-sm w-full shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="text-6xl mb-4">🎉</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{tUI('levelUp', uiLang)}</h2>
        <p className="text-gray-600 mb-4">
          {tUI('levelUpBody', uiLang)} <span className="font-bold text-purple-700">{level} {meta.label}</span> in {langMeta.name}!
        </p>
        <p className="text-sm text-gray-500 mb-6">{meta.description}</p>
        <Button
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 font-bold py-6 text-lg"
          onClick={onDismiss}
        >
          {tUI('keepGoing', uiLang)}
        </Button>
      </motion.div>
    </motion.div>
  );
}
