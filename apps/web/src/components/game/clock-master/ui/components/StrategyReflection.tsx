/**
 * STRATEGY REFLECTION — Age-banded metacognition (PEDAGOGY_REFERENCE §9, §12)
 *
 * Ages 3-5:   Emoji-only "How did that feel?" — tap emotion face (§9.3, §16.2)
 *             NO text input. NO "why" questions. Pre-operational = concrete only.
 *
 * Ages 5-7:   Playful micro-metacognition — "Did you know or guess?" + simple emoji MC
 *             Builds EARLY metacognitive seeds without requiring introspection. (§9.1, §12.1)
 *
 * Ages 8-10:  Multiple-choice strategy options (concrete operational) (§9.2)
 *             "How did you figure that out?" — child picks from 4 strategies
 *
 * Ages 11+:   Free-text strategy input (formal operational) (§9.2)
 *             "What was your strategy?" — child writes own reflection
 *
 * Shown intermittently (not every question) to avoid fatigue.
 * The response is informational — celebrates the act of reflecting, NEVER judges.
 *
 * TTS: Auto-play for 3-7, on-demand for 8+ (§13.5)
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import type { ClockMasterUiLanguage } from '../../types/core';

// ─── AGE BAND HELPERS ─────────────────────────────────────────────────────────
type AgeTier = 'preop' | 'early-concrete' | 'concrete' | 'formal';

function getAgeTier(age: number): AgeTier {
  if (age < 5) return 'preop';
  if (age < 8) return 'early-concrete';
  if (age < 11) return 'concrete';
  return 'formal';
}

// ─── TEXT PACKS PER AGE TIER ──────────────────────────────────────────────────

interface TextPack {
  title: string;
  subtitle: string;
  skipLabel: string;
  submitLabel: string;
  placeholder: string;
  celebrate: string;
  strategies: string[];
}

const TEXTS_PREOP: Record<string, TextPack> = {
  en: {
    title: '🌟 How did that feel?',
    subtitle: 'Tap the face that matches!',
    skipLabel: 'Next →',
    submitLabel: '',
    placeholder: '',
    celebrate: 'Great! Knowing how you feel helps you learn! 🧠✨',
    strategies: ['😊 Easy!', '🤔 I had to think!', '😅 That was tricky!'],
  },
  hi: {
    title: '🌟 कैसा लगा?',
    subtitle: 'जो चेहरा मिलता है उसे छुओ!',
    skipLabel: 'आगे →',
    submitLabel: '',
    placeholder: '',
    celebrate: 'बढ़िया! तुम्हें कैसा लगा यह जानना सीखने में मदद करता है! 🧠✨',
    strategies: ['😊 आसान!', '🤔 सोचना पड़ा!', '😅 मुश्किल था!'],
  },
  es: {
    title: '🌟 ¿Cómo te sentiste?',
    subtitle: '¡Toca la cara que coincida!',
    skipLabel: 'Siguiente →',
    submitLabel: '',
    placeholder: '',
    celebrate: '¡Genial! ¡Saber cómo te sientes ayuda a aprender! 🧠✨',
    strategies: ['😊 ¡Fácil!', '🤔 ¡Tuve que pensar!', '😅 ¡Fue difícil!'],
  },
};

const TEXTS_EARLY_CONCRETE: Record<string, TextPack> = {
  en: {
    title: '🧩 Did you know or guess?',
    subtitle: 'It\'s okay either way! Both help your brain grow.',
    skipLabel: 'Next →',
    submitLabel: '',
    placeholder: '',
    celebrate: 'Knowing HOW you got it makes your brain stronger! 💪',
    strategies: [
      '💡 I knew it!',
      '🎯 I guessed — and it worked!',
      '🔍 I figured it out step by step',
      '🤷 Not sure how I got it',
    ],
  },
  hi: {
    title: '🧩 तुम्हें पता था या अंदाज़ा लगाया?',
    subtitle: 'दोनों सही हैं! दोनों से दिमाग बढ़ता है।',
    skipLabel: 'आगे →',
    submitLabel: '',
    placeholder: '',
    celebrate: 'कैसे हल किया यह जानना दिमाग को और मज़बूत बनाता है! 💪',
    strategies: [
      '💡 मुझे पता था!',
      '🎯 मैंने अंदाज़ा लगाया — और काम कर गया!',
      '🔍 मैंने कदम-कदम सोचा',
      '🤷 पता नहीं कैसे हुआ',
    ],
  },
  es: {
    title: '🧩 ¿Lo sabías o adivinaste?',
    subtitle: '¡Ambos están bien! Los dos ayudan a tu cerebro.',
    skipLabel: 'Siguiente →',
    submitLabel: '',
    placeholder: '',
    celebrate: '¡Saber CÓMO lo hiciste hace tu cerebro más fuerte! 💪',
    strategies: [
      '💡 ¡Lo sabía!',
      '🎯 ¡Adiviné y funcionó!',
      '🔍 Lo resolví paso a paso',
      '🤷 No sé cómo lo hice',
    ],
  },
};

const TEXTS_CONCRETE: Record<string, TextPack> = {
  en: {
    title: '🧩 How did you figure that out?',
    skipLabel: 'Next →',
    submitLabel: 'Done! ✓',
    subtitle: '',
    placeholder: 'What was your strategy?',
    celebrate: 'Great thinking! Knowing HOW you solved it makes your brain stronger! 💪',
    strategies: [
      '🔢 I counted the numbers',
      '🧠 I remembered from last time',
      '🔄 I tried different positions',
      '⚡ I just knew!',
    ],
  },
  hi: {
    title: '🧩 तुमने यह कैसे सोचा?',
    skipLabel: 'आगे →',
    submitLabel: 'हो गया! ✓',
    subtitle: '',
    placeholder: 'तुम्हारी रणनीति क्या थी?',
    celebrate: 'बढ़िया सोच! कैसे हल किया यह जानना दिमाग को और मज़बूत बनाता है! 💪',
    strategies: [
      '🔢 मैंने नंबर गिने',
      '🧠 मुझे पिछली बार से याद था',
      '🔄 मैंने अलग-अलग जगह आज़माई',
      '⚡ मुझे बस पता था!',
    ],
  },
  es: {
    title: '🧩 ¿Cómo lo resolviste?',
    skipLabel: 'Siguiente →',
    submitLabel: '¡Listo! ✓',
    subtitle: '',
    placeholder: '¿Cuál fue tu estrategia?',
    celebrate: '¡Gran pensamiento! Saber CÓMO lo resolviste hace tu cerebro más fuerte! 💪',
    strategies: [
      '🔢 Conté los números',
      '🧠 Lo recordé de la última vez',
      '🔄 Probé diferentes posiciones',
      '⚡ ¡Simplemente lo sabía!',
    ],
  },
};

const TEXTS_FORMAL: Record<string, TextPack> = {
  en: {
    title: '🧩 What was your strategy?',
    skipLabel: 'Next →',
    submitLabel: 'Done! ✓',
    subtitle: 'Reflecting on your strategy strengthens your thinking.',
    placeholder: 'Describe your approach…',
    celebrate: 'Excellent metacognition! Understanding HOW you think is a superpower. 🧠🔬',
    strategies: [],
  },
  hi: {
    title: '🧩 तुम्हारी रणनीति क्या थी?',
    skipLabel: 'आगे →',
    submitLabel: 'हो गया! ✓',
    subtitle: 'अपनी रणनीति पर सोचना सोच को मज़बूत करता है।',
    placeholder: 'अपना तरीका बताओ…',
    celebrate: 'शानदार मेटाकॉग्निशन! तुम कैसे सोचते हो यह समझना एक महाशक्ति है। 🧠🔬',
    strategies: [],
  },
  es: {
    title: '🧩 ¿Cuál fue tu estrategia?',
    skipLabel: 'Siguiente →',
    submitLabel: '¡Listo! ✓',
    subtitle: 'Reflexionar sobre tu estrategia fortalece tu pensamiento.',
    placeholder: 'Describe tu enfoque…',
    celebrate: '¡Excelente metacognición! Entender CÓMO piensas es un superpoder. 🧠🔬',
    strategies: [],
  },
};

function getTexts(tier: AgeTier, language: ClockMasterUiLanguage): TextPack {
  const map: Record<AgeTier, Record<string, TextPack>> = {
    'preop': TEXTS_PREOP,
    'early-concrete': TEXTS_EARLY_CONCRETE,
    'concrete': TEXTS_CONCRETE,
    'formal': TEXTS_FORMAL,
  };
  return map[tier][language] ?? map[tier].en;
}

// ─── PROPS ────────────────────────────────────────────────────────────────────

interface StrategyReflectionProps {
  language: ClockMasterUiLanguage;
  playerAge: number;
  /** Called when child completes the reflection (MC selection or text submit) */
  onComplete: (strategy: string) => void;
  /** Called when child skips reflection */
  onSkip: () => void;
}

