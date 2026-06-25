/**
 * Logic Detectives — Session Complete Screen
 *
 * Identity-affirming copy ("You ARE a detective"), NEVER "You EARNED".
 * NO scores / points / badges / XP (MODULE_BIBLE Commandment #3).
 * Shows age-banded encouragement + skill practiced.
 *
 * Mobile-first layout.
 */
import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { tUI } from '../../i18n/i18n';
import { resolveSupportedLanguage } from '@/i18n/languageRegistry';
import type { LogicAgeBand, QualityRank } from '../../types/core';
import type { AnsweredQuestion } from '../state/sessionState';

interface SessionCompleteScreenProps {
  playerName: string;
  ageBand: LogicAgeBand;
  lang: string;
  answered: AnsweredQuestion[];
  onPlayAgain: () => void;
  onQuit: () => void;
}

const INVESTIGATION_LABELS = {
  en: 'investigations complete',
  hi: 'जांच पूरी हुईं',
  es: 'investigaciones completadas',
  fr: 'enquêtes terminées',
  ar: 'تحقيقات مكتملة',
  de: 'Untersuchungen abgeschlossen',
} as const;

const PLAY_AGAIN_LABELS = {
  en: '🔄 Play Again',
  hi: '🔄 फिर खेलो',
  es: '🔄 Jugar de nuevo',
  fr: '🔄 Rejouer',
  ar: '🔄 العب مرة أخرى',
  de: '🔄 Nochmal spielen',
} as const;

const THUMBS_UP_LABELS = {
  en: 'Excellent thinking!',
  hi: 'शानदार सोच!',
  es: '¡Excelente pensamiento!',
  fr: 'Excellent raisonnement !',
  ar: 'تفكير ممتاز!',
  de: 'Ausgezeichnetes Denken!',
} as const;

function getIdentityMessage(ageBand: LogicAgeBand, lang: string): string {
  const msgs: Record<LogicAgeBand, Record<string, string>> = {
    '3-5':   { en: 'You ARE a great thinker!', hi: 'तुम एक शानदार सोचने वाले हो!', es: '¡Eres un gran pensador!', fr: 'Tu es un grand penseur !', ar: 'أنت مفكر رائع!', de: 'Du bist ein großartiger Denker!' },
    '6-7':   { en: 'You ARE a clever detective!', hi: 'तुम एक चतुर जासूस हो!', es: '¡Eres un detective inteligente!', fr: 'Tu es un détective malin !', ar: 'أنت محقق ذكي!', de: 'Du bist ein schlauer Ermittler!' },
    '8-10':  { en: 'You ARE a logical thinker!', hi: 'तुम एक तार्किक विचारक हो!', es: '¡Eres un pensador lógico!', fr: 'Tu es un penseur logique !', ar: 'أنت مفكر منطقي!', de: 'Du bist ein logischer Denker!' },
    '11-13': { en: 'You ARE reasoning at a high level!', hi: 'तुम उच्च स्तर पर तर्क कर रहे हो!', es: '¡Estás razonando a un nivel alto!', fr: 'Tu raisonnes à un haut niveau !', ar: 'أنت تفكر بمستوى عالٍ!', de: 'Du argumentierst auf hohem Niveau!' },
    '14-18': { en: 'You ARE thinking with precision!', hi: 'तुम सटीक तरीके से सोच रहे हो!', es: '¡Estás pensando con precisión!', fr: 'Tu penses avec précision !', ar: 'أنت تفكر بدقة!', de: 'Du denkst mit Präzision!' },
  };
  const l = resolveSupportedLanguage(lang);
  return msgs[ageBand][l] ?? msgs[ageBand].en;
}

function getBestQualityRank(answered: AnsweredQuestion[]): QualityRank {
  if (!answered.length) return 2;
  const ranks = answered.map(a => a.qualityRank);
  return Math.round(ranks.reduce((a, b) => a + b, 0) / ranks.length) as QualityRank;
}

const BAND_EMOJI: Record<LogicAgeBand, string> = {
  '3-5':   '🌟🐣',
  '6-7':   '🌟🐥',
  '8-10':  '🎯🦉',
  '11-13': '🧩🦅',
  '14-18': '🔭💡',
};

