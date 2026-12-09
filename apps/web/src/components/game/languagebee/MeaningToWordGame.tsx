// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Meaning → Word Game (Recall) - LanguageBee Module
 *
 * Purpose:
 * - Stage 2 in the mandatory sequence: Recall (definition → word)
 * - Uses ONLY Tier-0 foundation words (doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md)
 *
 * Age 8 design:
 * - 5 questions, 3 choices
 * - No time pressure
 * - Process praise
 */

import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Home, Brain, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { getRandomWords } from '@/data/languagebee/foundationWords';
import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import { getWordsByTarget, getWordsByIds, getDistractorsForWord } from './data/words';
import { tField } from '@pequemente/shared/types/localizedString';
import { tUI, tFeedback } from './i18n/i18n';
import { formatWordForLanguage } from './domain/wordFormatting';
import { PILOT_CONFIG, isPilotLanguagePair } from './domain/pilotConfig';
import { selectPilotDistractors, selectPilotSessionWords, rotatePilotChoices } from './domain/pilotWordSelector';
import { useFeedbackAdvance } from './hooks/useFeedbackAdvance';
import { bloomForGameType } from './engine/bloom';
import { usePromptTts } from './hooks/usePromptTts';
import { useRevealTts } from './hooks/useRevealTts';
import { singleLangSegments } from './engine/promptSpeech';
import {
  resolveLanguageBeeInstructionLanguage,
  resolveLanguageBeeUiLanguage,
} from './i18n/sessionLanguage';
import type { AgeBand, LanguageGameQuestion, LanguageGameResults, QuestionResult } from '@pequemente/shared/types/languagebee';
import type { LanguageSessionKey } from './types/languageBeeLanguage';

const SESSION_CONFIG = {
  questionCount: PILOT_CONFIG.sessionWordCount,
  choiceCount: 3,
  sessionMaxMinutes: 7,
} as const;

interface MeaningToWordGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  /** NEW: optional language + CEFR context; falls back to English A1 */
  sessionKey?: LanguageSessionKey;
  /** Mistake Garden repair: when set, the session targets exactly these concepts. */
  focusWordIds?: readonly string[];
  gardenWordIds?: readonly string[];
  completedSessions?: number;
  /** UI language for labels */
  uiLang?: string;
}

