// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Flashcard Game - LanguageBee Module
 *
 * Age: 8-10 (Concrete Operational)
 * Primary Skill: LOGIC_CLASSIFICATION
 * Learning Stage: Recognition (word ↔ meaning)
 * Word Set: Tier-0 Foundation Vocabulary
 *
 * Pedagogy:
 * - No time pressure
 * - No negative scoring
 * - Process praise only
 * - Mastery: 3 exposures, 2 correct, 1 sentence usage
 * - Failure never blocks progress
 *
 * Mobile Design:
 * - One-hand tap navigation
 * - Large touch targets (44x44px min)
 * - Instant visual feedback
 * - Session: 5 words, ~5 minutes
 *
 * @see doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
 * @see doc/languagebee/LANGUAGE_GAME_TEMPLATE.md
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Home, Volume2 } from 'lucide-react';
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
import {
  resolveLanguageBeeInstructionLanguage,
  resolveLanguageBeeUiLanguage,
} from './i18n/sessionLanguage';
import type {
  LanguageGameQuestion,
  QuestionResult,
  LanguageGameResults,
  AgeBand
} from '@pequemente/shared/types/languagebee';
import type { LanguageSessionKey, TargetLanguage } from './types/languageBeeLanguage';
import { bloomForGameType } from './engine/bloom';
import { usePromptTts } from './hooks/usePromptTts';
import { useRevealTts } from './hooks/useRevealTts';
import { singleLangSegments } from './engine/promptSpeech';

