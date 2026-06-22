import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { HoraUiLanguage } from '../../types/core';

interface ConfidenceCheckProps {
  language: HoraUiLanguage;
  onConfirm: () => void;
  onRecheck: () => void;
}

const TEXTS = {
  en: {
    title: '🤔 Want to check once more?',
    body: 'Your answer is in—do you want a quick look before confirming?',
    recheck: 'Let me recheck',
    confirm: 'I\'m sure, submit!',
  },
  hi: {
    title: '🤔 एक बार और देखना चाहते हो?',
    body: 'तुम्हारा जवाब तैयार है—क्या confirm करने से पहले एक बार देखना चाहोगे?',
    recheck: 'फिर से देखूँ',
    confirm: 'मुझे यकीन है, सबमिट करो!',
  },
};

export function ConfidenceCheck({ language, onConfirm, onRecheck }: ConfidenceCheckProps) {
  const t = TEXTS[language];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="rounded-[24px] border border-amber-200 bg-amber-50 p-4 shadow-lg"
    >
      <p className="mb-1 text-base font-black text-amber-900">{t.title}</p>
      <p className="mb-4 text-sm font-medium text-amber-800">{t.body}</p>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          className="min-h-11 rounded-2xl border-amber-300 text-sm font-bold text-amber-900"
          onClick={onRecheck}
        >
          {t.recheck}
        </Button>
        <Button
          className="min-h-11 rounded-2xl bg-amber-500 text-sm font-bold text-white hover:bg-amber-600"
          onClick={onConfirm}
        >
          {t.confirm}
        </Button>
      </div>
    </motion.div>
  );
}

