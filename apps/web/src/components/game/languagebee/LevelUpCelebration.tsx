// @languagebee-mode
/**
 * LevelUpCelebration — shared CEFR level-up overlay.
 *
 * A "wow moment" (Commandment 9) shown when a child reaches a new CEFR level.
 * Identity/growth framing only — no points, no score. Rendered by the Today-with-Bee
 * home (the production LanguageBee home) when a session promotes the child's level.
 */
import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import { CEFR_LEVEL_META, TARGET_LANGUAGES } from './types/languageBeeLanguage';
import type { CEFRLevel, TargetLanguage } from './types/languageBeeLanguage';
import { tUI } from './i18n/i18n';

export interface LevelUpCelebrationProps {
  level: CEFRLevel;
  language: TargetLanguage;
  onDismiss: () => void;
  uiLang: string;
}

const CONFETTI_PIECES = Array.from({ length: 14 }, (_, i) => i);
const CONFETTI_COLORS = ['#a78bfa', '#f0abfc', '#fbbf24', '#34d399', '#60a5fa'];

/** Lightweight deterministic falling-confetti layer (no extra deps). */
function Confetti() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {CONFETTI_PIECES.map((i) => (
        <motion.span
          key={i}
          className="absolute top-0 h-2.5 w-2.5 rounded-sm"
          style={{ left: `${(i * 7 + 5) % 100}%`, background: CONFETTI_COLORS[i % CONFETTI_COLORS.length] }}
          initial={{ y: '-10%', opacity: 0, rotate: 0 }}
          animate={{ y: '110%', opacity: [0, 1, 1, 0], rotate: 360 }}
          transition={{ duration: 1.8 + (i % 5) * 0.25, repeat: Infinity, delay: (i % 7) * 0.12, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

export function LevelUpCelebration({
  level,
  language,
  onDismiss,
  uiLang,
}: LevelUpCelebrationProps) {
  const meta = CEFR_LEVEL_META[level];
  const langMeta = TARGET_LANGUAGES[language];
  const reduceMotion = useReducedMotion();
  const { playVictory } = useSoundEffects();
  const dismissRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    playVictory();
    dismissRef.current?.focus();
  }, [playVictory]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label={tUI('levelUp', uiLang)}
    >
      {!reduceMotion && <Confetti />}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: 'spring', damping: 15 }}
        className="relative w-full max-w-sm rounded-3xl bg-white p-8 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl text-3xl font-extrabold text-white"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #db2777)' }}
          initial={{ scale: 0, rotate: -25 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
        >
          {level}
        </motion.div>
        <h2 className="mb-1 text-2xl font-bold text-gray-900">{tUI('levelUp', uiLang)}</h2>
        <p className="text-gray-600">{tUI('levelUpBody', uiLang)}</p>
        <p className="mb-3 text-lg font-bold text-purple-700">{level} · {meta.label}</p>
        <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-1 text-sm font-semibold text-purple-700">
          <span aria-hidden>{langMeta.flag}</span> {langMeta.name}
        </span>
        <p className="mb-6 text-sm text-gray-500">{meta.description}</p>
        <Button
          ref={dismissRef}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-600 py-6 text-lg font-bold"
          onClick={onDismiss}
        >
          {tUI('keepGoing', uiLang)}
        </Button>
      </motion.div>
    </motion.div>
  );
}
