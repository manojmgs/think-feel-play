import { motion } from 'framer-motion';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { buildTestDiagnosticSummary } from '../../state/selectors';
import type { Attempt, HoraUiLanguage } from '../../types/core';

interface TestSummaryScreenProps {
  testAttempts: Attempt[];
  uiLanguage: HoraUiLanguage;
  level: number;
  onDone: () => void;
}

const TEXTS = {
  en: {
    title: '🧪 Test Complete!',
    subtitle: (correct: number, total: number) => `${correct} / ${total} correct`,
    strengths: 'Your strengths ✅',
    improve: 'Areas to work on 💪',
    patterns: 'Error patterns noticed',
    noStrengths: 'Keep practising — strengths come with repetition!',
    noWeaknesses: 'No major weaknesses detected. Great work!',
    done: 'Back to Home',
  },
  hi: {
    title: '🧪 टेस्ट पूरा!',
    subtitle: (correct: number, total: number) => `${correct} / ${total} सही`,
    strengths: 'तुम्हारी खूबियाँ ✅',
    improve: 'जहाँ काम करना है 💪',
    patterns: 'नज़र में आई गलती के तरीके',
    noStrengths: 'अभ्यास जारी रखो—खूबियाँ दोहराने से आती हैं!',
    noWeaknesses: 'कोई बड़ी कमजोरी नहीं मिली। बढ़िया काम!',
    done: 'होम पर वापस',
  },
};

export function TestSummaryScreen({ testAttempts, uiLanguage, level, onDone }: TestSummaryScreenProps) {
  const t = TEXTS[uiLanguage];
  const total = testAttempts.length;
  const correct = testAttempts.filter((a) => a.correct).length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const summary = buildTestDiagnosticSummary(testAttempts);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-h-full bg-gradient-to-b from-slate-50 to-indigo-50 px-4 py-6"
    >
      <div className="mx-auto flex max-w-md flex-col gap-4">
        {/* Score card */}
        <Card className="overflow-hidden rounded-[28px] border-0 shadow-xl">
          <CardContent className="bg-gradient-to-br from-indigo-500 to-sky-500 p-5 text-white">
            <h1 className="text-2xl font-black">{t.title}</h1>
            <p className="mt-1 text-lg font-bold text-white/90">{t.subtitle(correct, total)}</p>
            <div className="mt-3 text-5xl font-black">{pct}%</div>
            <p className="text-sm text-white/80">Level {level} Spanish Time Test</p>
          </CardContent>
        </Card>

        {/* Strengths */}
        <Card className="rounded-[24px] border-0 shadow-md">
          <CardContent className="p-4">
            <p className="mb-2 text-sm font-black text-emerald-700">{t.strengths}</p>
            {summary.strengths.length > 0 ? (
              <ul className="space-y-1">
                {summary.strengths.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-medium text-slate-700">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    {s}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm font-medium text-slate-500">{t.noStrengths}</p>
            )}
          </CardContent>
        </Card>

        {/* Weaknesses */}
        <Card className="rounded-[24px] border-0 shadow-md">
          <CardContent className="p-4">
            <p className="mb-2 text-sm font-black text-rose-700">{t.improve}</p>
            {summary.weaknesses.length > 0 ? (
              <ul className="space-y-1">
                {summary.weaknesses.map((w, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm font-medium text-slate-700">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                    {w}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm font-medium text-slate-500">{t.noWeaknesses}</p>
            )}
          </CardContent>
        </Card>

        {/* Error patterns */}
        {summary.errorPatterns.length > 0 && (
          <Card className="rounded-[24px] border-0 shadow-md">
            <CardContent className="p-4">
              <p className="mb-2 text-sm font-black text-amber-700">{t.patterns}</p>
              <ul className="space-y-1">
                {summary.errorPatterns.map((p, i) => (
                  <li key={i} className="text-sm font-medium text-slate-700">• {p}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        <Button className="min-h-12 rounded-2xl text-base font-bold shadow-lg" onClick={onDone}>
          <ArrowRight className="h-4 w-4" />
          {t.done}
        </Button>
      </div>
    </motion.div>
  );
}

