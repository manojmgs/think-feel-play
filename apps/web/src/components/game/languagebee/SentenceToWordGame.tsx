// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Sentence → Word Game - LanguageBee Module
 *
 * Age: 8-10 (Concrete Operational)
 * Primary Skill: LOGIC_CAUSE_EFFECT
 * Learning Stage: Usage (word in sentence context)
 * Word Set: Tier-0 Foundation Vocabulary with sentence templates
 *
 * Pedagogy:
 * - Shows sentence with blank
 * - Child picks word that fits context
 * - No time pressure
 * - Growth mindset feedback
 * - Mastery tracking
 *
 * @see doc/languagebee/LANGUAGE_AGE_RULES.md (Age 8: sentence comprehension)
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Home, BookOpen, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { getRandomWords } from '@/data/languagebee/foundationWords';
import { getWordsByCategory } from '@/data/languagebee/foundationWords';
import type { FoundationWord } from '@/data/languagebee/foundationWords';
import {
  getRandomSentenceTemplate,
  createBlankTemplate,
  hasSentenceTemplates
} from '@/data/languagebee/sentenceTemplates';
import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import { bloomForGameType } from './engine/bloom';
import { usePromptTts } from './hooks/usePromptTts';
import { useRevealTts } from './hooks/useRevealTts';
import { CLOZE_BLANK } from './engine/cloze';
import { clozeSentenceSegments, singleLangSegments } from './engine/promptSpeech';
import { ClozeText } from './ClozeText';
import { getWordsByTarget, getDistractorsForWord, getWordsByIds } from './data/words';
import { tField } from '@pequemente/shared/types/localizedString';
import { tUI, tFeedback } from './i18n/i18n';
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
import type { LangWord, LanguageSessionKey } from './types/languageBeeLanguage';

/**
 * CEFR cloze builder: blanks the target word inside its example sentence so the
 * task becomes "usage/context → pick word" (distinct from Meaning→Word recall).
 * Case-insensitive, punctuation-preserving. Returns null when the word cannot be
 * located, so the caller can fall back to a meaning-hint cloze.
 */
function buildCefrClozePrompt(sentence: string, targetWord: string): string | null {
  if (!sentence || !targetWord) return null;
  const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp(escaped, 'i');
  if (!matcher.test(sentence)) return null;
  return sentence.replace(matcher, CLOZE_BLANK);
}

/** Builds the CEFR cloze prompt for a word, falling back to a meaning-hint cloze. */
function buildCefrSentencePrompt(
  langWord: LangWord,
  targetLanguage: string,
  definitionText: string,
): string {
  const exampleText = langWord.target.exampleSentence
    ? tField(langWord.target.exampleSentence, targetLanguage)
    : '';
  return buildCefrClozePrompt(exampleText, langWord.target.word) ?? `${CLOZE_BLANK} — ${definitionText}`;
}

/** Unbiased Fisher–Yates shuffle so the answer position is uniformly random. */
function shuffleChoices<T>(arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Fallback distractors prefer the target's category so the cloze forces real
 * reading (e.g. all actions) instead of being solvable by part-of-speech alone.
 */
function pickFallbackDistractors(
  target: { id: string; category?: FoundationWord['category'] },
  count: number,
): FoundationWord[] {
  const sameCat = getWordsByCategory(target.category).filter((w) => w.id !== target.id);
  const pool = sameCat.length >= count ? sameCat : [...sameCat, ...getRandomWords(count * 3, [target.id])];
  const unique = pool.filter((w, i) => w.id !== target.id && pool.findIndex((p) => p.id === w.id) === i);
  return shuffleChoices(unique).slice(0, count);
}

/** Selects the CEFR word pool: repair-focused ids when present, else level words. */
function selectCefrSessionWords(
  sessionKey: LanguageSessionKey,
  focusWordIds: readonly string[] | undefined,
  count: number,
): LangWord[] {
  if (focusWordIds?.length) return getWordsByIds(focusWordIds);
  return getWordsByTarget(sessionKey.language, sessionKey.cefrLevel, sessionKey.ageBand, undefined, count);
}

interface SentenceToWordGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  /** Mistake Garden / SR repair: when set, the session targets exactly these concepts. */
  focusWordIds?: readonly string[];
  uiLang?: string;
}