// ─── TIER→STYLE MAPS (extracted to reduce component complexity) ──────────────

const BUTTON_MIN_HEIGHT: Record<AgeTier, string> = {
  'preop': 'min-h-16',
  'early-concrete': 'min-h-14',
  'concrete': 'min-h-12',
  'formal': 'min-h-12',
};

const TEXT_SIZE: Record<AgeTier, string> = {
  'preop': 'text-lg',
  'early-concrete': 'text-base',
  'concrete': 'text-sm',
  'formal': 'text-sm',
};

const AUTO_COMPLETE_DELAY_MS: Record<AgeTier, number> = {
  'preop': 400,
  'early-concrete': 500,
  'concrete': 600,
  'formal': 600,
};

interface ColorPalette {
  border: string; bg: string; accent: string; sub: string;
  btn: string; selBg: string; selBorder: string;
}

const PALETTE_YOUNG: ColorPalette = {
  border: 'border-violet-200', bg: 'bg-violet-50/95', accent: 'text-violet-900',
  sub: 'text-violet-700', btn: 'border-violet-200', selBg: 'bg-violet-100', selBorder: 'border-violet-500',
};
const PALETTE_DEFAULT: ColorPalette = {
  border: 'border-emerald-200', bg: 'bg-emerald-50/95', accent: 'text-emerald-900',
  sub: 'text-emerald-700', btn: 'border-emerald-200', selBg: 'bg-emerald-100', selBorder: 'border-emerald-500',
};

