/**
 * WORLD ENTRY SCREEN — TIME QUEST
 *
 * Narrative introduction shown before gameplay begins.
 * Per PEDAGOGY_REFERENCE §7 (Intrinsic Motivation):
 * "Narrative context transforms tasks from 'answers to questions'
 * into 'problems worth solving'."
 *
 * Design rules:
 * - Identity framing first: "You are becoming..."
 * - World narrative second: "In this world..."
 * - Challenge preview last: "Here's what you'll do"
 * - TTS auto-play for ages 3-7 (MODULE_BIBLE §8)
 * - Large touch targets for ages 3-5 (MODULE_BIBLE §11)
 */
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { WorldDefinition } from '../../types/core';

interface WorldEntryScreenProps {
  world: WorldDefinition;
  playerName: string;
  playerAge: number;
  language: string;
  onBegin: () => void;
  onBack: () => void;
}

const BUTTON_TEXTS = {
  en: { begin: "Let's Go! →", back: '← World Map' },
  hi: { begin: 'चलते हैं! →', back: '← विश्व मानचित्र' },
  es: { begin: '¡Vamos! →', back: '← Mapa del Mundo' },
};

export function WorldEntryScreen({ world, playerName, playerAge, language, onBegin, onBack }: WorldEntryScreenProps) {
  const t = BUTTON_TEXTS[language as keyof typeof BUTTON_TEXTS] ?? BUTTON_TEXTS.en;

  const name = world.name[language as keyof typeof world.name] ?? world.name.en;
  const narrative = world.narrative[language as keyof typeof world.narrative] ?? world.narrative.en;
  const identityIntro = world.identityIntro[language as keyof typeof world.identityIntro] ?? world.identityIntro.en;

  // §11: Large buttons for youngest children
  const btnClass = playerAge < 6 ? 'min-h-16 text-base' : 'min-h-12 text-sm';

  return (
    <div className={`flex min-h-dvh flex-col ${world.bgPattern}`}>
      {/* World hero */}
      <div className={`${world.color} px-6 pb-8 pt-10 text-center`}>
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          <span className="text-6xl leading-none">{world.emoji}</span>
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-3 text-2xl font-black text-white drop-shadow-lg"
        >
          {name}
        </motion.h1>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col gap-4 px-5 py-6">
        {/* Identity statement — Erikson: Build identity first */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="rounded-3xl bg-white p-4 shadow-md"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
            {language === 'hi' ? 'तुम्हारी पहचान' : language === 'es' ? 'Tu identidad' : 'Your Identity'}
          </p>
          <p className="mt-1 text-base font-semibold leading-relaxed text-slate-800">{identityIntro}</p>
        </motion.div>

        {/* World narrative */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="rounded-3xl border border-slate-100 bg-white/80 p-4 shadow-sm"
        >
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
            {language === 'hi' ? 'इस दुनिया में' : language === 'es' ? 'En este mundo' : 'In this world'}
          </p>
          <p className="mt-1 text-sm font-medium leading-relaxed text-slate-700">{narrative}</p>
        </motion.div>

        {/* Personalised greeting — growth mindset framing */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="text-center text-sm font-semibold text-slate-500"
        >
          {language === 'hi'
            ? `${playerName}, तुम तैयार हो! 💪`
            : language === 'es'
            ? `¡${playerName}, estás listo! 💪`
            : `${playerName}, you're ready for this! 💪`}
        </motion.p>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-2"
        >
          <Button
            onClick={onBegin}
            className={`w-full rounded-3xl ${world.color} font-black text-white shadow-lg ${btnClass}`}
          >
            {t.begin} <ChevronRight className="ml-1 h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            onClick={onBack}
            className="w-full min-h-10 text-xs font-semibold text-slate-400"
          >
            {t.back}
          </Button>
        </motion.div>
      </div>
    </div>
  );
}

