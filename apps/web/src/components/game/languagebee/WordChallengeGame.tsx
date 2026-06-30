// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Word Challenge (mixed-practice) — LanguageBee "Challenge Peak" world ⚡.
 *
 * A single session that *interleaves* the formats the child has unlocked
 * (Recognition → Recall → Usage). Composition is owned by the pure
 * `composeWordChallenge` engine; this component only selects the word set,
 * renders each item, and reports `LanguageGameResults`.
 *
 * Pedagogy guardrails: no points/badges/streaks, never "wrong"/"correct" to the
 * child (process praise via `tFeedback`), prompt read-aloud governed by the §18
 * TTS policy, and choices capped to the band's working-memory ceiling.
 */
import { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Home, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import { tField } from '@pequemente/shared/types/localizedString';
import { getWordsByTarget, getWordsByIds, getDistractorsForWord } from './data/words';
import { tUI, tFeedback } from './i18n/i18n';
import { useFeedbackAdvance } from './hooks/useFeedbackAdvance';
import { usePromptTts } from './hooks/usePromptTts';
import { useRevealTts } from './hooks/useRevealTts';
import { CLOZE_BLANK } from './engine/cloze';
import { singleLangSegments } from './engine/promptSpeech';
import { ClozeText } from './ClozeText';
import {
  resolveLanguageBeeInstructionLanguage,
  resolveLanguageBeeUiLanguage,
} from './i18n/sessionLanguage';
import {
  composeWordChallenge,
  WORD_CHALLENGE_CHOICES_BY_BAND,
  type WordChallengeFormat,
} from './engine/wordChallenge';
import type {
  AgeBand,
  LanguageGameResults,
  LearningStage,
  QuestionResult,
} from '@pequemente/shared/types/languagebee';
import type { BloomLevel } from '@pequemente/shared/types/bloom';
import type { LangWord, LanguageSessionKey } from './types/languageBeeLanguage';

const SESSION_CONFIG = {
  questionCount: 6,
  sessionMaxMinutes: 8,
} as const;

const STAGE_BY_FORMAT: Record<WordChallengeFormat, LearningStage> = {
  flashcard: 'recognition',
  'meaning-to-word': 'recall',
  'sentence-to-word': 'usage',
};

interface ChallengeQuestion {
  readonly id: string;
  readonly format: WordChallengeFormat;
  readonly word: LangWord;
  readonly prompt: string;
  readonly choices: readonly string[];
  readonly correctAnswer: string;
  readonly learningStage: LearningStage;
  readonly bloomLevel?: BloomLevel;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Blank the target word inside its example sentence; null if it can't be framed. */
function clozeFor(word: LangWord, lang: string): string | null {
  const sentence = word.target.exampleSentence ? tField(word.target.exampleSentence, lang) : '';
  const target = word.target.word;
  if (!sentence || !target) return null;
  const matcher = new RegExp(`\\b${escapeRegExp(target)}\\b`, 'i');
  if (!matcher.test(sentence)) return null;
  return sentence.replace(matcher, CLOZE_BLANK);
}

/** Build the visible prompt for an interleaved item, per its format. */
function buildPrompt(format: WordChallengeFormat, word: LangWord, lang: string): string {
  const definition = tField(word.definition, lang);
  if (format === 'sentence-to-word') {
    return clozeFor(word, lang) ?? `${tUI('pickTheWord', lang)} "${definition}"`;
  }
  if (format === 'flashcard') {
    return `${tUI('whatWordMeans', lang)} "${definition}"`;
  }
  return `${tUI('pickTheWord', lang)} "${definition}"`;
}

interface WordChallengeGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  focusWordIds?: readonly string[];
  uiLang?: string;
}

export function WordChallengeGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  focusWordIds,
  uiLang = 'en',
}: WordChallengeGameProps) {
  const normalizedUiLang = resolveLanguageBeeUiLanguage(uiLang);
  const instructionLang = resolveLanguageBeeInstructionLanguage(sessionKey, normalizedUiLang);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<ChallengeQuestion[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sessionStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const advance = useFeedbackAdvance(ageBand);

  const initializeGame = useCallback(() => {
    const cefrLevel = sessionKey?.cefrLevel ?? 'A1';
    const language = sessionKey?.language ?? 'en';
    const words = focusWordIds?.length
      ? getWordsByIds(focusWordIds)
      : getWordsByTarget(language, cefrLevel, ageBand, undefined, SESSION_CONFIG.questionCount);

    const items = composeWordChallenge({
      words,
      distractorsFor: (word, count) => getDistractorsForWord(word, count),
      hasUsageSentence: word => clozeFor(word, instructionLang) !== null,
      cefrLevel,
      choiceCount: WORD_CHALLENGE_CHOICES_BY_BAND[ageBand],
      seed: Date.now(),
    });

    setQuestions(
      items.map(item => ({
        id: item.id,
        format: item.format,
        word: item.word,
        prompt: buildPrompt(item.format, item.word, instructionLang),
        choices: item.choices,
        correctAnswer: item.correctAnswer,
        learningStage: STAGE_BY_FORMAT[item.format],
        bloomLevel: item.bloomLevel,
      })),
    );
    setQuestionStartTime(Date.now());
  }, [ageBand, instructionLang, sessionKey, focusWordIds]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const finishGame = (finalResults: QuestionResult[]) => {
    const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    const correctCount = finalResults.filter(r => r.qualityRank === 0).length;
    const accuracy = finalResults.length > 0 ? Math.round((correctCount / finalResults.length) * 100) : 0;

    const skillProgress: Record<string, { correct: number; total: number }> = {};
    for (const r of finalResults) {
      if (!skillProgress[r.primarySubSkill]) skillProgress[r.primarySubSkill] = { correct: 0, total: 0 };
      skillProgress[r.primarySubSkill].total += 1;
      if (r.qualityRank === 0) skillProgress[r.primarySubSkill].correct += 1;
    }

    const gameResults: LanguageGameResults = {
      sessionId: `mixed-${Date.now()}`,
      profileId,
      gameType: 'mixed-practice',
      totalQuestions: finalResults.length,
      correctAnswers: correctCount,
      accuracyPercent: accuracy,
      totalTimeSpent,
      wordsLearned: finalResults.filter(r => r.qualityRank === 0).map(r => r.wordId),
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
    const qualityRank: 0 | 3 = isAnswerCorrect ? 0 : 3;

    setSelectedAnswer(answer);
    setShowFeedback(true);

    const res: QuestionResult = {
      questionId: q.id,
      wordId: q.word.id,
      isCorrect: isAnswerCorrect, // @deprecated — use qualityRank
      qualityRank,
      timeSpent: Math.floor((Date.now() - questionStartTime) / 1000),
      learningStage: q.learningStage,
      primarySubSkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
    };
    const updatedResults = [...results, res];
    setResults(updatedResults);

    const timing = advance.schedule(qualityRank, () => {
      if (currentIndex >= questions.length - 1) {
        finishGame(updatedResults);
      } else {
        setCurrentIndex(i => i + 1);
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
        description: `"${q.correctAnswer}" — ${tField(q.word.definition, instructionLang)}`,
        duration: timing.toastMs,
        closeButton: true,
      });
      advance.trackToast(id);
    }
  };

  const currentQuestion = questions[currentIndex];
  const progress = questions.length ? ((currentIndex + 1) / questions.length) * 100 : 0;

  // Prompt read-aloud: mandatory blocking for ages 3-7, tap-to-hear for 8+ (§18).
  // Sentence-to-word items are a target-language cloze (spoken in its accent,
  // gap → pause); flashcard / meaning items are UI-language instructions.
  const { isBlocking, replay: replayPrompt } = usePromptTts(
    ageBand,
    singleLangSegments(
      currentQuestion?.prompt ?? '',
      currentQuestion?.format === 'sentence-to-word'
        ? (sessionKey?.language ?? instructionLang)
        : instructionLang,
    ),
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
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="text-center">
          <Zap className="w-16 h-16 text-amber-500 mx-auto mb-4 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">{tUI('loading', normalizedUiLang)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-pink-50 p-4 pb-8">
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Zap className="w-7 h-7 text-amber-500" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {tUI('worldWordChallenge', normalizedUiLang)}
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
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-amber-100">
              <div className="mb-6 text-center">
                <p className="text-sm md:text-base text-gray-500 font-medium">
                  {tUI('wordCluePrompt', instructionLang)}
                </p>
              </div>

              <div className="mb-8 p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border-2 border-amber-200">
                <p className="text-xl md:text-3xl font-bold text-gray-900 text-center leading-relaxed break-words">
                  <ClozeText
                    prompt={currentQuestion.prompt}
                    reveal={showFeedback}
                    answer={currentQuestion.correctAnswer}
                    blankColor="bg-amber-300"
                  />
                </p>
                <div className="mt-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="lb-hear-prompt"
                    onClick={showFeedback ? replayAnswer : replayPrompt}
                    aria-label={tUI('hearAgain', normalizedUiLang)}
                    className="inline-flex items-center gap-2 text-amber-600 hover:text-amber-700"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>{tUI('hearAgain', normalizedUiLang)}</span>
                  </Button>
                </div>
              </div>

              <div className="space-y-3 md:space-y-4">
                {currentQuestion.choices.map((choice, idx) => {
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
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showFeedback || isBlocking}
                        className={`w-full h-auto min-h-[3.5rem] whitespace-normal break-words px-4 md:px-6 py-4 md:py-6 text-base sm:text-lg md:text-xl rounded-xl border-2 font-bold leading-snug transition-all ${
                          isSelected
                            ? showResult
                              ? isCorrect
                                ? 'bg-green-100 border-green-400 text-green-800'
                                : 'bg-orange-100 border-orange-400 text-orange-800'
                              : 'bg-amber-100 border-amber-400 text-amber-800'
                            : 'bg-white text-gray-800 border-gray-200 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900'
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
                {showFeedback
                  ? tUI('encourageAfterFeedback', instructionLang)
                  : tUI('encourageThinking', instructionLang)}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