export function MeaningToWordGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  focusWordIds,
  gardenWordIds,
  completedSessions,
  uiLang = 'en',
}: MeaningToWordGameProps) {
  const normalizedUiLang = resolveLanguageBeeUiLanguage(uiLang);
  const instructionLang = resolveLanguageBeeInstructionLanguage(sessionKey, normalizedUiLang);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<LanguageGameQuestion[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sessionStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const advance = useFeedbackAdvance(ageBand);

  const initializeGame = useCallback(() => {
    let generated: LanguageGameQuestion[];

    if (sessionKey) {
      const pilotLanguage = isPilotLanguagePair(
        sessionKey.language,
        sessionKey.supportLanguage,
      ) ? sessionKey.language : undefined;
      const sessionCount = completedSessions ?? 0;
      const langWords = focusWordIds?.length
        ? getWordsByIds(focusWordIds)
        : pilotLanguage
          ? selectPilotSessionWords(pilotLanguage, gardenWordIds ?? [], sessionCount)
        : getWordsByTarget(
            sessionKey.language,
            sessionKey.cefrLevel,
            sessionKey.ageBand,
            undefined,
            SESSION_CONFIG.questionCount,
          );

      generated = langWords.map((langWord, idx) => {
        const distractors = pilotLanguage
          ? selectPilotDistractors(
              pilotLanguage,
              langWord.id,
              SESSION_CONFIG.choiceCount - 1,
              sessionCount + idx,
            )
          : getDistractorsForWord(langWord, SESSION_CONFIG.choiceCount - 1);
        const wrongChoices = distractors.map((word) =>
          pilotLanguage
            ? formatWordForLanguage(word, pilotLanguage) ?? word.target.word
            : word.target.word,
        );
        const targetWord = pilotLanguage
          ? formatWordForLanguage(langWord, pilotLanguage) ?? langWord.target.word
          : langWord.target.word;
        const choices = [targetWord, ...wrongChoices];
        const allChoices = pilotLanguage
          ? rotatePilotChoices(choices, sessionCount + idx)
          : choices.sort(() => Math.random() - 0.5);
        const definitionText = tField(langWord.target.definition, instructionLang);

        return {
          id: `meaning-${Date.now()}-${idx}`,
          type: 'meaning-to-word' as const,
          word: {
            id: langWord.id,
            term: targetWord,
            definition: definitionText,
            primarySkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
          },
          prompt: `${tUI('pickTheWord', instructionLang)} "${definitionText}"`,
          choices: allChoices,
          correctAnswer: targetWord,
          primarySubSkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
          ageBand,
          difficulty: 'easy' as const,
          learningStage: 'recall' as const,
          source: 'built-in' as const,
          languageCode: sessionKey.language,
          bloomLevel: bloomForGameType('meaning-to-word'),
        };
      });
    } else {
      const selectedWords = getRandomWords(SESSION_CONFIG.questionCount);
      generated = selectedWords.map((word, idx) => {
        const wrongChoices = getRandomWords(SESSION_CONFIG.choiceCount - 1, [word.id]).map(w => w.term);
        const allChoices = [word.term, ...wrongChoices].sort(() => Math.random() - 0.5);
        return {
          id: `meaning-${Date.now()}-${idx}`,
          type: 'meaning-to-word' as const,
          word,
          prompt: `${tUI('pickTheWord', normalizedUiLang)} "${word.definition}"`,
          choices: allChoices,
          correctAnswer: word.term,
          primarySubSkill: word.primarySkill || LOGIC_SUB_SKILLS.CLASSIFICATION,
          secondarySubSkill: word.secondarySkill,
          ageBand,
          difficulty: 'easy' as const,
          learningStage: 'recall' as const,
          source: 'built-in' as const,
          languageCode: 'en' as const,
          bloomLevel: bloomForGameType('meaning-to-word'),
        };
      });
    }

    setQuestions(generated);
    setQuestionStartTime(Date.now());
  }, [ageBand, instructionLang, sessionKey, focusWordIds, gardenWordIds, completedSessions]);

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
      sessionId: `meaning-${Date.now()}`,
      profileId,
      gameType: 'meaning-to-word',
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
    const isAnswerCorrect = answer === q.correctAnswer;
    const qualityRank: 0 | 1 | 2 | 3 = isAnswerCorrect ? 0 : 3;
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    setSelectedAnswer(answer);
    setShowFeedback(true);

    const res: QuestionResult = {
      questionId: q.id,
      wordId: q.word.id,
      isCorrect: isAnswerCorrect, // @deprecated — use qualityRank
      qualityRank,
      timeSpent,
      learningStage: 'recall',
      primarySubSkill: q.primarySubSkill,
      secondarySubSkill: q.secondarySubSkill,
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
      const id = toast.info(tFeedback(3, ageBand, instructionLang), {
        description: `"${q.correctAnswer}" — ${q.word.definition}`,
        duration: timing.toastMs,
        closeButton: true,
      });
      advance.trackToast(id);
    }
  };

  const currentQuestion = questions[currentIndex];
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  // Prompt read-aloud: mandatory blocking for ages 3-7, tap-to-hear for 8+ (§18).
  const { isBlocking, replay: replayPrompt } = usePromptTts(
    ageBand,
    singleLangSegments(currentQuestion?.prompt ?? '', instructionLang),
  );

  // Reveal pronunciation: hear the correct word in its native accent at
  // feedback (auto for ages 3-7, tap for 8+); never blocks.
  const { replay: replayAnswer } = useRevealTts(
    ageBand,
    singleLangSegments(currentQuestion?.correctAnswer ?? '', sessionKey?.language ?? instructionLang),
    showFeedback,
  );

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <Sparkles className="w-16 h-16 text-purple-600 mx-auto mb-4 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">{tUI('loading', normalizedUiLang)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4 pb-8">
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Brain className="w-7 h-7 text-purple-700" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Word Recall</h1>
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
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-purple-100">
              <div className="mb-6 text-center">
                <p className="text-sm md:text-base text-gray-500 font-medium">{tUI('pickTheWord', instructionLang)}</p>
              </div>

              <div className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border-2 border-purple-200">
                <p
                  data-testid="lb-prompt"
                  className="text-xl md:text-3xl font-bold text-gray-900 text-center leading-relaxed"
                >
                  {currentQuestion.prompt}
                </p>
                <div className="mt-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="lb-hear-prompt"
                    onClick={showFeedback ? replayAnswer : replayPrompt}
                    aria-label={tUI('hearAgain', normalizedUiLang)}
                    className="inline-flex items-center gap-2 text-purple-600 hover:text-purple-700"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>{tUI('hearAgain', normalizedUiLang)}</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-3 md:space-y-4">
                {currentQuestion.choices?.map((choice, idx) => {
                  const isSelected = selectedAnswer === choice;
                  const isCorrect = choice === currentQuestion.correctAnswer;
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
                              : 'bg-purple-100 border-purple-400 text-purple-800'
                            : 'bg-white text-gray-800 border-gray-200 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-900'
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
