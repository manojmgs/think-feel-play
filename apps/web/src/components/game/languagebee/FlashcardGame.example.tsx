// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * EXAMPLE: Flashcard Game Component Template
 *
 * This is a REFERENCE IMPLEMENTATION showing how to build
 * a LanguageBee game component that follows all rules.
 *
 * Age: 8-10 (Concrete Operational)
 * Primary Skill: LOGIC_CLASSIFICATION
 * Learning Stage: Recognition (word ↔ meaning)
 * Word Set: Tier-0 Foundation Vocabulary
 *
 * Pedagogy Constraints:
 * - No time pressure
 * - No negative scoring
 * - Process praise only
 * - Failure never blocks progress
 * - Mastery: 3 exposures, 2 correct, 1 sentence usage
 *
 * Mobile Design:
 * - One-hand tap navigation
 * - Large touch targets
 * - Instant visual feedback
 * - Session: 5-8 minutes, 4-6 words
 *
 * @see doc/languagebee/WORD_PRIORITY_INSTRUCTIONS.md
 * @see doc/languagebee/LANGUAGE_GAME_TEMPLATE.md
 * @see doc/languagebee/Language_Games_Final_PRD.md
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';

import { TIER_0_WORDS, getRandomWords, type FoundationWord } from '@/data/languagebee/foundationWords';
import { LOGIC_SUB_SKILLS } from '@/config/skillsConfig';
import type {
  LanguageGameQuestion,
  QuestionResult,
  LanguageGameResults,
  LearningStage
} from '@pequemente/shared/types/languagebee';

interface FlashcardGameProps {
  profileId: string;
  ageBand: '8-10';
  onComplete: (results: LanguageGameResults) => void;
  onExit: () => void;
}

/**
 * Flashcard Game Component
 *
 * Recognition Stage: Child sees definition, picks correct word
 * No time limit, celebrates effort, tracks mastery
 */
