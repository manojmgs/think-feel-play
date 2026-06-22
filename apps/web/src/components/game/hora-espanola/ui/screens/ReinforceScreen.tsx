import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { ErrorSubType, HoraQuestion, HoraUiLanguage } from '../../types/core';
import { getReflectionPrompts } from '../../engine/reflectionGate';

interface ReinforceScreenProps {
  /** Active reinforcement question */
  question: HoraQuestion;
  uiLanguage: HoraUiLanguage;
  /** Error subtype from the evaluation that triggered this reinforce run */
  errorSubType?: ErrorSubType;
  /** How many correct answers so far in this reinforce run */
  reinforceCorrect: number;
  /** Total needed to complete reinforcement */
  reinforceTarget: number;
  /** Called when child taps an MCQ option */
  onAnswer: (optionId: string) => void;
  /** Last answer result (null until first answer) */
  lastCorrect: boolean | null;
  /** Child moves to next question */
  onNext: () => void;
}

export function ReinforceScreen({
  question,
  uiLanguage,
  errorSubType,
  reinforceCorrect,
  reinforceTarget,
  onAnswer,
  lastCorrect,
  onNext,
}: ReinforceScreenProps) {
  const t = (field: { en: string; hi?: string }) =>
    uiLanguage === 'hi' ? (field.hi ?? field.en) : field.en;

  const prompts = getReflectionPrompts(errorSubType);

  const prompt = question.localizedPrompt;

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top,_rgba(245,158,11,0.15),_transparent_50%),linear-gradient(180deg,#fffbeb_0%,#fef9c3_100%)] px-4 py-5 flex flex-col gap-4">

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-amber-600 uppercase tracking-wide">
            {uiLanguage === 'hi' ? '🔄 अभ्यास' : '🔄 Reinforce'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {uiLanguage === 'hi'
              ? `${reinforceCorrect} / ${reinforceTarget} सही`
              : `${reinforceCorrect} / ${reinforceTarget} correct`}
          </p>
        </div>
        {/* Progress dots */}
        <div className="flex gap-1.5">
          {Array.from({ length: reinforceTarget }).map((_, i) => (
            <div
              key={i}
              className={[
                'w-3 h-3 rounded-full transition-colors',
                i < reinforceCorrect ? 'bg-emerald-500' : 'bg-slate-200',
              ].join(' ')}
            />
          ))}
        </div>
      </div>

      {/* ── Remediation banner ──────────────────────────────────────────────── */}
      <Card className="bg-amber-50 border-amber-200 shadow-sm">
        <CardContent className="py-2.5 px-4">
          <p className="text-[11px] font-semibold text-amber-700 mb-0.5">
            {uiLanguage === 'hi' ? '💡 याद रखो:' : '💡 Remember:'}
          </p>
          <p className="text-sm text-amber-800">{t(prompts.fix)}</p>
        </CardContent>
      </Card>

      {/* ── Question prompt ─────────────────────────────────────────────────── */}
      <motion.div
        key={question.id}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card className="shadow-md border-slate-100">
          <CardContent className="py-4 px-5">
            <p className="text-base font-semibold text-slate-800 text-center leading-snug">
              {t(prompt)}
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* ── MCQ Options ─────────────────────────────────────────────────────── */}
      {question.options && (
        <div className="flex flex-col gap-2.5 mt-1">
          {question.options.map((opt) => {
            const isSelected = lastCorrect !== null; // answered already
            const isCorrect = opt.isCorrect;
            let bg = 'bg-white border-slate-200 hover:border-indigo-300';
            if (isSelected) {
              if (isCorrect) bg = 'bg-emerald-50 border-emerald-400';
              else bg = 'bg-red-50 border-red-300';
            }

            return (
              <motion.button
                key={opt.id}
                disabled={lastCorrect !== null}
                whileTap={lastCorrect === null ? { scale: 0.97 } : {}}
                onClick={() => onAnswer(opt.id)}
                className={[
                  'w-full text-left px-4 py-3 rounded-xl border-2 transition-colors font-medium text-sm',
                  bg,
                ].join(' ')}
              >
                {t(opt.label)}
                {isSelected && isCorrect && (
                  <CheckCircle2 className="inline ml-2 w-4 h-4 text-emerald-500" />
                )}
              </motion.button>
            );
          })}
        </div>
      )}

      {/* ── Feedback + Next ─────────────────────────────────────────────────── */}
      {lastCorrect !== null && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-3 mt-2"
        >
          <div
            className={[
              'rounded-xl px-4 py-3 text-sm font-medium text-center',
              lastCorrect
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200',
            ].join(' ')}
          >
            {lastCorrect
              ? (uiLanguage === 'hi' ? '✅ सही! बहुत बढ़िया।' : '✅ Correct! Great work.')
              : t(prompts.notice)}
          </div>

          <Button
            className="w-full h-12 font-semibold bg-amber-500 hover:bg-amber-600 text-white rounded-2xl"
            onClick={onNext}
          >
            {reinforceCorrect + (lastCorrect ? 1 : 0) >= reinforceTarget
              ? (uiLanguage === 'hi' ? '🏆 आगे बढ़ो!' : '🏆 Progress!')
              : (uiLanguage === 'hi' ? 'अगला सवाल →' : 'Next Question →')}
            {reinforceCorrect + (lastCorrect ? 1 : 0) < reinforceTarget && (
              <RotateCcw className="ml-2 w-4 h-4" />
            )}
          </Button>
        </motion.div>
      )}

      {/* ── Hint ────────────────────────────────────────────────────────────── */}
      {question.support?.hint && lastCorrect === null && (
        <p className="text-xs text-slate-400 text-center px-2 mt-auto">
          💡 {t(question.support.hint)}
        </p>
      )}
    </div>
  );
}

