// @languagebee-mode
// Enforces: WORD_PRIORITY_INSTRUCTIONS.md, LANGUAGE_AGE_RULES.md, LANGUAGE_SKILL_MAP.md

/**
 * LanguageBee Results Screen
 *
 * Shows session results in a positive, encouraging way
 * Celebrates effort and progress (growth mindset)
 * No negative scoring or comparison
 *
 * Reusable across all LanguageBee games
 *
 * @see doc/PEDAGOGY_REFERENCE.md - Growth Mindset
 */

import { motion } from 'framer-motion';
import { Star, Sparkles, Trophy, ArrowRight, Home, RotateCcw, Sprout } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

import type { LanguageGameResults } from '@pequemente/shared/types/languagebee';
import { tUI } from './i18n/i18n';
import type { LanguageBeeReviewWord } from './engine/reviewWords';

interface LanguageBeeResultsProps {
  results: LanguageGameResults;
  gameName: string;
  reviewWords?: readonly LanguageBeeReviewWord[];
  uiLang?: string;
  /** Open plants the child can tend right now (Mistake Garden). */
  openPlantCount?: number;
  /** Open the session-end garden. Shown only when openPlantCount > 0. */
  onTendGarden?: () => void;
  onPlayAgain: () => void;
  onChooseGame: () => void;
  onExit: () => void;
}

export function LanguageBeeResults({
  results,
  gameName,
  reviewWords = [],
  uiLang = 'en',
  openPlantCount = 0,
  onTendGarden,
  onPlayAgain,
  onChooseGame,
  onExit,
}: LanguageBeeResultsProps) {
  const {
    totalQuestions,
    correctAnswers,
    accuracyPercent,
    wordsLearned: _wordsLearned, // Not used in display but kept for future
    totalTimeSpent,
  } = results;

  const minutes = Math.floor(totalTimeSpent / 60);
  const seconds = totalTimeSpent % 60;

  // Positive message based on performance (all encouraging)
  const getMessage = () => {
    if (accuracyPercent >= 90) return "🌟 Amazing! You're a word master!";
    if (accuracyPercent >= 70) return "🎉 Great work! You're learning so much!";
    if (accuracyPercent >= 50) return "💪 Good effort! You're getting better!";
    return "🌱 Great start! Every try helps you learn!";
  };

  const getEncouragement = () => {
    if (accuracyPercent >= 90) return "You really know these words well!";
    if (accuracyPercent >= 70) return "Keep practicing and you'll be a pro!";
    if (accuracyPercent >= 50) return "You're making great progress!";
    return "Remember, learning takes practice. You're doing great!";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-4 pb-8 flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-2xl"
      >
        <Card className="bg-white/90 backdrop-blur border-4 border-purple-200 shadow-2xl">
          <CardContent className="p-8">
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="mb-4"
              >
                <Trophy className="w-24 h-24 text-yellow-500 mx-auto fill-current drop-shadow-lg" />
              </motion.div>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                {getMessage()}
              </h1>
              <p className="text-lg text-gray-600">
                {getEncouragement()}
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {/* Correct Answers */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200"
              >
                <Star className="w-10 h-10 text-green-600 mx-auto mb-2 fill-current" />
                <div className="text-4xl font-bold text-green-700">{correctAnswers}</div>
                <div className="text-sm text-green-600 font-medium">Correct!</div>
              </motion.div>

              {/* Total Questions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200"
              >
                <Sparkles className="w-10 h-10 text-blue-600 mx-auto mb-2" />
                <div className="text-4xl font-bold text-blue-700">{totalQuestions}</div>
                <div className="text-sm text-blue-600 font-medium">Tried</div>
              </motion.div>

              {/* Words Learned */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border-2 border-purple-200 col-span-2 md:col-span-1"
              >
                <Trophy className="w-10 h-10 text-purple-600 mx-auto mb-2" />
                <div className="text-4xl font-bold text-purple-700">{totalQuestions}</div>
                <div className="text-sm text-purple-600 font-medium">Words Practiced</div>
              </motion.div>
            </div>

            {/* Progress Bar */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mb-8"
            >
              <div className="flex justify-between text-sm text-gray-600 font-medium mb-2">
                <span>Your Score</span>
                <span>{accuracyPercent}%</span>
              </div>
              <Progress
                value={accuracyPercent}
                className="h-4"
              />
              <p className="text-xs text-gray-500 mt-2 text-center italic">
                Time spent learning: {minutes > 0 && `${minutes}m `}{seconds}s
              </p>
            </motion.div>

            {/* Celebration Message */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="bg-gradient-to-r from-purple-100 to-pink-100 p-6 rounded-xl border-2 border-purple-200 mb-8"
            >
              <p className="text-center text-lg font-semibold text-gray-800">
                Every word you practice makes you smarter! 🧠✨
              </p>
              <p className="text-center text-sm text-gray-600 mt-2">
                Keep playing to become a word master!
              </p>
            </motion.div>

            {reviewWords.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.75 }}
                className="bg-blue-50 p-5 rounded-xl border-2 border-blue-100 mb-8"
              >
                <h2 className="text-base font-bold text-blue-900 mb-2">
                  {tUI('wordsToRevisit', uiLang)}
                </h2>
                <div className="flex flex-wrap gap-2 mb-2">
                  {reviewWords.slice(0, 5).map((item) => (
                    <span
                      key={item.wordId}
                      className="px-3 py-1.5 rounded-full bg-white border border-blue-200 text-sm font-semibold text-blue-800"
                    >
                      {item.word}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-blue-700">
                  {tUI('revisitWordsHint', uiLang)}
                </p>
              </motion.div>
            )}

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="space-y-3"
            >
              {openPlantCount > 0 && onTendGarden && (
                <Button
                  onClick={onTendGarden}
                  size="lg"
                  className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-lg py-6"
                >
                  <Sprout className="w-5 h-5 mr-2" />
                  {tUI('gardenTendCta', uiLang)}
                </Button>
              )}

              <Button
                onClick={onPlayAgain}
                size="lg"
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-lg py-6"
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Play {gameName} Again!
              </Button>

              <Button
                onClick={onChooseGame}
                size="lg"
                variant="outline"
                className="w-full border-2 border-purple-300 hover:bg-purple-50 text-lg py-6"
              >
                <ArrowRight className="w-5 h-5 mr-2" />
                Try Another Game
              </Button>

              <Button
                onClick={onExit}
                size="lg"
                variant="ghost"
                className="w-full hover:bg-gray-100 text-lg py-6"
              >
                <Home className="w-5 h-5 mr-2" />
                Back to Main Menu
              </Button>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
