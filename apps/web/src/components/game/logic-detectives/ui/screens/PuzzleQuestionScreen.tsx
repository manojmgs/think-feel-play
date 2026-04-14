/**
 * Logic Detectives — Puzzle Question Screen (ages 3-7)
 *
 * Renders LogicPuzzleQuestion with the appropriate interaction canvas.
 * TTS: auto-plays scenario THEN challenge on mount (MODULE_BIBLE §8).
 * Highlights the element currently being spoken.
 */
/* eslint-disable complexity */
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { DragSortCanvas } from '../components/DragSortCanvas';
import { ImageChoiceGrid } from '../components/ImageChoiceGrid';
import { tUI, tField } from '../../i18n/i18n';
import { evaluatePuzzleChoice } from '../../engine/evaluator';
import type { LogicPuzzleQuestion, QualityRank } from '../../types/core';

// ── CONSTANTS ──────────────────────────────────────────────────────────────
const DRAG_TYPES = new Set<string>(['drag-sort', 'drag-match']);

/** Approximate ms to speak text at a child-friendly TTS rate (~110 wpm). */
function estimateTtsDuration(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1800, words * 545 + 400);
}

/** Canonical character → emoji map (DRY, avoids repeated ternary chains). */
const CHAR_EMOJI: Record<string, string> = {
  Bunny: '🐰', Rabbit: '🐰', Puppy: '🐶', Lion: '🦁',
  Elephant: '🐘', Kitten: '🐱', Monkey: '🐵', 'Baby Duck': '🐤',
  Builder: '👷', Teddy: '🧸', Child: '🧒',
};

function charEmoji(name: string | undefined): string {
  return name ? (CHAR_EMOJI[name] ?? '🎭') : '';
}

// ── TYPES ─────────────────────────────────────────────────────────────────
type TtsElement = 'scenario' | 'challenge' | null;

interface PuzzleQuestionScreenProps {
  question: LogicPuzzleQuestion;
  questionIndex: number;
  totalQuestions: number;
  lang: string;
  onSubmit: (choiceId: string, qualityRank: QualityRank) => void;
  onNext: () => void;
  onBack: () => void;
  onSpeak?: (text: string) => void;
}

