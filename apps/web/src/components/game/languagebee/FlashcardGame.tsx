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
import { Sparkles, Star, ArrowRight, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { getRandomWords } from '@/data/languagebee/foundationWords';
import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import type {
  LanguageGameQuestion,
  QuestionResult,
  LanguageGameResults,
  AgeBand
} from '@pequemente/shared/types/languagebee';

interface FlashcardGameProps {
  profileId: string;
  ageBand: AgeBand;
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
}

export function FlashcardGame({
  profileId,
  ageBand = '8-10',
  onComplete,
  onExit
}: FlashcardGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [questions, setQuestions] = useState<LanguageGameQuestion[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [sessionStartTime] = useState(Date.now());
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());

  // Age 8-10 constraints (from LANGUAGE_AGE_RULES.md)
  const SESSION_CONFIG = {
    questionCount: 5,
    choiceCount: 3, // Working memory ≤4
    sessionMaxMinutes: 8,
  };

  const initializeGame = useCallback(() => {
    // Get random Tier-0 words (respects WORD_PRIORITY_INSTRUCTIONS.md)
    const selectedWords = getRandomWords(SESSION_CONFIG.questionCount);

    const generatedQuestions: LanguageGameQuestion[] = selectedWords.map((word, idx) => {
      // Generate wrong choices from other Tier-0 words
      const wrongChoices = getRandomWords(SESSION_CONFIG.choiceCount - 1, [word.id])
        .map(w => w.term);

      const allChoices = [word.term, ...wrongChoices]
        .sort(() => Math.random() - 0.5);

      return {
        id: `flashcard-${Date.now()}-${idx}`,
        type: 'flashcard',
        word,
        prompt: `What word means: "${word.definition}"?`,
        choices: allChoices,
        correctAnswer: word.term,
        primarySubSkill: word.primarySkill || LOGIC_SUB_SKILLS.CLASSIFICATION,
        secondarySubSkill: word.secondarySkill,
        ageBand,
        difficulty: 'easy',
        learningStage: 'recognition',
        source: 'built-in',
        languageCode: 'en',
      };
    });

    setQuestions(generatedQuestions);
    setQuestionStartTime(Date.now());
  }, [ageBand]);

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

    // Record result
    const result: QuestionResult = {
      questionId: currentQuestion.id,
      wordId: currentQuestion.word.id,
      isCorrect,
      timeSpent,
      learningStage: 'recognition',
      primarySubSkill: currentQuestion.primarySubSkill,
      secondarySubSkill: currentQuestion.secondarySubSkill,
    };

    // Store the new result for use in finishGame
    const updatedResults = [...results, result];
    setResults(updatedResults);

    // Growth mindset feedback (PEDAGOGY_REFERENCE.md - praise effort)
    if (isCorrect) {
      toast.success('Great thinking! 🌟', {
        description: 'You matched the word to its meaning!',
        duration: 2000,
      });
    } else {
      toast.info('Good try! 💪', {
        description: `"${currentQuestion.correctAnswer}" means: ${currentQuestion.word.definition}`,
        duration: 2500,
      });
    }

    // Auto-advance after feedback
    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        setCurrentIndex(currentIndex + 1);
        setSelectedAnswer(null);
        setShowFeedback(false);
        setQuestionStartTime(Date.now());
      } else {
        // Pass updated results to finishGame to avoid async state issue
        finishGame(updatedResults);
      }
    }, 2000);
  };

  const finishGame = (finalResults: QuestionResult[]) => {
    const totalTimeSpent = Math.floor((Date.now() - sessionStartTime) / 1000);
    const correctCount = finalResults.filter(r => r.isCorrect).length;
    const accuracy = Math.round((correctCount / finalResults.length) * 100);

    // Aggregate skill progress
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

    // Words that progressed toward mastery
    const wordsLearned = finalResults
      .filter(r => r.isCorrect)
      .map(r => r.wordId);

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

    // Celebrate completion
    toast.success('Amazing work! 🎉', {
      description: `You practiced ${finalResults.length} words!`,
      duration: 3000,
    });

    setTimeout(() => {
      onComplete(gameResults);
    }, 1000);
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const correctSoFar = results.filter(r => r.isCorrect).length;

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="text-center">
          <Sparkles className="w-16 h-16 text-purple-600 mx-auto mb-4 animate-pulse" />
          <p className="text-xl font-semibold text-gray-700">Loading words...</p>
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
            <span className="hidden md:inline">Exit</span>
          </Button>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600 font-medium">
            <span>Word {currentIndex + 1} of {questions.length}</span>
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
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-6 md:p-8 mb-6 bg-white shadow-xl border-2 border-purple-100">
              {/* Prompt */}
              <div className="mb-8 text-center">
                <p className="text-sm md:text-base text-gray-500 mb-3 font-medium">
                  What word means:
                </p>
                <h2 className="text-2xl md:text-4xl font-bold text-gray-900 leading-relaxed">
                  "{currentQuestion.word.definition}"
                </h2>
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
                              : 'bg-red-100 border-red-500 text-red-700'
                            : isSelected
                            ? 'bg-blue-100 border-blue-500 border-2'
                            : 'hover:bg-purple-50 hover:border-purple-300 border-2'
                        }`}
                        onClick={() => handleAnswerSelect(choice)}
                        disabled={showFeedback}
                      >
                        <span className="flex items-center justify-center gap-3">
                          {choice}
                          {showResult && isCorrect && (
                            <Star className="w-6 h-6 fill-current animate-bounce" />
                          )}
                        </span>
                      </Button>
                    </motion.div>
                  );
                })}
              </div>

              {/* Encouragement */}
              <div className="mt-6 text-center">
                <p className="text-base md:text-lg text-gray-600 italic font-medium">
                  {showFeedback
                    ? "Great job trying! 🌟"
                    : "Take your time and think! 💭"}
                </p>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Score Display (positive only) */}
        <div className="flex justify-center gap-6 text-lg md:text-xl font-bold">
          <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-2 rounded-full">
            <Star className="w-5 h-5 fill-current" />
            <span>{correctSoFar} Correct</span>
          </div>
          <div className="text-gray-400 flex items-center">•</div>
          <div className="flex items-center gap-2 text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
            <ArrowRight className="w-5 h-5" />
            <span>{results.length} Tried</span>
          </div>
        </div>
      </div>
    </div>
  );
}
