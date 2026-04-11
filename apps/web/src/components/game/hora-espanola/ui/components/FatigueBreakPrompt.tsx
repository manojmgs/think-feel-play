import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { HoraUiLanguage } from '../../types/core';

interface FatigueBreakPromptProps {
  language: HoraUiLanguage;
  message: { en: string; hi: string };
  onTakeBreak: () => void;
  onKeepGoing: () => void;
}

const TITLES = { en: '🌟 Brain Break Time!', hi: '🌟 दिमाग की छुट्टी!' };
const YES = { en: "Yes, I'll take a break", hi: 'हाँ, ब्रेक लूँगा/लूँगी' };
const NO = { en: 'Keep going!', hi: 'चलते रहो!' };

export function FatigueBreakPrompt({ language, message, onTakeBreak, onKeepGoing }: FatigueBreakPromptProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="rounded-[24px] border border-emerald-200 bg-emerald-50 p-5 shadow-xl"
    >
      <p className="mb-1 text-base font-black text-emerald-900">{TITLES[language]}</p>
      <p className="mb-4 text-sm font-medium leading-6 text-emerald-800">{message[language]}</p>
      <div className="grid grid-cols-2 gap-2">
        <Button
          className="min-h-11 rounded-2xl bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-600"
          onClick={onTakeBreak}
        >
          {YES[language]}
        </Button>
        <Button
          variant="outline"
          className="min-h-11 rounded-2xl border-emerald-300 text-sm font-bold text-emerald-900"
          onClick={onKeepGoing}
        >
          {NO[language]}
        </Button>
      </div>
    </motion.div>
  );
}

