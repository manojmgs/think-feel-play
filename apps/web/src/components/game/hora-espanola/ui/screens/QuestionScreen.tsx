import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { localizeText, getHoraUiText } from '../../i18n/uiStrings';
import { HoraAnalogClock } from '../../clock/HoraAnalogClock';
import { getSnapMinutes } from '../../engine/difficulty';
import type { HoraAnswer, HoraPlayMode, HoraQuestion, HoraUiLanguage, ReflectionGateContext, TimeModel } from '../../types/core';

// dragTime lives HERE (local) not in the parent.
// This prevents the exiting-screen / AnimatePresence race where the parent resets
// dragTime to 12:00 while the old QuestionScreen is still mounted for exit animation,
// causing the label to show "12:00" while framer-motion hands were still at "04:20".
const DEFAULT_DRAG_TIME: TimeModel = { hours: 0, minutes: 0, seconds: 0 };

interface QuestionScreenProps {
  language: HoraUiLanguage;
  question: HoraQuestion;
  questionIndex: number;
  totalQuestions: number;
  playMode: HoraPlayMode;
  answer: HoraAnswer | null;
  reflection: ReflectionGateContext;
  onBack: () => void;
  onSelectChoice: (optionId: string) => void;
  /** Called with the current drag clock time when interaction type is DRAG_CLOCK */
  onSubmit: (dragTime?: TimeModel) => void;
  canSubmit: boolean;
}

function isDragQuestion(question: HoraQuestion): boolean {
  return question.interactionType === 'DRAG_CLOCK';
}

export function QuestionScreen({
  language,
  question,
  questionIndex,
  totalQuestions,
  playMode,
  answer,
  reflection,
  onBack,
  onSelectChoice,
  onSubmit,
  canSubmit,
}: QuestionScreenProps) {
  // Local drag state — isolated from parent so AnimatePresence exit animation
  // never receives a stale dragTime reset from the parent's useEffect.
  const [dragTime, setDragTime] = useState<TimeModel>(DEFAULT_DRAG_TIME);
  const prompt = localizeText(language, question.localizedPrompt);
  const helperText = question.support ? localizeText(language, question.support.hint) : '';
  const retryMode = reflection.state === 'fix_attempt';
  const transferMode = reflection.state === 'transfer';
  const bannerText = retryMode
    ? `${getHoraUiText(language, 'tryAgain')} · ${helperText}`
    : transferMode
      ? getHoraUiText(language, 'transferTitle')
      : playMode === 'learn'
        ? getHoraUiText(language, 'learnHint')
        : playMode === 'test'
          ? getHoraUiText(language, 'readyToCheck')
          : getHoraUiText(language, 'practiceHint');

  return (
    <div className="min-h-full bg-slate-50 px-4 py-4">
      <div className="mx-auto flex max-w-md flex-col gap-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" className="rounded-full" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            {getHoraUiText(language, 'back')}
          </Button>
          <div className="rounded-full bg-white px-3 py-2 text-xs font-black text-slate-700 shadow-sm">
            {questionIndex + 1}/{totalQuestions}
          </div>
        </div>

        <Card className="rounded-[28px] border-0 shadow-lg">
          <CardContent className="space-y-4 p-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full bg-indigo-100 p-2 text-indigo-700">
                {transferMode ? <CheckCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-indigo-500">
                  {getHoraUiText(language, 'currentQuestion')}
                </p>
                <h2 className="mt-1 text-lg font-black leading-7 text-slate-900">{prompt}</h2>
              </div>
            </div>

            <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-sm font-medium leading-6 text-indigo-900">
              {bannerText}
            </div>
          </CardContent>
        </Card>

        {question.canonicalTime ? (
          <HoraAnalogClock
            value={isDragQuestion(question) ? dragTime : question.canonicalTime}
            onChange={isDragQuestion(question) ? setDragTime : undefined}
            mode={isDragQuestion(question) ? 'drag' : 'display'}
            snapMinutes={getSnapMinutes(question.level)}
            showHourHand
            showMinuteHand={question.level !== 1}
            showMinuteRing={question.level >= 2}
            highlightHand={retryMode ? (question.support?.highlightHand ?? 'both') : undefined}
          />
        ) : null}

        {question.options ? (
          <div className="grid gap-3">
            {question.options.map((option) => {
              const selected = answer?.type === 'choice' && answer.optionId === option.id;
              return (
                <button
                  key={option.id}
                  onClick={() => onSelectChoice(option.id)}
                  className={`min-h-12 rounded-2xl border px-4 py-3 text-left text-sm font-bold transition-all ${
                    selected ? 'border-indigo-500 bg-indigo-50 text-indigo-700 shadow-sm' : 'border-slate-200 bg-white text-slate-800'
                  }`}
                >
                  {localizeText(language, option.label)}
                </button>
              );
            })}
          </div>
        ) : null}

        {question.display && question.skillTag === 'spanish-phrase-understand' ? (
          <Card className="rounded-[24px] border-0 bg-white shadow-sm">
            <CardContent className="p-4 text-sm font-semibold text-slate-700">
              <div className="mb-2 text-xs uppercase tracking-[0.16em] text-slate-400">Spanish support</div>
              <div className="text-base font-black text-slate-900">{question.display.digital12}</div>
            </CardContent>
          </Card>
        ) : null}

        <Button className="min-h-12 rounded-2xl text-base font-bold shadow-lg" onClick={() => onSubmit(isDragQuestion(question) ? dragTime : undefined)} disabled={!canSubmit}>
          {getHoraUiText(language, 'checkAnswer')}
        </Button>
      </div>
    </div>
  );
}