function getPalette(tier: AgeTier): ColorPalette {
  return tier === 'preop' ? PALETTE_YOUNG : PALETTE_DEFAULT;
}

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

/** Ages 11+: free-text strategy reflection (§9.2 formal operational) */
function FreeTextReflection({ t, textValue, setTextValue, onComplete, onSkip }: {
  t: TextPack; textValue: string;
  setTextValue: (v: string) => void;
  onComplete: (s: string) => void; onSkip: () => void;
}) {
  return (
    <div className="space-y-2">
      <textarea
        value={textValue}
        onChange={(e) => setTextValue(e.target.value)}
        placeholder={t.placeholder}
        className="w-full rounded-2xl border border-emerald-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-200"
        rows={2}
        maxLength={200}
      />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="min-h-11 rounded-2xl border-emerald-300 text-sm font-bold text-emerald-800" onClick={onSkip}>
          {t.skipLabel}
        </Button>
        <Button className="min-h-11 rounded-2xl bg-emerald-500 text-sm font-bold text-white hover:bg-emerald-600" onClick={() => onComplete(textValue || 'skipped')} disabled={!textValue.trim()}>
          {t.submitLabel}
        </Button>
      </div>
    </div>
  );
}

/** Ages 3-10: MC strategies — age-banded text + button size */
function MCReflection({ t, tier, palette, selected, onSelect, onSkip }: {
  t: TextPack; tier: AgeTier; palette: ColorPalette;
  selected: string | null; onSelect: (s: string) => void; onSkip: () => void;
}) {
  const btnH = BUTTON_MIN_HEIGHT[tier];
  const sz = TEXT_SIZE[tier];
  return (
    <div className="space-y-2">
      {t.strategies.map((strategy) => (
        <Button
          key={strategy}
          variant="outline"
          className={`w-full ${btnH} rounded-2xl border ${sz} text-left font-bold transition-all ${
            selected === strategy
              ? `${palette.selBorder} ${palette.selBg} ${palette.accent}`
              : `${palette.btn} bg-white text-slate-800`
          }`}
          onClick={() => onSelect(strategy)}
        >
          {strategy}
        </Button>
      ))}
      <Button variant="ghost" className={`w-full min-h-9 text-xs font-semibold ${palette.sub}`} onClick={onSkip}>
        {t.skipLabel}
      </Button>
    </div>
  );
}

// ─── COMPONENT ────────────────────────────────────────────────────────────────

export function StrategyReflection({ language, playerAge, onComplete, onSkip }: StrategyReflectionProps) {
  const tier = getAgeTier(playerAge);
  const t = getTexts(tier, language);
  const palette = getPalette(tier);
  const [selected, setSelected] = useState<string | null>(null);
  const [textValue, setTextValue] = useState('');

  const handleMCSelect = (strategy: string) => {
    setSelected(strategy);
    window.setTimeout(() => onComplete(strategy), AUTO_COMPLETE_DELAY_MS[tier]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -8, scale: 0.97 }}
      transition={{ duration: 0.25 }}
      className={`rounded-[24px] border-2 ${palette.border} ${palette.bg} p-4 shadow-lg backdrop-blur`}
    >
      <p className={`mb-1 text-base font-black ${palette.accent}`}>{t.title}</p>
      {t.subtitle && <p className={`mb-1 text-xs font-semibold ${palette.sub}`}>{t.subtitle}</p>}
      <p className={`mb-3 text-xs font-semibold ${palette.sub}`}>{t.celebrate}</p>

      {tier === 'formal'
        ? <FreeTextReflection t={t} textValue={textValue} setTextValue={setTextValue} onComplete={onComplete} onSkip={onSkip} />
        : <MCReflection t={t} tier={tier} palette={palette} selected={selected} onSelect={handleMCSelect} onSkip={onSkip} />
      }
    </motion.div>
  );
}

