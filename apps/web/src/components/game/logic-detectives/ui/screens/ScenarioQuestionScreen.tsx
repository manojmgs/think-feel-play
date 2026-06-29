/**
 * Logic Detectives — Scenario Question Screen (ages 8-17)
 *
 * Renders ScenarioQuestion with 3-step consequence chain.
 * Anti-guessing: shows consequences one step at a time.
 * Planning tokens shown for ages 14-17 (MODULE_BIBLE §14).
 *
 * Mobile-first layout, no score display.
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { tUI, tField } from '../../i18n/i18n';
import { evaluateScenarioChoice, deriveQualityRank } from '../../engine/evaluator';
import type { LogicAgeBand, QualityRank } from '../../types/core';
import type { ScenarioQuestion, ScenarioChoice } from '@pequemente/shared/types/scenarioQuestions';

interface ScenarioQuestionScreenProps {
  question: ScenarioQuestion;
  questionIndex: number;
  totalQuestions: number;
  ageBand: LogicAgeBand;
  lang: string;
  attemptCount: number;
  onSubmit: (choiceId: string, qualityRank: QualityRank) => void;
  onNext: () => void;
  onBack: () => void;
  onSpeak?: (text: string) => void;
}

type ConsequenceStep = 1 | 2 | 3;

export function ScenarioQuestionScreen({
  question,
  questionIndex,
  totalQuestions,
  ageBand,
  lang,
  attemptCount,
  onSubmit,
  onNext,
  onBack,
  onSpeak,
}: ScenarioQuestionScreenProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [consequenceStep, setConsequenceStep] = useState<ConsequenceStep>(1);
  const [qualityRank, setQualityRank] = useState<QualityRank | null>(null);
  const [supportMsg, setSupportMsg] = useState('');

  const answered = selectedId !== null;
  const selectedChoice = question.choices.find(c => c.id === selectedId) ?? null;

  const handleSelect = (choice: ScenarioChoice) => {
    if (answered) return;
    const qr = deriveQualityRank(choice.outcome);
    const result = evaluateScenarioChoice(choice, ageBand, attemptCount + 1);
    setSelectedId(choice.id);
    setQualityRank(qr);
    setSupportMsg(tField(result.supportMessage, lang));
    setConsequenceStep(1);
    onSubmit(choice.id, qr);
  };

  const advanceConsequence = () => {
    if (consequenceStep < 3) {
      setConsequenceStep((s) => (s + 1) as ConsequenceStep);
    }
  };

  const scenarioText = tField(question.scenario.text, lang);
  const challengeText = tField(question.challenge, lang);

  // Max choices per MODULE_BIBLE — scenarios allow up to maxChoices per DifficultyConfig
  const maxChoices = ageBand === '8-10' ? 5 : ageBand === '11-13' ? 6 : 7;
  const visibleChoices = question.choices.slice(0, maxChoices);

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-50 to-indigo-50 px-4 py-4">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-4">

        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex min-h-11 min-w-11 items-center gap-1 rounded-full bg-white px-3 py-2 text-sm font-bold text-slate-600 shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
            <span className="text-base" aria-hidden>🕵️</span>
            <span className="text-xs font-black text-slate-700">
              {tUI('clueOf', lang)} {questionIndex + 1} / {totalQuestions}
            </span>
            <div className="flex gap-1">
              {Array.from({ length: totalQuestions }).map((_, i) => (
                <div
                  key={i}
                  className={cn(
                    'h-1.5 w-1.5 rounded-full',
                    i <= questionIndex ? 'bg-indigo-500' : 'bg-slate-200',
                  )}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Scenario */}
        <motion.div key={question.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="rounded-[28px] border-0 shadow-lg">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start gap-2">
                <div className="mt-0.5 rounded-full bg-indigo-100 p-2 text-indigo-700">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-widest text-indigo-500">
                    {tUI('scenarioLabel', lang)}
                  </p>
                  <p className="mt-1 text-sm font-semibold leading-6 text-slate-800">
                    {scenarioText}
                  </p>
                  {onSpeak && (
                    <button
                      onClick={() => onSpeak(scenarioText)}
                      className="mt-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700"
                    >
                      {tUI('hearScenarioButton', lang)}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 rounded-2xl bg-indigo-50 px-3 py-2.5">
                <p className="flex-1 text-sm font-black text-indigo-900">{challengeText}</p>
                {onSpeak && (
                  <button
                    onClick={() => onSpeak(challengeText)}
                    aria-label={tUI('hearQuestionButton', lang)}
                    className="shrink-0 rounded-full bg-indigo-100 px-2.5 py-1 text-base text-indigo-700"
                  >
                    🔊
                  </button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Choices */}
        {!answered && (
          <div className="flex flex-col gap-2">
            {visibleChoices.map((choice, i) => {
              const choiceText = tField(choice.action, lang);
              return (
                <motion.div
                  key={choice.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="flex items-stretch gap-2"
                >
                  <button
                    onClick={() => handleSelect(choice)}
                    className="min-h-12 flex-1 rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-left text-sm font-semibold text-slate-800 transition-all hover:border-indigo-300 hover:bg-indigo-50 active:scale-[0.97]"
                  >
                    <span className="mr-2">{choice.emoji}</span>
                    {choiceText}
                  </button>
                  {onSpeak && (
                    <button
                      onClick={() => onSpeak(choiceText)}
                      aria-label={tUI('hearChoiceLabel', lang)}
                      className="flex min-h-12 min-w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-100 text-lg text-indigo-700 active:scale-[0.98]"
                    >
                      🔊
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Consequence chain — reveal step by step */}
        <AnimatePresence>
          {answered && selectedChoice && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col gap-3"
            >
              {/* Steps 1-3 */}
              {([1, 2, 3] as ConsequenceStep[]).map(step => {
                const stepKey = `step${step}` as 'step1' | 'step2' | 'step3';
                const stepData = selectedChoice.attemptResult?.[stepKey];
                if (!stepData || step > consequenceStep) return null;
                return (
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (step - 1) * 0.15 }}
                    className={cn(
                      'rounded-2xl px-4 py-3 text-sm font-semibold leading-6',
                      step === 1 && qualityRank === 0 ? 'bg-emerald-50 text-emerald-900' :
                      step === 1 ? 'bg-amber-50 text-amber-900' :
                      'bg-slate-50 text-slate-700',
                    )}
                  >
                    <span className="mr-1 text-xs font-black uppercase tracking-widest opacity-60">
                      {tUI('stepLabel', lang)} {step}
                    </span>{' '}
                    {tField(stepData.text, lang)}
                  </motion.div>
                );
              })}

              {/* Support message */}
              <div className={cn(
                'rounded-2xl px-4 py-3 text-sm font-bold',
                qualityRank === 0 ? 'bg-emerald-50 text-emerald-900' : 'bg-indigo-50 text-indigo-900',
              )}>
                {supportMsg}
              </div>

              {/* Advance consequence or Next */}
              {consequenceStep < 3 ? (
                <Button variant="outline" className="min-h-12 rounded-2xl font-bold" onClick={advanceConsequence}>
                  {tUI('continueButton', lang)} →
                </Button>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
                  {qualityRank === 0 && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                      className="mb-3 flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-100 to-teal-100 px-4 py-3 text-base font-black text-emerald-800"
                    >
                      <motion.span
                        animate={{ rotate: [0, -12, 12, -8, 0], scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.7, delay: 0.5 }}
                      >
                        <Sparkles className="h-5 w-5" />
                      </motion.span>
                      {tUI('caseCracked', lang)}
                    </motion.div>
                  )}
                  <Button className="min-h-12 w-full rounded-2xl text-base font-bold shadow-lg" onClick={onNext}>
                    {tUI('nextButton', lang)}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