// ── COMPONENT ─────────────────────────────────────────────────────────────
export function PuzzleQuestionScreen({
  question,
  questionIndex,
  totalQuestions,
  lang,
  onSubmit,
  onNext,
  onBack,
  onSpeak,
}: PuzzleQuestionScreenProps) {
  const [answered, setAnswered] = useState(false);
  const [lastQR, setLastQR] = useState<QualityRank | null>(null);
  const [supportMsg, setSupportMsg] = useState('');
  const [activeTts, setActiveTts] = useState<TtsElement>(null);
  const ttsTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const ageBand = question.ageBand;
  const isDrag = DRAG_TYPES.has(question.interactionType);
  const scenarioText = tField(question.scenario.setup, lang);
  const challengeText = tField(question.challenge, lang);
  const hintText = question.feedback ? tField(question.feedback.scaffoldHint, lang) : '';

  // ── TTS helpers ─────────────────────────────────────────────────────────
  /** Clear all pending TTS timers. */
  const clearTtsTimers = () => {
    ttsTimersRef.current.forEach(clearTimeout);
    ttsTimersRef.current = [];
  };

  /** Speak text and highlight element for its estimated duration. */
  const speakHighlighted = (text: string, el: TtsElement) => {
    if (!onSpeak) return;
    setActiveTts(el);
    onSpeak(text);
    const dur = estimateTtsDuration(text);
    const t = setTimeout(() => setActiveTts(null), dur);
    ttsTimersRef.current.push(t);
  };

  // ── Auto-play on mount: scenario → challenge ──────────────────────────
  useEffect(() => {
    if (!onSpeak) return;
    clearTtsTimers();
    const delayFirst = ageBand === '5-7' ? 500 : 300;
    const t1 = setTimeout(() => {
      speakHighlighted(scenarioText, 'scenario');
      const scenarioDur = estimateTtsDuration(scenarioText);
      const t2 = setTimeout(() => {
        speakHighlighted(challengeText, 'challenge');
      }, scenarioDur);
      ttsTimersRef.current.push(t2);
    }, delayFirst);
    ttsTimersRef.current.push(t1);
    return clearTtsTimers;
  }, [question.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Answer handler ────────────────────────────────────────────────────
  const handleChoiceSelect = (choiceId: string, qualityRank: QualityRank) => {
    if (answered) return;
    const result = evaluatePuzzleChoice(qualityRank, ageBand, question.subSkill);
    const msg = tField(result.supportMessage, lang);
    setAnswered(true);
    setLastQR(qualityRank);
    setSupportMsg(msg);
    onSubmit(choiceId, qualityRank);
    // Speak consequence text
    if (onSpeak) {
      const choice = question.choices.find(c => c.id === choiceId);
      if (choice) {
        const conseq = tField(choice.consequence, lang);
        setTimeout(() => speakHighlighted(conseq, null), 600);
      }
    }
  };

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-sky-50 to-indigo-50 px-4 py-4">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-4">

        {/* Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex min-h-11 min-w-11 items-center gap-1 rounded-full bg-white px-3 py-2 text-sm font-bold text-slate-600 shadow-sm active:scale-95"
            aria-label={tUI('quitButton', lang)}
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="rounded-full bg-white px-4 py-2 text-xs font-black text-slate-700 shadow-sm">
            {questionIndex + 1} / {totalQuestions}
          </div>
        </div>

        {/* Scenario card */}
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Card className={cn(
            'rounded-[28px] border-0 shadow-lg transition-all duration-300',
            activeTts === 'scenario' && 'ring-4 ring-amber-400 ring-offset-2 shadow-amber-100',
          )}>
            <CardContent className="p-4 space-y-3">
              {/* Character + scenario */}
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2 flex-1">
                  {question.scenario.character && (
                    <span className="text-2xl leading-none mt-0.5 flex-shrink-0">
                      {charEmoji(question.scenario.character)}
                    </span>
                  )}
                  <p className="text-sm font-semibold text-slate-700 leading-snug">
                    {scenarioText}
                  </p>
                </div>
                {onSpeak && (
                  <button
                    onClick={() => speakHighlighted(scenarioText, 'scenario')}
                    aria-label={tUI('hearScenarioButton', lang)}
                    className={cn(
                      'flex-shrink-0 rounded-full p-2 text-xs font-bold transition-colors',
                      activeTts === 'scenario'
                        ? 'bg-amber-200 text-amber-900'
                        : 'bg-slate-100 text-slate-600 hover:bg-indigo-100 hover:text-indigo-700',
                    )}
                  >
                    🔊
                  </button>
                )}
              </div>

              {/* Challenge question */}
              <div className={cn(
                'rounded-2xl p-3 transition-all duration-300',
                activeTts === 'challenge' ? 'bg-amber-100 ring-2 ring-amber-400' : 'bg-indigo-50',
              )}>
                <div className="flex items-start justify-between gap-2">
                  <p className={`font-black text-indigo-900 leading-snug flex-1 ${ageBand === '3-5' ? 'text-lg' : 'text-base'}`}>
                    {challengeText}
                  </p>
                  {onSpeak && (
                    <button
                      onClick={() => speakHighlighted(challengeText, 'challenge')}
                      aria-label={tUI('hearQuestionButton', lang)}
                      className={cn(
                        'flex-shrink-0 rounded-full p-1.5 text-xs font-bold transition-colors',
                        activeTts === 'challenge'
                          ? 'bg-amber-300 text-amber-900'
                          : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200',
                      )}
                    >
                      🔊
                    </button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Interaction canvas */}
        {isDrag ? (
          <DragSortCanvas
            itemEmoji={question.scenario.visualAsset ? '🎯' : '❓'}
            choices={question.choices}
            lang={lang}
            ageBand={ageBand}
            onChoiceSelect={handleChoiceSelect}
            answered={answered}
          />
        ) : (
          <ImageChoiceGrid
            choices={question.choices}
            lang={lang}
            ageBand={ageBand}
            onChoiceSelect={handleChoiceSelect}
            answered={answered}
          />
        )}

        {/* Support message after answer */}
        {answered && supportMsg && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl px-4 py-3 text-sm font-semibold leading-6 ${
              lastQR === 0 ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-900'
            }`}
          >
            {supportMsg}
          </motion.div>
        )}

        {/* Scaffold hint on poor quality */}
        {answered && hintText && lastQR !== null && lastQR >= 2 && (
          <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-900">
            💡 {hintText}
          </div>
        )}

        {/* Next button */}
        {answered && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            <Button
              className="min-h-12 w-full rounded-2xl text-base font-bold shadow-lg"
              onClick={onNext}
            >
              {tUI('nextButton', lang)}
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

