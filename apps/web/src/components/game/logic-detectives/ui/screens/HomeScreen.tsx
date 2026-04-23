/**
 * Logic Detectives — Home Screen
 *
 * Age-banded welcome + start button.
 * No scores / XP / badges (MODULE_BIBLE Commandment #3).
 * Mobile-first layout.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { tUI } from '../../i18n/i18n';
import type { LogicAgeBand } from '../../types/core';

interface HomeScreenProps {
  playerName: string;
  playerAge: number;
  ageBand: LogicAgeBand;
  lang: string;
  onStart: () => void;
  onQuit: () => void;
}

const AGE_BAND_EMOJI: Record<LogicAgeBand, string> = {
  '3-5':   '🐣',
  '5-7':   '🐥',
  '8-10':  '🦉',
  '11-13': '🦅',
  '14-17': '🔭',
};

const AGE_BAND_COLOR: Record<LogicAgeBand, string> = {
  '3-5':   'from-yellow-400 via-orange-400 to-pink-400',
  '5-7':   'from-green-400 via-teal-400 to-cyan-400',
  '8-10':  'from-blue-500 via-indigo-500 to-violet-500',
  '11-13': 'from-purple-500 via-fuchsia-500 to-pink-500',
  '14-17': 'from-slate-700 via-slate-600 to-indigo-700',
};

/** Age-band player label keys */
const AGE_LABEL: Record<string, { key: 'ageLabelAge' }> = {};
void AGE_LABEL; // unused – age label is via tUI

export function HomeScreen({ playerName, playerAge, ageBand, lang, onStart, onQuit }: HomeScreenProps) {
  const emoji = AGE_BAND_EMOJI[ageBand];
  const gradient = AGE_BAND_COLOR[ageBand];
  const ageLabelText = tUI('ageLabelAge', lang).replace('{age}', String(playerAge));

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-indigo-50 via-slate-50 to-indigo-100 px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex w-full max-w-sm flex-col gap-5"
      >
        {/* Hero card */}
        <Card className={`overflow-hidden rounded-[32px] border-0 bg-gradient-to-br ${gradient} text-white shadow-2xl`}>
          <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
            <div className="text-6xl">{emoji}🔍</div>
            <h1 className="text-3xl font-black tracking-tight">
              {tUI('gameTitle', lang)}
            </h1>
            <p className="text-sm font-semibold opacity-90">
              {tUI('gameSubtitle', lang)}
            </p>
            <div className="mt-1 rounded-full bg-white/20 px-4 py-1.5 text-sm font-bold backdrop-blur">
              {playerName} · {ageLabelText}
            </div>
          </CardContent>
        </Card>

        {/* Start button — large tap target */}
        <Button
          className="min-h-14 w-full rounded-2xl text-lg font-black shadow-lg"
          onClick={onStart}
          aria-label={tUI('startButton', lang)}
        >
          {tUI('startButton', lang)}
        </Button>

        {/* Back link */}
        <button
          onClick={onQuit}
          className="min-h-11 w-full rounded-xl py-2 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors"
        >
          {tUI('quitButton', lang)}
        </button>
      </motion.div>
    </div>
  );
}