interface FlashcardGameProps {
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

export function FlashcardGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  focusWordIds,
  gardenWordIds,
  completedSessions,
  uiLang = 'en',
}: FlashcardGameProps) {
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

  // Age 8-10 constraints (from LANGUAGE_AGE_RULES.md)
  const SESSION_CONFIG = {
    questionCount: PILOT_CONFIG.sessionWordCount,
    choiceCount: 3, // Working memory ≤4
    sessionMaxMinutes: 8,
  };

  const initializeGame = useCallback(() => {
    // Use language-aware word bank when sessionKey provided; fall back to English
    let generatedQuestions: LanguageGameQuestion[];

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

      generatedQuestions = langWords.map((langWord, idx) => {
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

        // Production task: show the word in the learner's KNOWN (support) language and
        // ask them to pick the TARGET-language word. The prompt word must NEVER be in
        // the target language, otherwise the answer appears inside the question.
        const isEnglish = sessionKey.language === 'en';
        const supportWord =
          formatWordForLanguage(langWord, instructionLang)
          ?? langWord.translations[instructionLang as TargetLanguage]?.word
          ?? tField(langWord.definition, instructionLang);
        const prompt = pilotLanguage
          ? `${tUI('howDoYouSay', instructionLang)} "${supportWord}"`
          : isEnglish
          ? `${tUI('whatWordMeans', instructionLang)} "${tField(langWord.english.definition, instructionLang)}"`
          : `${tUI('howDoYouSay', instructionLang)} "${supportWord}"`;

        return {
          id: `flashcard-${Date.now()}-${idx}`,
          type: 'flashcard' as const,
          word: {
            id: langWord.id,
            term: targetWord,
            definition: tField(langWord.target.definition, instructionLang),
            primarySkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
          },
          prompt,
          choices: allChoices,
          correctAnswer: targetWord,
          primarySubSkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
          ageBand,
          difficulty: 'easy' as const,
          learningStage: 'recognition' as const,
          source: 'built-in' as const,
          languageCode: sessionKey.language,
          bloomLevel: bloomForGameType('flashcard'),
        };
      });
    } else {
      // Legacy fallback: English foundation words
      const selectedWords = getRandomWords(SESSION_CONFIG.questionCount);
      generatedQuestions = selectedWords.map((word, idx) => {
        const wrongChoices = getRandomWords(SESSION_CONFIG.choiceCount - 1, [word.id]).map(w => w.term);
        const allChoices = [word.term, ...wrongChoices].sort(() => Math.random() - 0.5);
        return {
          id: `flashcard-${Date.now()}-${idx}`,
          type: 'flashcard' as const,
          word,
          prompt: `${tUI('whatWordMeans', normalizedUiLang)} "${word.definition}"`,
          choices: allChoices,
          correctAnswer: word.term,
          primarySubSkill: word.primarySkill || LOGIC_SUB_SKILLS.CLASSIFICATION,
          secondarySubSkill: word.secondarySkill,
          ageBand,
          difficulty: 'easy' as const,
          learningStage: 'recognition' as const,
          source: 'built-in' as const,
          languageCode: 'en' as const,
          bloomLevel: bloomForGameType('flashcard'),
        };
      });
    }

    setQuestions(generatedQuestions);
    setQuestionStartTime(Date.now());
  }, [ageBand, instructionLang, sessionKey, focusWordIds, gardenWordIds, completedSessions]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const handleAnswerSelect = (answer: string) => {
    if (showFeedback) return;

    const currentQuestion = questions[currentIndex];
    const isAnswerCorrect = answer === currentQuestion.correctAnswer;
    // MODULE_BIBLE §7: qualityRank=0 correct, qualityRank=3 needs practice
    const qualityRank: 0 | 1 | 2 | 3 = isAnswerCorrect ? 0 : 3;
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    setSelectedAnswer(answer);
    setShowFeedback(true);

    // Record result — qualityRank is the canonical field; isCorrect preserved for compat
    const result: QuestionResult = {
      questionId: currentQuestion.id,
      wordId: currentQuestion.word.id,
      isCorrect: isAnswerCorrect, // @deprecated — use qualityRank
      qualityRank,
      timeSpent,
      learningStage: 'recognition',
      primarySubSkill: currentQuestion.primarySubSkill,
      secondarySubSkill: currentQuestion.secondarySubSkill,
    };

    const updatedResults = [...results, result];
    setResults(updatedResults);

    // Age-banded feedback — never says "Wrong" or "Incorrect"
    const timing = advance.schedule(qualityRank, () => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setQuestionStartTime(Date.now());
      } else {
        finishGame(updatedResults);
      }
    });

    if (qualityRank === 0) {
      const id = toast.success(tFeedback(0, ageBand, instructionLang), {
        description: `"${currentQuestion.correctAnswer}"`,
        duration: timing.toastMs,
      });
      advance.trackToast(id);
    } else {
      const id = toast.info(tFeedback(3, ageBand, instructionLang), {
        description: `"${currentQuestion.correctAnswer}" — ${currentQuestion.word.definition}`,
        duration: timing.toastMs,
        closeButton: true,
      });
      advance.trackToast(id);
    }
  };

  const finishGame = (finalResults: QuestionResult[]) => {
    const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    // qualityRank=0 = correct (MODULE_BIBLE §7)
    const correctCount = finalResults.filter(r => r.qualityRank === 0).length;
    const accuracy = Math.round((correctCount / finalResults.length) * 100);

    const skillProgress: Record<string, { correct: number; total: number }> = {};
    finalResults.forEach(r => {
      if (!skillProgress[r.primarySubSkill]) {
        skillProgress[r.primarySubSkill] = { correct: 0, total: 0 };
      }
      skillProgress[r.primarySubSkill].total++;
      if (r.qualityRank === 0) {
        skillProgress[r.primarySubSkill].correct++;
      }
    });

    const wordsLearned = finalResults.filter(r => r.qualityRank === 0).map(r => r.wordId);

    const gameResults: LanguageGameResults = {
      sessionId: `flashcard-${Date.now()}`,
      profileId,
      gameType: 'flashcard',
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
      duration: 3000,
    });

    setTimeout(() => {
      onComplete(gameResults);
    }, 1000);
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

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
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
              <Sparkles className="w-7 h-7 text-purple-600" />
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Word Match</h1>
            </div>
            <Button
              variant="ghost"
              onClick={onExit}
              className="flex items-center gap-2"
            >
              <Home className="w-5 h-5" />
              <span className="hidden md:inline">{tUI('exit', normalizedUiLang)}</span>
            </Button>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-gray-600 font-medium">
              <span>{tUI('wordOf', normalizedUiLang)} {currentIndex + 1} of {questions.length}</span>
              <span>{Math.round(progress)}{tUI('percentComplete', normalizedUiLang)}</span>
            </div>
          <Progress value={progress} className="h-3" />
        </div>
      </div>

      {/* Question Card */}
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
              {/* Prompt */}
              <div className="mb-8 text-center">
                <h2
                  data-testid="lb-prompt"
                  className="text-2xl md:text-4xl font-bold text-gray-900 leading-relaxed"
                >
                  {currentQuestion.prompt}
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  data-testid="lb-hear-prompt"
                  onClick={showFeedback ? replayAnswer : replayPrompt}
                  aria-label={tUI('hearAgain', normalizedUiLang)}
                  className="mt-3 inline-flex items-center gap-2 text-purple-600 hover:text-purple-700"
                >
                  <Volume2 className="w-5 h-5" />
                  <span>{tUI('hearAgain', normalizedUiLang)}</span>
                </Button>
              </div>

              {/* Choices */}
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
                        size="lg"
                        data-testid="lb-choice"
                        className={`w-full h-auto min-h-[3.5rem] whitespace-normal break-words px-4 md:px-8 py-4 md:py-6 text-base sm:text-xl md:text-2xl font-bold leading-snug transition-all ${
                          showResult
                            ? isCorrect
                              ? 'bg-green-100 border-green-500 text-green-700 shadow-lg'
                              : 'bg-red-100 border-red-500 text-red-700'
                            : isSelected
                            ? 'bg-blue-100 border-blue-500 border-2 text-blue-900'
                            : 'bg-white text-gray-800 hover:bg-purple-50 hover:text-purple-900 hover:border-purple-300 border-2'
                        }`}
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showFeedback || isBlocking}
                      >
                        <span className="flex w-full items-center justify-center gap-3 text-center">
                          {choice}
                        </span>
                      </Button>
                    </motion.div>
                  );
                })}
              </div>

              {/* Encouragement */}
              <div className="mt-6 text-center">
                {advance.needsTap ? (
                  <Button size="lg" onClick={advance.advanceNow} className="px-10">
                    {tUI('continueNext', instructionLang)}
                  </Button>
                ) : (
                  <p className="text-base md:text-lg text-gray-600 italic font-medium">
                    {showFeedback
                      ? tUI('encourageAfterFeedback', instructionLang)
                      : tUI('encourageThinking', instructionLang)}
                  </p>
                )}
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