export function SentenceToWordGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  focusWordIds,
  uiLang = 'en',
}: SentenceToWordGameProps) {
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

  const SESSION_CONFIG = {
    questionCount: 5,
    choiceCount: 3,
    sessionMaxMinutes: 8,
  };

  const initializeGame = useCallback(() => {
    if (sessionKey) {
      const langWords = selectCefrSessionWords(sessionKey, focusWordIds, SESSION_CONFIG.questionCount);

      const generatedQuestions = langWords.map((langWord, idx): LanguageGameQuestion => {
        const distractors = getDistractorsForWord(langWord, SESSION_CONFIG.choiceCount - 1);
        const wrongChoices = distractors.map((word) => word.target.word);
        const allChoices = shuffleChoices([langWord.target.word, ...wrongChoices]);
        const definitionText = tField(langWord.target.definition, instructionLang);
        const clozePrompt = buildCefrSentencePrompt(langWord, sessionKey.language, definitionText);
        return {
          id: `sentence-${Date.now()}-${idx}`,
          type: 'sentence-to-word',
          word: {
            id: langWord.id,
            term: langWord.target.word,
            definition: definitionText,
            primarySkill: LOGIC_SUB_SKILLS.CAUSE_EFFECT,
          },
          prompt: clozePrompt,
          choices: allChoices,
          correctAnswer: langWord.target.word,
          primarySubSkill: LOGIC_SUB_SKILLS.CAUSE_EFFECT,
          ageBand,
          difficulty: 'easy',
          learningStage: 'usage',
          source: 'built-in',
          languageCode: langWord.language,
          bloomLevel: bloomForGameType('sentence-to-word'),
        };
      });

      setQuestions(generatedQuestions);
      setQuestionStartTime(Date.now());
      return;
    }

    const generatedQuestions: LanguageGameQuestion[] = [];

    // Get words that have sentence templates
    let attempts = 0;
    while (generatedQuestions.length < SESSION_CONFIG.questionCount && attempts < 50) {
      const candidateWords = getRandomWords(10);

      for (const word of candidateWords) {
        if (generatedQuestions.length >= SESSION_CONFIG.questionCount) break;

        if (hasSentenceTemplates(word.id)) {
          const template = getRandomSentenceTemplate(word.id);
          if (!template) continue;

          const blankSentence = createBlankTemplate(template, word.id);
          const wrongChoices = pickFallbackDistractors(word, SESSION_CONFIG.choiceCount - 1)
            .map(w => w.term);

          const allChoices = shuffleChoices([word.term, ...wrongChoices]);

          generatedQuestions.push({
            id: `sentence-${Date.now()}-${generatedQuestions.length}`,
            type: 'sentence-to-word',
            word,
            prompt: blankSentence,
            choices: allChoices,
            correctAnswer: word.term,
            primarySubSkill: LOGIC_SUB_SKILLS.CAUSE_EFFECT,
            secondarySubSkill: word.secondarySkill,
            ageBand,
            difficulty: 'easy',
            learningStage: 'usage',
            source: 'built-in',
            languageCode: 'en',
            bloomLevel: bloomForGameType('sentence-to-word'),
          });
        }
      }
      attempts++;
    }

    // Fallback if not enough questions generated
    if (generatedQuestions.length < SESSION_CONFIG.questionCount) {
      toast.error('Not enough sentence templates available', {
        description: 'Some words don\'t have sentences yet.',
      });
    }

    setQuestions(generatedQuestions);
    setQuestionStartTime(Date.now());
  }, [ageBand, instructionLang, sessionKey, focusWordIds]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  const handleAnswerSelect = (answer: string) => {
    if (showFeedback) return;

    const currentQuestion = questions[currentIndex];
    const isCorrect = answer === currentQuestion.correctAnswer;
    const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000);

    setSelectedAnswer(answer);
    setShowFeedback(true);

    const result: QuestionResult = {
      questionId: currentQuestion.id,
      wordId: currentQuestion.word.id,
      isCorrect,
      qualityRank: isCorrect ? 0 : 3, // MODULE_BIBLE §7: 0 = best, 3 = needs practice
      timeSpent,
      learningStage: 'usage',
      primarySubSkill: currentQuestion.primarySubSkill,
      secondarySubSkill: currentQuestion.secondarySubSkill,
    };

    // Store the new result for use in finishGame
    const updatedResults = [...results, result];
    setResults(updatedResults);

    const timing = advance.schedule(isCorrect ? 0 : 3, () => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setQuestionStartTime(Date.now());
      } else {
        // Pass updated results to finishGame to avoid async state issue
        finishGame(updatedResults);
      }
    });

    if (isCorrect) {
      toast.success(tFeedback(0, ageBand, instructionLang), { duration: timing.toastMs });
    } else {
      toast.info(tFeedback(3, ageBand, instructionLang), {
        description: `"${currentQuestion.correctAnswer}" — ${currentQuestion.word.definition}`,
        duration: timing.toastMs,
      });
    }
  };

  const finishGame = (finalResults: QuestionResult[]) => {
    const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    const correctCount = finalResults.filter(r => r.isCorrect).length;
    const accuracy = Math.round((correctCount / finalResults.length) * 100);

    const skillProgress: Record<string, { correct: number; total: number }> = {};
    finalResults.forEach(r => {
      if (!skillProgress[r.primarySubSkill]) {
        skillProgress[r.primarySubSkill] = { correct: 0, total: 0 };
      }
      skillProgress[r.primarySubSkill].total++;
      if (r.isCorrect) {
        skillProgress[r.primarySubSkill].correct++;
      }
    });

    const wordsLearned = finalResults
      .filter(r => r.isCorrect)
      .map(r => r.wordId);

    const gameResults: LanguageGameResults = {
      sessionId: `sentence-${Date.now()}`,
      profileId,
      gameType: 'sentence-to-word',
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
  // The cloze sentence is the target language (gap → brief spoken pause); only
  // the meaning-hint fallback is read in the UI language.
  const { isBlocking, replay: replayPrompt } = usePromptTts(
    ageBand,
    clozeSentenceSegments(
      currentQuestion?.prompt ?? '',
      sessionKey?.language ?? instructionLang,
      instructionLang,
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
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-blue-600 mx-auto mb-4 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">{tUI('loading', normalizedUiLang)}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 pb-8">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-blue-600" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{tUI('fillTheBlank', normalizedUiLang)}</h1>
          </div>
          <Button
            variant="ghost"
            onClick={onExit}
            className="flex items-center gap-2"
          >
            <Home className="w-5 h-5" />
            <span className="hidden md:inline">Exit</span>
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600 font-medium">
            <span>{tUI('wordOf', normalizedUiLang)} {currentIndex + 1} / {questions.length}</span>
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
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-blue-100">
              {/* Instructions */}
              <div className="mb-6 text-center">
                <p className="text-sm md:text-base text-gray-500 font-medium">
                  {tUI('pickWordFits', instructionLang)}
                </p>
              </div>

              {/* Sentence with Blank */}
              <div className="mb-8 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border-2 border-blue-200">
                <p className="text-xl md:text-3xl font-bold text-gray-900 text-center leading-relaxed">
                  <ClozeText
                    prompt={currentQuestion.prompt}
                    reveal={showFeedback}
                    answer={currentQuestion.correctAnswer}
                    blankColor="bg-blue-300"
                  />
                </p>
                <div className="mt-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="lb-hear-prompt"
                    onClick={showFeedback ? replayAnswer : replayPrompt}
                    aria-label={tUI('hearAgain', normalizedUiLang)}
                    className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>{tUI('hearAgain', normalizedUiLang)}</span>
                  </Button>
                </div>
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
                        className={`w-full py-6 md:py-8 text-xl md:text-2xl font-bold transition-all ${
                          showResult
                            ? isCorrect
                              ? 'bg-green-100 border-green-500 text-green-700 shadow-lg'
                              : 'bg-amber-50 border-amber-400 text-amber-700'
                            : isSelected
                            ? 'bg-blue-100 border-blue-500 border-2'
                            : 'hover:bg-blue-50 hover:border-blue-300 border-2'
                        }`}
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showFeedback || isBlocking}
                      >
                        <span className="flex items-center justify-center gap-3">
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
                      : tUI('readSentenceCarefully', instructionLang)}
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