export function FlashcardGame({
  profileId,
  ageBand,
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

  // Age 8-10 constraints
  const SESSION_CONFIG = {
    questionCount: 5, // 4-6 range
    choiceCount: 3, // Working memory ≤4
    sessionMaxMinutes: 8,
  };

  // Initialize game with Tier-0 words
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = () => {
    // Get 5 random Tier-0 words (respects word priority)
    const selectedWords = getRandomWords(SESSION_CONFIG.questionCount);

    // Generate questions (Recognition stage)
    const generatedQuestions: LanguageGameQuestion[] = selectedWords.map((word, idx) => {
      // Get wrong choices from other Tier-0 words
      const wrongChoices = getRandomWords(SESSION_CONFIG.choiceCount - 1, [word.id])
        .map(w => w.term);

      const allChoices = [word.term, ...wrongChoices].sort(() => Math.random() - 0.5);

      return {
        id: `flashcard-${idx}`,
        type: 'flashcard',
        word,
        prompt: `What word means: "${word.definition}"?`,
        choices: allChoices,
        correctAnswer: word.term,
        primarySubSkill: LOGIC_SUB_SKILLS.CLASSIFICATION,
        ageBand: '8-10',
        difficulty: 'easy',
        learningStage: 'recognition' as LearningStage,
        source: 'built-in',
        languageCode: 'en',
      };
    });

    setQuestions(generatedQuestions);
    setQuestionStartTime(Date.now());
  };

  const handleAnswerSelect = (answer: string) => {
    if (showFeedback) return; // Prevent multiple selections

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
      qualityRank: isCorrect ? 0 : 3, // MODULE_BIBLE §7: 0 = best, 3 = needs practice
      timeSpent,
      learningStage: 'recognition',
      primarySubSkill: currentQuestion.primarySubSkill,
    };

    // Store updated results for use in finishGame
    const updatedResults = [...results, result];
    setResults(updatedResults);

    // Growth mindset feedback (praise effort, not trait)
    if (isCorrect) {
      toast.success('Great thinking! 🌟', {
        description: 'You matched the word to its meaning!',
      });
    } else {
      toast.info('Good try! 💪', {
        description: `The word "${currentQuestion.correctAnswer}" means: ${currentQuestion.word.definition}`,
      });
    }

    // Auto-advance after 2 seconds
    setTimeout(() => {
      handleNext(updatedResults);
    }, 2000);
  };

  const handleNext = (currentResults: QuestionResult[]) => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setQuestionStartTime(Date.now());
    } else {
      finishGame(currentResults);
    }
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

    // Determine words that may have reached mastery (simplified)
    // In real implementation, check against WordMastery records
    const wordsLearned = finalResults
      .filter(r => r.isCorrect)
      .map(r => r.wordId);

    const gameResults: LanguageGameResults = {
      sessionId: `session-${Date.now()}`,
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

    onComplete(gameResults);
  };

  const currentQuestion = questions[currentIndex];
  const progress = ((currentIndex + 1) / questions.length) * 100;

  if (!currentQuestion) {
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-lg">Loading words...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 p-4">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600" />
            <h1 className="text-2xl font-bold text-gray-900">Word Match</h1>
          </div>
          <Button variant="ghost" onClick={onExit}>
            Exit
          </Button>
        </div>

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm text-gray-600">
            <span>Word {currentIndex + 1} of {questions.length}</span>
            <span>{Math.floor((currentIndex / questions.length) * 100)}% Complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Question Card */}
      <div className="max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-8 mb-6 bg-white shadow-lg">
              {/* Prompt */}
              <div className="mb-8 text-center">
                <p className="text-sm text-gray-500 mb-2">What word means:</p>
                <h2 className="text-3xl font-bold text-gray-900">
                  "{currentQuestion.word.definition}"
                </h2>
              </div>

              {/* Choices */}
              <div className="space-y-3">
                {currentQuestion.choices?.map((choice, idx) => {
                  const isSelected = selectedAnswer === choice;
                  const isCorrect = choice === currentQuestion.correctAnswer;
                  const showResult = showFeedback && isSelected;

                  return (
                    <Button
                      key={idx}
                      variant="outline"
                      size="lg"
                      className={`w-full py-6 text-xl font-semibold transition-all ${
                        showResult
                          ? isCorrect
                            ? 'bg-green-100 border-green-500 text-green-700'
                            : 'bg-red-100 border-red-500 text-red-700'
                          : isSelected
                          ? 'bg-blue-100 border-blue-500'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => handleAnswerSelect(choice)}
                      disabled={showFeedback}
                    >
                      {choice}
                      {showResult && isCorrect && (
                        <Star className="ml-2 w-5 h-5 fill-current" />
                      )}
                    </Button>
                  );
                })}
              </div>

              {/* Encouragement (always visible) */}
              <div className="mt-6 text-center">
                <p className="text-gray-600 italic">
                  {showFeedback
                    ? "Great job trying! 🌟"
                    : "Take your time and think! 💭"}
                </p>
              </div>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Score Display (simple, positive) */}
        <div className="flex justify-center gap-4 text-lg font-semibold">
          <div className="flex items-center gap-2 text-green-600">
            <Star className="w-5 h-5" />
            <span>{results.filter(r => r.isCorrect).length} Correct</span>
          </div>
          <div className="text-gray-400">•</div>
          <div className="flex items-center gap-2 text-blue-600">
            <ArrowRight className="w-5 h-5" />
            <span>{results.length} Tried</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * IMPLEMENTATION NOTES:
 *
 * ✅ Uses only Tier-0 foundation words
 * ✅ Follows Recognition learning stage
 * ✅ Maps to LOGIC_CLASSIFICATION skill
 * ✅ Respects age 8 constraints (≤4 working memory items)
 * ✅ No time pressure
 * ✅ No negative scoring (shows "tried" not "wrong")
 * ✅ Growth mindset feedback (praises effort)
 * ✅ Mobile-first design (large tap targets)
 * ✅ Session length: ~5 minutes (5 questions @ ~1 min each)
 * ✅ Failure doesn't block progress
 * ✅ Visual feedback (colors, icons)
 * ✅ Auto-advances after feedback
 *
 * PHASE 2 INTEGRATION TODO:
 * - Connect to QuestionPriorityService for word selection
 * - Load WordMastery records to skip mastered words
 * - Save results to database via API
 * - Emit mastery signals for analytics
 * - Add voice/audio support
 * - Add parent-provided word support
 */
