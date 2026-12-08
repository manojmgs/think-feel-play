// @languagebee-mode
/**
 * Grammar Quest (Sentence Builder world) — LanguageBee Module
 *
 * Wires the previously-orphaned grammar content (data/grammar/es/**) into
 * playable gameplay. Reuses the proven shame-free choice-card pattern from the
 * vocab games (NO A/B/C/D labels, NO "correct/incorrect" — Commandment #1):
 * choices are tappable cards, success settles green, a miss gently scaffolds
 * with the concept explanation (constructivist ZPD support, never shaming).
 *
 * Bloom: APPLY (sentence-builder). The world registry gates this activity to
 * ages 8+; its CEFR content selector does not adapt examples by age.
 *
 * @see engine/grammarSelect.ts — pure CEFR/content selection
 * @see MeaningToWordGame.tsx — the choice-card pattern this mirrors
 */
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Home, BookOpen, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import { getGrammarByTarget, getGrammarByConceptIds, getGrammarConcepts, getGrammarConceptsByIds } from './engine/grammarSelect';
import { tField } from '@pequemente/shared/types/localizedString';
import { tUI, tFeedback } from './i18n/i18n';
import { useFeedbackAdvance } from './hooks/useFeedbackAdvance';
import { usePromptTts } from './hooks/usePromptTts';
import { useRevealTts } from './hooks/useRevealTts';
import { instructionThenTargetSegments, singleLangSegments } from './engine/promptSpeech';
import {
  resolveLanguageBeeInstructionLanguage,
  resolveLanguageBeeUiLanguage,
} from './i18n/sessionLanguage';
import type { AgeBand, LanguageGameResults, QuestionResult } from '@pequemente/shared/types/languagebee';
import type { LanguageSessionKey } from './types/languageBeeLanguage';

const SESSION_CONFIG = {
  questionCount: 5,
  choiceCount: 4,
  sessionMaxMinutes: 8,
} as const;

interface GrammarQuestion {
  readonly id: string;
  readonly conceptId: string;
  readonly topicTitle: string;
  readonly explanation: string;
  readonly prompt: string;
  /** Optional plain-language translation of the cloze sentence (comprehension scaffold). */
  readonly gloss?: string;
  readonly choices: string[];
  readonly answer: string;
}

interface GrammarGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  uiLang?: string;
  /**
   * Mistake Garden repair: when set, the session drills exactly these grammar
   * concept ids (regardless of the current CEFR/age gate) instead of a fresh
   * level-based selection. Mirrors FlashcardGame/SentenceToWordGame focus mode.
   */
  focusWordIds?: readonly string[];
}

