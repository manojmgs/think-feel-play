// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * Emotion Matching Game - LanguageBee Module
 *
 * Age: 8-10 (Concrete Operational)
 * Primary Skill: EQ_EMOTION_AWARENESS
 * Learning Stage: Recognition (emotion ↔ scenario)
 * Word Set: Tier-0 Emotion Vocabulary
 *
 * Pedagogy:
 * - Match emotion words to real-life scenarios
 * - Visual learning with emojis
 * - Builds emotional intelligence
 * - No time pressure
 * - Growth mindset feedback
 * - Safe space to explore feelings
 *
 * Mobile Design:
 * - Large emoji buttons
 * - Colorful, engaging UI
 * - One-tap selection
 * - Session: 5 emotions, ~5-6 minutes
 *
 * @see doc/languagebee/LANGUAGE_AGE_RULES.md
 * @see doc/AGE_COGNITIVE_PROFILES.md (Age 8: Emotion understanding)
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Home, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { getRandomEmotionWords } from '@/data/languagebee/emotionScenarios';
import { EQ_SUB_SKILLS } from '@/config/skillsConfig';
import { bloomForGameType } from './engine/bloom';
import { usePromptTts } from './hooks/usePromptTts';
import { useRevealTts } from './hooks/useRevealTts';
import { singleLangSegments } from './engine/promptSpeech';
import { getWordsByTarget, getDistractorsForWord } from './data/words';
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
import type { LangWord, LanguageSessionKey, WordTopic } from './types/languageBeeLanguage';

const EMOTION_PRACTICE_TOPICS: readonly WordTopic[] = ['feelings', 'relationships', 'identity', 'health'];

function selectEmotionPracticeWords(sessionKey: LanguageSessionKey, count: number): LangWord[] {
  const topicWords = EMOTION_PRACTICE_TOPICS.flatMap((topic) =>
    getWordsByTarget(sessionKey.language, sessionKey.cefrLevel, sessionKey.ageBand, topic),
  );
  const levelWords = getWordsByTarget(sessionKey.language, sessionKey.cefrLevel, sessionKey.ageBand);
  const pool = topicWords.length >= count ? topicWords : levelWords;
  return [...pool].sort(() => Math.random() - 0.5).slice(0, Math.min(count, pool.length));
}

interface EmotionMatchingGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
  sessionKey?: LanguageSessionKey;
  uiLang?: string;
}

