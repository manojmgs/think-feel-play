import { motion } from 'framer-motion';
import { ArrowRight, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { ConceptCard, HoraUiLanguage, LearningCyclePhase } from '../../types/core';
import { PHASE_LABELS } from '../../engine/learningCycle';

interface ConceptIntroScreenProps {
  card: ConceptCard;
  uiLanguage: HoraUiLanguage;
  /** Current phase breadcrumb context */
  currentPhase: LearningCyclePhase;
  /** Total concepts in the level */
  totalConcepts: number;
  /** 1-based index of this concept */
  conceptIndex: number;
  onReady: () => void;
}

const PHASE_ORDER: LearningCyclePhase[] = ['concept', 'evaluate', 'reflect', 'reinforce', 'progress'];

export function ConceptIntroScreen({
  card,
  uiLanguage,
  currentPhase,
  totalConcepts,
  conceptIndex,
  onReady,
}: ConceptIntroScreenProps) {
  const t = (field: { en: string; hi?: string }) =>
    uiLanguage === 'hi' ? (field.hi ?? field.en) : field.en;

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.18),_transparent_55%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_100%)] px-4 py-6 flex flex-col gap-5">

      {/* ── Progress breadcrumb ─────────────────────────────────────────────── */}
      <div className="flex justify-center gap-2">
        {PHASE_ORDER.map((phase) => {
          const idx = PHASE_ORDER.indexOf(phase);
          const current = PHASE_ORDER.indexOf(currentPhase);
          const done = idx < current;
          const active = phase === currentPhase;
          return (
            <div key={phase} className="flex flex-col items-center gap-0.5">
              <div
                className={[
                  'w-2.5 h-2.5 rounded-full transition-colors',
                  done ? 'bg-indigo-500' : active ? 'bg-amber-400 ring-2 ring-amber-200' : 'bg-slate-200',
                ].join(' ')}
              />
              <span className={['text-[9px] font-medium', active ? 'text-indigo-600' : 'text-slate-400'].join(' ')}>
                {PHASE_LABELS[phase][uiLanguage]}
              </span>
            </div>
          );
        })}
      </div>

      {/* ── Concept counter ─────────────────────────────────────────────────── */}
      <p className="text-center text-xs text-slate-400 font-medium">
        {uiLanguage === 'hi'
          ? `अवधारणा ${conceptIndex} / ${totalConcepts}`
          : `Concept ${conceptIndex} of ${totalConcepts}`}
      </p>

      {/* ── Title ───────────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="text-center"
      >
        <h2 className="text-2xl font-bold text-indigo-700 leading-tight">
          {t(card.title)}
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 leading-snug max-w-xs mx-auto">
          {t(card.summary)}
        </p>
      </motion.div>

      {/* ── Analogy card ────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, duration: 0.35 }}
      >
        <Card className="bg-indigo-50 border-indigo-100 shadow-sm">
          <CardContent className="py-3 px-4">
            <p className="text-sm text-indigo-800 leading-relaxed text-center">
              {t(card.analogy)}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── Discovery points ────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.35 }}
        className="flex flex-col gap-2"
      >
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide px-1">
          {uiLanguage === 'hi' ? 'खोज करो 🔍' : 'Discover 🔍'}
        </p>
        {card.discoverPoints.map((pt, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.22 + i * 0.08 }}
            className="flex items-start gap-2 bg-white rounded-xl px-3 py-2 shadow-sm border border-slate-100"
          >
            <Star className="w-3.5 h-3.5 text-amber-400 mt-0.5 flex-shrink-0" />
            <span className="text-sm text-slate-700">{t(pt)}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* ── Interactive demo hint ────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45 }}
        className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3"
      >
        <p className="text-xs font-semibold text-amber-700 mb-1">
          {uiLanguage === 'hi' ? '🎮 करके देखो' : '🎮 Try it'}
        </p>
        <p className="text-sm text-amber-800">{t(card.demoHint)}</p>
      </motion.div>

      {/* ── Ready button ────────────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="mt-auto"
      >
        <Button
          className="w-full h-14 text-base font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-md"
          onClick={onReady}
        >
          {uiLanguage === 'hi' ? 'मैं तैयार हूँ! ✨' : "I'm Ready! ✨"}
          <ArrowRight className="ml-2 w-5 h-5" />
        </Button>
      </motion.div>
    </div>
  );
}