export function SessionCompleteScreen({
  playerName: _playerName,
  ageBand,
  lang,
  answered,
  onPlayAgain,
  onQuit,
}: SessionCompleteScreenProps) {
  const identityMsg = getIdentityMessage(ageBand, lang);
  const avgQR = getBestQualityRank(answered);
  const emoji = BAND_EMOJI[ageBand];

  const uiLang = resolveSupportedLanguage(lang);

  // Age-banded encouragement
  const encouragement: Record<LogicAgeBand, Record<string, string>> = {
    '3-5':   { en: 'You explored and figured things out!', hi: 'तुमने खोज की और चीजें समझीं!', es: '¡Exploraste y resolviste las cosas!', fr: 'Tu as exploré et trouvé des solutions !', ar: 'استكشفت وفهمت الأمور!', de: 'Du hast Dinge erforscht und herausgefunden!' },
    '6-7':   { en: 'You noticed patterns and made smart choices!', hi: 'तुमने पैटर्न देखे और स्मार्ट चुनाव किए!', es: '¡Notaste patrones e hiciste elecciones inteligentes!', fr: 'Tu as remarqué des schémas et fait de bons choix !', ar: 'لاحظت الأنماط واتخذت خيارات ذكية!', de: 'Du hast Muster erkannt und kluge Entscheidungen getroffen!' },
    '8-10':  { en: 'You applied logic to real situations!', hi: 'तुमने असली स्थितियों में तर्क लगाया!', es: '¡Aplicaste la lógica a situaciones reales!', fr: 'Tu as appliqué la logique à des situations réelles !', ar: 'طبقت المنطق على مواقف حقيقية!', de: 'Du hast Logik auf echte Situationen angewendet!' },
    '11-13': { en: 'You analysed and weighed the evidence!', hi: 'तुमने साक्ष्यों का विश्लेषण और मूल्यांकन किया!', es: '¡Analizaste y sopesaste la evidencia!', fr: 'Tu as analysé et pesé les preuves !', ar: 'حللت الأدلة ووازنتها!', de: 'Du hast die Beweise analysiert und abgewogen!' },
    '14-18': { en: 'You reasoned systematically and caught hidden flaws!', hi: 'तुमने व्यवस्थित रूप से तर्क किया और छिपी खामियाँ पकड़ीं!', es: '¡Razonaste sistemáticamente y detectaste errores ocultos!', fr: 'Tu as raisonné systématiquement et trouvé les failles cachées !', ar: 'استنتجت بشكل منهجي واكتشفت العيوب الخفية!', de: 'Du hast systematisch argumentiert und verborgene Schwächen entdeckt!' },
  };
  const encourage = encouragement[ageBand][uiLang] ?? encouragement[ageBand].en;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-indigo-50 to-purple-50 px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="w-full max-w-sm"
      >
        <Card className="overflow-hidden rounded-[32px] border-0 shadow-2xl">
          <CardContent className="flex flex-col items-center gap-5 p-6 text-center">
            {/* Hero emoji */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="text-6xl"
            >
              {emoji}
            </motion.div>

            {/* Session complete label */}
            <p className="text-xs font-black uppercase tracking-widest text-indigo-400">
              {tUI('sessionComplete', uiLang)}
            </p>

            {/* Identity message — YOU ARE, never YOU EARNED */}
            <h2 className="text-2xl font-black text-slate-900">{identityMsg}</h2>

            <p className="text-sm font-semibold text-slate-600 leading-6">{encourage}</p>

            {/* Questions completed — no score, just count */}
            <div className="flex items-center gap-2 rounded-2xl bg-indigo-50 px-5 py-3">
              <span className="text-lg">🔍</span>
              <span className="text-sm font-bold text-indigo-800">
                {answered.length}{' '}
                {INVESTIGATION_LABELS[uiLang]}
              </span>
            </div>

            {/* Average quality — shown as qualitative label only */}
            {avgQR <= 1 && (
              <div className="rounded-2xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">
                🌟 {THUMBS_UP_LABELS[uiLang]}
              </div>
            )}

            {/* Play again + Quit */}
            <div className="flex w-full flex-col gap-3">
              <Button
                className="min-h-12 w-full rounded-2xl text-base font-bold shadow-lg"
                onClick={onPlayAgain}
              >
                {PLAY_AGAIN_LABELS[uiLang]}
              </Button>
              <button
                onClick={onQuit}
                className="min-h-11 w-full rounded-xl py-2 text-sm font-semibold text-slate-500"
              >
                {tUI('quitButton', lang)}
              </button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