export function EmotionMatchingGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit,
  sessionKey,
  uiLang = 'en',
}: EmotionMatchingGameProps) {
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
    sessionMaxMinutes: 6,
  };

  const initializeGame = useCallback(() => {
    if (sessionKey) {
      const langWords = selectEmotionPracticeWords(sessionKey, SESSION_CONFIG.questionCount);
      const generatedQuestions = langWords.map((langWord, idx): LanguageGameQuestion => {
        // Word/emoji → meaning recognition (distinct from Meaning→Word recall).
        const distractors = getDistractorsForWord(langWord, SESSION_CONFIG.choiceCount - 1);
        const correctMeaning = tField(langWord.target.definition, instructionLang);
        const wrongMeanings = distractors
          .map((word) => tField(word.target.definition, instructionLang))
          .filter((meaning) => meaning !== correctMeaning);
        const allChoices = [correctMeaning, ...wrongMeanings].sort(() => Math.random() - 0.5);
        const promptWord = `${langWord.emoji ?? ''} ${langWord.target.word}`.trim();
        return {
          id: `emotion-${Date.now()}-${idx}`,
          type: 'emotion-matching',
          word: {
            id: langWord.id,
            term: langWord.target.word,
            definition: correctMeaning,
            category: 'emotion',
            primarySkill: EQ_SUB_SKILLS.EMOTION_AWARENESS,
          },
          prompt: `${tUI('whatDoesThisMean', instructionLang)} ${promptWord}`,
          choices: allChoices,
          correctAnswer: correctMeaning,
          primarySubSkill: EQ_SUB_SKILLS.EMOTION_AWARENESS,
          ageBand,
          difficulty: 'easy',
          learningStage: 'recognition',
          source: 'built-in',
          languageCode: langWord.language,
          bloomLevel: bloomForGameType('emotion-matching'),
        };
      });

      setQuestions(generatedQuestions);
      setQuestionStartTime(Date.now());
      return;
    }

    const selectedEmotions = getRandomEmotionWords(SESSION_CONFIG.questionCount);

    const generatedQuestions: LanguageGameQuestion[] = selectedEmotions.map((emotion, idx) => {
      // Pick a random scenario for this emotion
      const randomScenario = emotion.scenarios[Math.floor(Math.random() * emotion.scenarios.length)];

      // Get wrong emotion choices (other emotions)
      const allEmotions = getRandomEmotionWords(SESSION_CONFIG.questionCount + 2);
      const wrongChoices = allEmotions
        .filter(e => e.emotionWord !== emotion.emotionWord)
        .slice(0, SESSION_CONFIG.choiceCount - 1)
        .map(e => `${e.emoji} ${e.emotionWord}`);

      const correctChoice = `${emotion.emoji} ${emotion.emotionWord}`;
      const allChoices = [correctChoice, ...wrongChoices]
        .sort(() => Math.random() - 0.5);

      return {
        id: `emotion-${Date.now()}-${idx}`,
        type: 'emotion-matching',
        word: {
          id: emotion.emotionWord,
          term: emotion.emotionWord,
          definition: `Feeling ${emotion.emotionWord}`,
          category: 'emotion',
          primarySkill: EQ_SUB_SKILLS.EMOTION_AWARENESS,
          languageCode: 'en',
          tier: 0,
        },
        prompt: randomScenario,
        choices: allChoices,
        correctAnswer: correctChoice,
        primarySubSkill: EQ_SUB_SKILLS.EMOTION_AWARENESS,
        secondarySubSkill: undefined,
        ageBand,
        difficulty: 'easy',
        learningStage: 'recognition',
        source: 'built-in',
        languageCode: 'en',
        bloomLevel: bloomForGameType('emotion-matching'),
      };
    });

    setQuestions(generatedQuestions);
    setQuestionStartTime(Date.now());
  }, [ageBand, instructionLang, sessionKey]);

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
      learningStage: 'recognition',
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

    // Growth mindset feedback with emotion support
    if (sessionKey) {
      const feedback = isCorrect ? tFeedback(0, ageBand, instructionLang) : tFeedback(3, ageBand, instructionLang);
      const id = toast[isCorrect ? 'success' : 'info'](feedback, {
        description: `"${currentQuestion.correctAnswer}" — ${currentQuestion.word.definition}`,
        duration: timing.toastMs,
        closeButton: !isCorrect,
      });
      advance.trackToast(id);
    } else if (isCorrect) {
        const id = toast.success('You understand feelings! 💖', {
          description: 'Great emotional awareness!',
          duration: timing.toastMs,
        });
        advance.trackToast(id);
      } else {
        const correctEmotion = currentQuestion.correctAnswer.split(' ')[1];
        const id = toast.info('Good try! 💪', {
          description: `That situation shows "${correctEmotion}". It's okay to learn about feelings!`,
          duration: timing.toastMs,
          closeButton: true,
        });
        advance.trackToast(id);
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
      sessionId: `emotion-${Date.now()}`,
      profileId,
      gameType: 'emotion-matching',
      totalQuestions: finalResults.length,
      correctAnswers: correctCount,
      accuracyPercent: accuracy,
      totalTimeSpent,
      wordsLearned,
      skillProgress,
      questionResults: finalResults,
      completedAt: new Date(),
    };

    toast.success('Wonderful! 🌟', {
      description: sessionKey
        ? `${finalResults.length} ${tUI('wordspracticed', instructionLang)}`
        : `You explored ${finalResults.length} emotions!`,
      duration: 3000,
    });

    setTimeout(() => {
      onComplete(gameResults);
    }, 1000);
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const isCefrWordPractice = Boolean(sessionKey);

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
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-pink-50 to-purple-50">
        <div className="text-center">
          <Heart className="w-16 h-16 text-pink-600 mx-auto mb-4 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">Loading emotions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 p-4 pb-8">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6 pt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Heart className="w-7 h-7 text-pink-600" />
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              {isCefrWordPractice ? tUI('wordClues', normalizedUiLang) : 'Emotion Match'}
            </h1>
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
            <span>
              {isCefrWordPractice ? tUI('wordOf', normalizedUiLang) : 'Emotion'} {currentIndex + 1} of {questions.length}
            </span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>
      </div>

      {/* Question Card */}
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-pink-100">
              {/* Instructions */}
              <div className="mb-6 text-center">
                <p className="text-sm md:text-base text-gray-500 mb-2 font-medium">
                  {isCefrWordPractice ? tUI('wordCluePrompt', instructionLang) : 'How would you feel in this situation?'}
                </p>
              </div>

              {/* Scenario */}
              <div className="mb-8 p-6 bg-gradient-to-r from-pink-50 to-purple-50 rounded-xl border-2 border-pink-200">
                <p className="text-xl md:text-3xl font-bold text-gray-900 text-center leading-relaxed">
                  {currentQuestion.prompt}
                </p>
                <div className="mt-3 text-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid="lb-hear-prompt"
                    onClick={showFeedback ? replayAnswer : replayPrompt}
                    aria-label={tUI('hearAgain', normalizedUiLang)}
                    className="inline-flex items-center gap-2 text-pink-600 hover:text-pink-700"
                  >
                    <Volume2 className="w-5 h-5" />
                    <span>{tUI('hearAgain', normalizedUiLang)}</span>
                  </Button>
                </div>
              </div>

              {/* Emotion Choices */}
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
                        className={`w-full h-auto min-h-[3.5rem] whitespace-normal break-words px-4 md:px-8 py-4 md:py-8 text-base sm:text-xl md:text-2xl font-bold leading-snug transition-all ${
                          showResult
                            ? isCorrect
                              ? 'bg-green-100 border-green-500 text-green-700 shadow-lg'
                              : 'bg-red-100 border-red-500 text-red-700'
                            : isSelected
                            ? 'bg-pink-100 border-pink-500 border-2 text-pink-900'
                            : 'bg-white text-gray-800 hover:bg-pink-50 hover:text-pink-900 hover:border-pink-300 border-2'
                        }`}
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showFeedback || isBlocking}
                      >
                        <span className="flex w-full items-center justify-center gap-3 text-center">
                          {choice}
                          {showResult && isCorrect && (
                            <Heart className="w-6 h-6 shrink-0 fill-current animate-bounce" />
                          )}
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
                    {isCefrWordPractice
                      ? showFeedback ? tUI('encourageAfterFeedback', instructionLang) : tUI('encourageThinking', instructionLang)
                      : showFeedback ? "Understanding feelings is important! 💖" : "Think about how this would make you feel 🤔"}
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