export function GrammarGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  uiLang = 'en',
  focusWordIds,
}: GrammarGameProps) {
  const normalizedUiLang = resolveLanguageBeeUiLanguage(uiLang);
  const instructionLang = resolveLanguageBeeInstructionLanguage(sessionKey, normalizedUiLang);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<GrammarQuestion[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sessionStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const advance = useFeedbackAdvance(ageBand);

  const initializeGame = useCallback(() => {
    if (!sessionKey) {
      setQuestions([]);
      return;
    }
    // Repair mode drills the missed concept(s) directly (not CEFR/age-gated);
    // a fresh session selects by level + age band.
    const focus = focusWordIds?.length ? focusWordIds : null;
    const items = focus
      ? getGrammarByConceptIds(sessionKey.language, focus, SESSION_CONFIG.questionCount)
      : getGrammarByTarget(
          sessionKey.language,
          sessionKey.cefrLevel,
          sessionKey.ageBand,
          SESSION_CONFIG.questionCount,
        );
    const concepts = focus
      ? getGrammarConceptsByIds(sessionKey.language, focus)
      : getGrammarConcepts(sessionKey.language, sessionKey.cefrLevel, sessionKey.ageBand);
    const titleById = new Map(concepts.map((c) => [c.conceptId, tField(c.title, instructionLang)]));
    const explanationById = new Map(
      concepts.map((c) => [c.conceptId, tField(c.explanation, instructionLang)]),
    );

    const generated: GrammarQuestion[] = items.map((si, idx) => {
      const distractors = si.item.distractors.slice(0, SESSION_CONFIG.choiceCount - 1);
      const choices = [si.item.answer, ...distractors].sort(() => Math.random() - 0.5);
      return {
        id: `grammar-${Date.now()}-${idx}`,
        conceptId: si.conceptId,
        topicTitle: titleById.get(si.conceptId) ?? si.topic,
        explanation: explanationById.get(si.conceptId) ?? '',
        prompt: tField(si.item.prompt, instructionLang),
        gloss: si.item.gloss ? tField(si.item.gloss, instructionLang) : undefined,
        choices,
        answer: si.item.answer,
      };
    });

    setQuestions(generated);
    setQuestionStartTime(Date.now());
  }, [sessionKey, instructionLang, focusWordIds]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const finishGame = (finalResults: QuestionResult[]) => {
    const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    const correctCount = finalResults.filter((r) => r.qualityRank === 0).length;
    const accuracy = finalResults.length > 0 ? Math.round((correctCount / finalResults.length) * 100) : 0;

    const skillProgress: Record<string, { correct: number; total: number }> = {};
    for (const r of finalResults) {
      if (!skillProgress[r.primarySubSkill]) skillProgress[r.primarySubSkill] = { correct: 0, total: 0 };
      skillProgress[r.primarySubSkill].total += 1;
      if (r.qualityRank === 0) skillProgress[r.primarySubSkill].correct += 1;
    }

    const wordsLearned = finalResults.filter((r) => r.qualityRank === 0).map((r) => r.wordId);

    const gameResults: LanguageGameResults = {
      sessionId: `grammar-${Date.now()}`,
      profileId,
      gameType: 'sentence-builder',
      totalQuestions: finalResults.length,
      correctAnswers: correctCount,
      accuracyPercent: accuracy,
      totalTimeSpent,
      wordsLearned,
      skillProgress,
      questionResults: finalResults,
      completedAt: new Date(),
    };

    toast.success(tUI('sessionComplete', normalizedUiLang), {
      description: `${finalResults.length} ${tUI('wordspracticed', normalizedUiLang)}`,
      duration: 2500,
    });

    setTimeout(() => onComplete(gameResults), 900);
  };

  const handleAnswerSelect = (answer: string) => {
    if (showFeedback) return;

    const q = questions[currentIndex];
    const isAnswerCorrect = answer === q.answer;
    const qualityRank: 0 | 1 | 2 | 3 = isAnswerCorrect ? 0 : 3;
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    setSelectedAnswer(answer);
    setShowFeedback(true);

    const res: QuestionResult = {
      questionId: q.id,
      wordId: q.conceptId,
      isCorrect: isAnswerCorrect, // @deprecated — use qualityRank
      qualityRank,
      timeSpent,
      learningStage: 'usage',
      primarySubSkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
    };

    const updatedResults = [...results, res];
    setResults((prev) => [...prev, res]);

    const timing = advance.schedule(qualityRank, () => {
      const last = currentIndex >= questions.length - 1;
      if (last) {
        finishGame(updatedResults);
      } else {
        setCurrentIndex((i) => i + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setQuestionStartTime(Date.now());
      }
    });

    if (qualityRank === 0) {
      const id = toast.success(tFeedback(0, ageBand, instructionLang), { duration: timing.toastMs });
      advance.trackToast(id);
    } else {
      // Scaffold the miss with the concept explanation — never "wrong".
      const id = toast.info(tFeedback(3, ageBand, instructionLang), {
        description: q.explanation ? `${q.answer} — ${q.explanation}` : q.answer,
        duration: timing.toastMs,
        closeButton: true,
      });
      advance.trackToast(id);
    }
  };

  const currentQuestion = questions[currentIndex];
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  // Prompt read-aloud: blocking for ages 3-7, tap-to-hear for 8+ (§18).
  // Bilingual prompt ("instruction: target fragment"): the instruction is
  // spoken in the UI language, then the target fragment in its native accent.
  const { isBlocking, replay: replayPrompt } = usePromptTts(
    ageBand,
    instructionThenTargetSegments(
      currentQuestion?.prompt ?? '',
      instructionLang,
      sessionKey?.language ?? instructionLang,
    ),
  );

  // Reveal pronunciation: hear the correct answer in its native accent at
  // feedback (auto for ages 3-7, tap for 8+); never blocks.
  const { replay: replayAnswer } = useRevealTts(
    ageBand,
    singleLangSegments(currentQuestion?.answer ?? '', sessionKey?.language ?? instructionLang),
    showFeedback,
  );

  if (!currentQuestion) {
    // Graceful fallback: grammar content is Spanish-only today; other targets
    // (or an empty pool) show an honest "coming soon", never a broken screen.
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
        <div className="text-center">
          <Sparkles className="w-16 h-16 text-emerald-600 mx-auto mb-4 animate-pulse" />
          <h2 className="text-2xl font-bold text-gray-700 mb-2">{tUI('comingSoon', normalizedUiLang)} 🚀</h2>
          <Button onClick={onExit} className="mt-4 bg-emerald-600 hover:bg-emerald-700 text-white">
            {tUI('backToMenu', normalizedUiLang)}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50 p-4 pb-8">
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-emerald-700" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {tUI('worldSentenceBuilder', normalizedUiLang)}
            </h1>
          </div>
          <Button variant="ghost" onClick={onExit} className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            <span className="hidden md:inline">{tUI('exit', normalizedUiLang)}</span>
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600 font-medium">
            <span>{tUI('wordOf', normalizedUiLang)} {currentIndex + 1} of {questions.length}</span>
            <span>{Math.round(progress)}{tUI('percentComplete', normalizedUiLang)}</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>
      </div>

      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-emerald-100">
              <div className="mb-4 text-center">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-semibold">
                  {currentQuestion.topicTitle}
                </span>
              </div>

              <div className="mb-8 p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border-2 border-emerald-200">
                <p className="text-xl md:text-2xl font-bold text-gray-900 text-center leading-relaxed">
                  {currentQuestion.prompt}
                </p>
                {currentQuestion.gloss && (
                  <p className="mt-2 text-sm md:text-base text-emerald-700/80 text-center italic">
                    {currentQuestion.gloss}
                  </p>
                )}
                <div className="mt-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="lb-hear-prompt"
                    onClick={showFeedback ? replayAnswer : replayPrompt}
                    aria-label={tUI('hearAgain', normalizedUiLang)}
                    className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>{tUI('hearAgain', normalizedUiLang)}</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-3 md:space-y-4">
                {currentQuestion.choices.map((choice, idx) => {
                  const isSelected = selectedAnswer === choice;
                  const isCorrect = choice === currentQuestion.answer;
                  const showResult = showFeedback && isSelected;

                  return (
                    <motion.div
                      key={idx}
                      whileHover={!showFeedback ? { scale: 1.02 } : {}}
                      whileTap={!showFeedback ? { scale: 0.98 } : {}}
                    >
                      <Button
                        variant="outline"
                        data-testid="lb-choice"
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showFeedback || isBlocking}
                        className={`w-full h-auto min-h-[3.5rem] whitespace-normal break-words text-base sm:text-lg md:text-xl px-4 md:px-6 py-4 md:py-6 rounded-xl border-2 font-bold leading-snug transition-all ${
                          isSelected
                            ? showResult
                              ? isCorrect
                                ? 'bg-green-100 border-green-400 text-green-800'
                                : 'bg-orange-100 border-orange-400 text-orange-800'
                              : 'bg-emerald-100 border-emerald-400 text-emerald-800'
                            : 'bg-white text-gray-800 border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-900'
                        }`}
                      >
                        {choice}
                      </Button>
                    </motion.div>
                  );
                })}
              </div>
            </Card>

            {advance.needsTap ? (
              <div className="text-center">
                <Button size="lg" onClick={advance.advanceNow} className="px-10">
                  {tUI('continueNext', instructionLang)}
                </Button>
              </div>
            ) : (
              <div className="text-center text-sm text-gray-500 font-medium">
                {tUI('encourageThinking', instructionLang)}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
