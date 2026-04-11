import { motion } from 'framer-motion';
import { ArrowRight, Star, Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ConceptCard, HoraUiLanguage } from '../../types/core';

interface ProgressUnlockedScreenProps {
  card: ConceptCard;
  uiLanguage: HoraUiLanguage;
  /** true if this was the LAST concept in the level */
  isLevelComplete: boolean;
  /** Concept index (1-based) that was just unlocked */
  conceptIndex: number;
  totalConcepts: number;
  onNext: () => void;
}

const BADGE_COLORS = [
  'from-indigo-400 to-violet-500',
  'from-amber-400 to-orange-500',
  'from-emerald-400 to-teal-500',
  'from-pink-400 to-rose-500',
  'from-sky-400 to-blue-500',
];

export function ProgressUnlockedScreen({
  card,
  uiLanguage,
  isLevelComplete,
  conceptIndex,
  totalConcepts,
  onNext,
}: ProgressUnlockedScreenProps) {
  const t = (field: { en: string; hi?: string }) =>
    uiLanguage === 'hi' ? (field.hi ?? field.en) : field.en;

  const gradient = BADGE_COLORS[(conceptIndex - 1) % BADGE_COLORS.length];

  return (
    <div className="min-h-full flex flex-col items-center justify-center gap-8 px-6 py-8
      bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.25),_transparent_60%),linear-gradient(180deg,#f8fafc,#eef2ff)]">

      {/* ── Orbiting stars ───────────────────────────────────────────────────── */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.div
            key={i}
            className="absolute"
            animate={{ rotate: 360 }}
            transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: 'linear', delay: i * 0.3 }}
            style={{ width: 96 + i * 8, height: 96 + i * 8, top: '50%', left: '50%', marginTop: -(48 + i * 4), marginLeft: -(48 + i * 4), borderRadius: '50%' }}
          >
            <motion.div
              className="absolute -top-2 left-1/2 -translate-x-1/2"
              initial={{ scale: 0 }}
              animate={{ scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            >
              <Star
                className={`w-3 h-3 ${['text-amber-400', 'text-indigo-400', 'text-pink-400', 'text-emerald-400', 'text-orange-400', 'text-sky-400'][i]} fill-current`}
              />
            </motion.div>
          </motion.div>
        ))}

        {/* Central badge */}
        <motion.div
          className={`relative z-10 w-28 h-28 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center shadow-2xl`}
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
        >
          {/* Shine sweep */}
          <motion.div
            className="absolute inset-0 rounded-full overflow-hidden"
            initial={false}
          >
            <motion.div
              className="absolute inset-0 bg-white/30"
              initial={{ x: '-100%', skewX: '-25deg' }}
              animate={{ x: '200%' }}
              transition={{ duration: 0.8, delay: 0.4, ease: 'easeInOut' }}
            />
          </motion.div>

          {isLevelComplete
            ? <Trophy className="w-12 h-12 text-white drop-shadow-lg" />
            : <Star className="w-12 h-12 text-white fill-white drop-shadow-lg" />}
        </motion.div>
      </div>

      {/* ── Headline ─────────────────────────────────────────────────────────── */}
      <motion.div
        className="text-center space-y-2"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <p className="text-xs font-bold uppercase tracking-widest text-indigo-400">
          {isLevelComplete
            ? (uiLanguage === 'hi' ? '🏆 लेवल पूरा!' : '🏆 Level Complete!')
            : (uiLanguage === 'hi' ? '🌟 अनलॉक हो गया!' : '🌟 Unlocked!')}
        </p>

        <h2 className="text-2xl font-black text-slate-800 leading-tight">
          {t(card.title)}
        </h2>

        <p className="text-sm text-slate-500 max-w-xs mx-auto leading-snug">
          {t(card.summary)}
        </p>
      </motion.div>

      {/* ── Concept progress dots ────────────────────────────────────────────── */}
      <motion.div
        className="flex gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {Array.from({ length: totalConcepts }).map((_, i) => (
          <motion.div
            key={i}
            className={[
              'rounded-full transition-all',
              i < conceptIndex ? 'w-5 h-3 bg-indigo-500' : i === conceptIndex ? 'w-3 h-3 bg-slate-200' : 'w-3 h-3 bg-slate-200',
            ].join(' ')}
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.55 + i * 0.07, type: 'spring', stiffness: 300 }}
          />
        ))}
      </motion.div>

      {/* ── Key takeaway ─────────────────────────────────────────────────────── */}
      <motion.div
        className="w-full max-w-xs bg-white rounded-2xl px-5 py-4 shadow-lg border border-slate-100"
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 220 }}
      >
        <p className="text-xs font-semibold text-slate-400 mb-2">
          {uiLanguage === 'hi' ? '💡 आज सीखा:' : '💡 You discovered:'}
        </p>
        {card.discoverPoints.slice(0, 2).map((pt, i) => (
          <div key={i} className="flex items-start gap-2 mb-1.5">
            <Star className="w-3 h-3 text-amber-400 fill-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-600">{t(pt)}</p>
          </div>
        ))}
      </motion.div>

      {/* ── CTA Button ───────────────────────────────────────────────────────── */}
      <motion.div
        className="w-full max-w-xs"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.75 }}
      >
        <Button
          className={`w-full h-14 text-base font-bold rounded-2xl text-white shadow-xl bg-gradient-to-r ${gradient}`}
          onClick={onNext}
        >
          {isLevelComplete
            ? (uiLanguage === 'hi' ? '🏠 होम पर जाओ' : '🏠 Go Home')
            : (uiLanguage === 'hi' ? 'अगली अवधारणा →' : 'Next Concept →')}
          {!isLevelComplete && <ArrowRight className="ml-2 w-5 h-5" />}
        </Button>
      </motion.div>
    </div>
  );
}

