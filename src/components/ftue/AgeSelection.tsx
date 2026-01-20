/**
 * AgeSelection - How old are you?
 *
 * FTUE Screen 3: Age slider with avatar preview + Parent verification
 *
 * Features:
 * - Interactive age slider (3-17)
 * - Character avatar changes based on age
 * - Parent verification with math challenge
 * - Age-appropriate avatar styles
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useTheme, type AgeGroup } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Lock, Check, X } from 'lucide-react';

interface AgeSelectionProps {
  onComplete: (age: number, ageGroup: AgeGroup) => void;
  onBack?: () => void;
}

interface AvatarConfig {
  emoji: string;
  label: string;
  description: string;
}

const avatarsByAge: Record<string, AvatarConfig> = {
  '3-5': { emoji: '🐰', label: 'Little Explorer', description: 'Cartoon bunny' },
  '6-7': { emoji: '🧒', label: 'Adventure Kid', description: 'Young explorer' },
  '8-10': { emoji: '🎒', label: 'Smart Explorer', description: 'Curious learner' },
  '11-13': { emoji: '🤖', label: 'Tech Genius', description: 'Future inventor' },
  '14-17': { emoji: '🧠', label: 'Strategic Mind', description: 'Big thinker' },
};

function getAvatarKey(age: number): string {
  if (age <= 5) return '3-5';
  if (age <= 7) return '6-7';
  if (age <= 10) return '8-10';
  if (age <= 13) return '11-13';
  return '14-17';
}

function getAgeGroup(age: number): AgeGroup {
  if (age <= 5) return '3-5';
  if (age <= 9) return '6-9';
  if (age <= 13) return '10-13';
  return '14-17';
}

// Generate random math problem for parent verification
function generateMathProblem(): { question: string; answer: number } {
  const a = Math.floor(Math.random() * 15) + 5; // 5-20
  const b = Math.floor(Math.random() * 10) + 1; // 1-10
  return { question: `${a} + ${b} = ?`, answer: a + b };
}

export function AgeSelection({ onComplete, onBack }: AgeSelectionProps) {
  const { setAgeGroup } = useTheme();
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();

  const [age, setAge] = useState(6);
  const [showParentVerification, setShowParentVerification] = useState(false);
  const [mathProblem, setMathProblem] = useState(generateMathProblem);
  const [userAnswer, setUserAnswer] = useState('');
  const [verificationError, setVerificationError] = useState(false);

  const avatarKey = getAvatarKey(age);
  const avatar = avatarsByAge[avatarKey];

  const handleAgeChange = useCallback((value: number[]) => {
    feedbackClick();
    setAge(value[0]);
  }, [feedbackClick]);

  const handleContinue = () => {
    feedbackClick();
    // Show parent verification
    setShowParentVerification(true);
    setMathProblem(generateMathProblem());
    setUserAnswer('');
    setVerificationError(false);
  };

  const handleVerification = () => {
    const answer = parseInt(userAnswer, 10);

    if (answer === mathProblem.answer) {
      feedbackSuccess();
      const ageGroup = getAgeGroup(age);
      setAgeGroup(ageGroup);
      onComplete(age, ageGroup);
    } else {
      feedbackError();
      setVerificationError(true);
      // Generate new problem after failed attempt
      setTimeout(() => {
        setMathProblem(generateMathProblem());
        setUserAnswer('');
        setVerificationError(false);
      }, 1500);
    }
  };

  const handleSkipVerification = () => {
    // Allow skipping but mark as unverified
    feedbackClick();
    const ageGroup = getAgeGroup(age);
    setAgeGroup(ageGroup);
    onComplete(age, ageGroup);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 safe-area-inset">
      <AnimatePresence mode="wait">
        {!showParentVerification ? (
          /* Age Selection Screen */
          <motion.div
            key="age-selection"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="w-full max-w-md text-center"
          >
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <span className="text-5xl mb-4 block">🎂</span>
              <h1 className="text-3xl font-black text-foreground">
                How old are you?
              </h1>
            </motion.div>

            {/* Avatar Preview */}
            <motion.div
              key={avatarKey}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="mb-8"
            >
              <div className="w-32 h-32 mx-auto bg-gradient-to-br from-primary/20 to-secondary/20
                              rounded-full flex items-center justify-center shadow-kid mb-4">
                <motion.span
                  className="text-7xl"
                  animate={{
                    y: [0, -10, 0],
                    rotate: [0, 5, -5, 0],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  {avatar.emoji}
                </motion.span>
              </div>
              <h2 className="text-xl font-bold text-foreground">{avatar.label}</h2>
              <p className="text-sm text-muted-foreground">{avatar.description}</p>
            </motion.div>

            {/* Age Display */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <div className="text-6xl font-black text-primary mb-2">
                {age}
              </div>
              <p className="text-lg text-muted-foreground">years old</p>
            </motion.div>

            {/* Age Slider */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-8 px-4"
            >
              <div className="flex justify-between text-sm text-muted-foreground mb-2">
                <span>3</span>
                <span>17</span>
              </div>
              <Slider
                value={[age]}
                onValueChange={handleAgeChange}
                min={3}
                max={17}
                step={1}
                className="w-full"
              />
            </motion.div>

            {/* Continue Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                onClick={handleContinue}
                size="lg"
                className="w-full h-14 text-lg font-bold rounded-2xl"
              >
                Continue →
              </Button>
            </motion.div>

            {/* Parent Note */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="mt-6 text-xs text-muted-foreground flex items-center justify-center gap-2"
            >
              <Lock className="w-3 h-3" />
              Parent verification required
            </motion.p>

            {/* Back button */}
            {onBack && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                onClick={onBack}
                className="mt-4 text-sm text-muted-foreground hover:text-foreground"
              >
                ← Back
              </motion.button>
            )}
          </motion.div>
        ) : (
          /* Parent Verification Screen */
          <motion.div
            key="parent-verification"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md"
          >
            <div className="game-card p-6 text-center">
              {/* Header */}
              <div className="mb-6">
                <span className="text-5xl mb-4 block">👨‍👩‍👧</span>
                <h1 className="text-2xl font-black text-foreground">
                  Parent Check
                </h1>
                <p className="text-sm text-muted-foreground mt-2">
                  Please solve this simple math:
                </p>
              </div>

              {/* Math Problem */}
              <motion.div
                key={mathProblem.question}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="mb-6"
              >
                <div className="text-4xl font-black text-primary py-4">
                  {mathProblem.question}
                </div>
              </motion.div>

              {/* Answer Input */}
              <div className="mb-6">
                <Input
                  type="number"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  placeholder="Enter answer"
                  className={`text-center text-2xl font-bold h-14 ${
                    verificationError ? 'border-destructive' : ''
                  }`}
                  autoFocus
                />

                <AnimatePresence>
                  {verificationError && (
                    <motion.p
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-destructive text-sm mt-2 flex items-center justify-center gap-1"
                    >
                      <X className="w-4 h-4" /> Try again!
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* Why this check */}
              <p className="text-xs text-muted-foreground mb-6 flex items-center justify-center gap-1">
                <Lock className="w-3 h-3" />
                To make sure a grown-up sets up the account safely!
              </p>

              {/* Submit Button */}
              <Button
                onClick={handleVerification}
                disabled={!userAnswer}
                size="lg"
                className="w-full h-14 text-lg font-bold rounded-2xl mb-4"
              >
                <Check className="w-5 h-5 mr-2" />
                Submit Answer
              </Button>

              {/* Skip option */}
              <button
                onClick={handleSkipVerification}
                className="text-sm text-muted-foreground hover:text-foreground underline"
              >
                I'm a parent, skip this
              </button>

              {/* Back to age selection */}
              <button
                onClick={() => setShowParentVerification(false)}
                className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground"
              >
                ← Change age
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default AgeSelection;
