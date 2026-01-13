// filepath: src/components/game/clock-quest/ExpertMode.tsx
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Eye, EyeOff, Clock, Zap, Trophy, ArrowRight, HelpCircle, RotateCcw } from 'lucide-react';
import InteractiveClock from './InteractiveClock';
import { generateQuestions, CITIES } from './data';
import type { AgeTier, ClockMode, ClockQuestion } from './types';
import Confetti from '../Confetti';

interface ExpertModeProps {
  tier: AgeTier;
  onComplete: (score: number, correctCount: number) => void;
  onBack: () => void;
  playCorrect: () => void;
  playWrong: () => void;
  playVictory: () => void;
}

type ExpertChallengeType = 'analog-guess' | 'digital-guess' | 'roman-expert' | 'global-guess' | 'timed-read';

interface ExpertChallenge {
  type: ExpertChallengeType;
  time: { hour: number; minute: number; second?: number };
  displayDuration: number; // ms to show clock before hiding
  mode: ClockMode;
  correctAnswer: string;
  cityId?: string;
  utcTime?: string;
}

export function ExpertMode({
  tier,
  onComplete,
  onBack,
  playCorrect,
  playWrong,
  playVictory,
}: ExpertModeProps) {
  const [challenges] = useState<ExpertChallenge[]>(() => generateExpertChallenges(tier, 10));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [consecutiveCorrect, setConsecutiveCorrect] = useState(0);
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [difficulty, setDifficulty] = useState(1);
  const [showClock, setShowClock] = useState(true);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [phase, setPhase] = useState<'observe' | 'answer' | 'feedback'>('observe');

  const challenge = challenges[currentIndex];
  const city = challenge?.cityId ? CITIES.find(c => c.id === challenge.cityId) : null;

  // Auto-hide clock after display duration
  useEffect(() => {
    if (phase !== 'observe' || !challenge) return;

    const timer = setTimeout(() => {
      setShowClock(false);
      setPhase('answer');
    }, challenge.displayDuration);

    return () => clearTimeout(timer);
  }, [phase, challenge]);

  // Adaptive difficulty
  useEffect(() => {
    if (consecutiveCorrect >= 3) {
      setDifficulty(prev => Math.min(prev + 1, 5));
      setConsecutiveCorrect(0);
    }
  }, [consecutiveCorrect]);

  useEffect(() => {
    if (consecutiveWrong >= 2 && !showHint) {
      setShowHint(true);
    }
  }, [consecutiveWrong, showHint]);

  const handleSubmit = () => {
    if (!userInput.trim() || phase !== 'answer') return;

    const isCorrect = normalizeTimeAnswer(userInput) === normalizeTimeAnswer(challenge.correctAnswer);

    if (isCorrect) {
      playCorrect();
      const difficultyBonus = difficulty * 5;
      const streakBonus = streak >= 3 ? 15 : streak >= 2 ? 10 : 5;
      const pointsEarned = 20 + difficultyBonus + streakBonus;
      setScore(prev => prev + pointsEarned);
      setStreak(prev => prev + 1);
      setConsecutiveCorrect(prev => prev + 1);
      setConsecutiveWrong(0);
      setFeedback({ correct: true, message: `+${pointsEarned} points! The answer is ${challenge.correctAnswer}` });
    } else {
      playWrong();
      setStreak(0);
      setConsecutiveWrong(prev => prev + 1);
      setConsecutiveCorrect(0);
      setFeedback({ correct: false, message: `The correct answer was ${challenge.correctAnswer}` });
    }

    setPhase('feedback');
  };

  const handleNext = () => {
    if (currentIndex < challenges.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserInput('');
      setFeedback(null);
      setShowHint(false);
      setShowClock(true);
      setPhase('observe');
    } else {
      playVictory();
      setShowCelebration(true);
    }
  };

  const handleReveal = () => {
    setShowClock(true);
    setHintsUsed(prev => prev + 1);
  };

  const getHint = () => {
    const hour = challenge.time.hour % 12 || 12;
    const minute = challenge.time.minute;

    switch (challenge.type) {
      case 'analog-guess':
        return `The hour hand is pointing near ${hour}...`;
      case 'digital-guess':
        return `The time has ${minute} minutes...`;
      case 'roman-expert':
        return `Think about what Roman numeral the hour hand points to...`;
      case 'global-guess':
        return city ? `${city.name} is UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}` : '';
      default:
        return 'Look carefully at where the hands are pointing!';
    }
  };

  if (showCelebration) {
    const correctCount = challenges.length - consecutiveWrong;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center bg-white p-10 rounded-[3rem] shadow-2xl border-8 border-purple-400 max-w-lg w-full"
      >
        <Confetti />
        <div className="text-8xl mb-6">🧠</div>
        <h1 className="text-4xl font-black text-purple-900 mb-4 tracking-tight uppercase italic">
          Expert Complete!
        </h1>
        <p className="text-xl text-purple-700 mb-4 font-bold">
          You scored {score} points!
        </p>
        <div className="flex justify-center gap-4 mb-8">
          <div className="bg-purple-100 px-4 py-2 rounded-xl">
            <div className="text-2xl font-bold text-purple-700">{difficulty}</div>
            <div className="text-xs text-purple-600">Max Level</div>
          </div>
          <div className="bg-yellow-100 px-4 py-2 rounded-xl">
            <div className="text-2xl font-bold text-yellow-700">{streak}</div>
            <div className="text-xs text-yellow-600">Best Streak</div>
          </div>
        </div>
        <Button
          onClick={() => onComplete(score, correctCount)}
          className="w-full py-6 text-xl font-black rounded-3xl bg-purple-500 text-white hover:bg-purple-600 shadow-xl"
        >
          Finish Expert Mode!
        </Button>
      </motion.div>
    );
  }

  if (!challenge) return null;

  return (
    <div className="w-full max-w-lg space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <Button variant="ghost" onClick={onBack} className="text-sm">
          ← Back
        </Button>
        <div className="flex gap-2">
          <div className="bg-purple-100 px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
            <Zap className="h-4 w-4 text-purple-500" />
            <span className="font-bold text-purple-700">Lvl {difficulty}</span>
          </div>
          <div className="bg-white px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
            <span className="font-bold text-indigo-700">{score} pts</span>
          </div>
          <div className="bg-orange-100 px-3 py-1 rounded-full shadow-sm flex items-center gap-1">
            <span className="text-orange-500">🔥</span>
            <span className="font-bold text-orange-600">{streak}</span>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-gray-200 rounded-full h-2">
        <motion.div
          className="bg-purple-600 h-2 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / challenges.length) * 100}%` }}
        />
      </div>

      {/* Challenge Card */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-6 rounded-[2rem] shadow-xl text-center"
      >
        {/* Challenge Type Badge */}
        <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-bold mb-4">
          {challenge.type === 'analog-guess' && <><Eye className="h-4 w-4" /> Analog Guess</>}
          {challenge.type === 'digital-guess' && <><Clock className="h-4 w-4" /> Digital Guess</>}
          {challenge.type === 'roman-expert' && <><span>🏛️</span> Roman Expert</>}
          {challenge.type === 'global-guess' && <><span>🌍</span> Global Guess</>}
          {challenge.type === 'timed-read' && <><Zap className="h-4 w-4" /> Quick Read</>}
        </div>

        {/* Clock Display */}
        <div className="relative mb-6">
          <AnimatePresence mode="wait">
            {showClock ? (
              <motion.div
                key="clock"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <InteractiveClock
                  time={challenge.time}
                  mode={challenge.mode}
                  tier={tier}
                  size="md"
                  showNumbers={challenge.type !== 'roman-expert' || challenge.mode === 'roman'}
                  showSecondHand={tier === 'clever' || tier === 'master'}
                  showHourHandOnly={tier === 'baby'}
                />
                {phase === 'observe' && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-purple-500 text-white px-4 py-1 rounded-full text-sm font-bold animate-pulse">
                    Memorize this time!
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-64 bg-gray-100 rounded-full"
              >
                <EyeOff className="h-16 w-16 text-gray-400 mb-4" />
                <p className="text-gray-500 font-medium">Clock hidden!</p>
                <p className="text-gray-400 text-sm">What time was it?</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* City info for global guess */}
        {challenge.type === 'global-guess' && city && (
          <div className="bg-blue-50 p-3 rounded-xl mb-4">
            <p className="text-sm text-blue-800">
              <span className="text-xl">{city.emoji}</span> If it's {challenge.utcTime} UTC, what time is it in <strong>{city.name}</strong>?
            </p>
          </div>
        )}

        {/* Hint */}
        {showHint && phase === 'answer' && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-yellow-50 border border-yellow-200 p-3 rounded-xl mb-4 text-sm text-yellow-800"
          >
            💡 <strong>Hint:</strong> {getHint()}
          </motion.div>
        )}

        {/* Input Area */}
        {phase === 'answer' && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Enter time (e.g., 3:30)"
                className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl text-center text-xl font-mono focus:border-purple-400 focus:outline-none"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                autoFocus
              />
            </div>

            {/* Quick time buttons - generate based on challenge time */}
            <div className="flex flex-wrap gap-2 justify-center">
              {generateQuickOptions(challenge.time.hour, challenge.time.minute, tier).map((t) => (
                <button
                  key={t}
                  onClick={() => setUserInput(t)}
                  className="px-3 py-1 bg-gray-100 rounded-lg text-sm hover:bg-gray-200"
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleReveal}
                className="flex-1"
                disabled={showClock}
              >
                <Eye className="h-4 w-4 mr-2" /> Peek
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 bg-purple-600 hover:bg-purple-700"
                disabled={!userInput.trim()}
              >
                Submit
              </Button>
            </div>
          </div>
        )}

        {/* Feedback */}
        <AnimatePresence>
          {feedback && phase === 'feedback' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className={cn(
                'p-4 rounded-xl',
                feedback.correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800',
              )}>
                <p className="font-bold text-lg">{feedback.correct ? '✅ Correct!' : '❌ Not quite!'}</p>
                <p className="text-sm mt-1">{feedback.message}</p>
              </div>

              <Button
                onClick={handleNext}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {currentIndex < challenges.length - 1 ? (
                  <>Next Challenge <ArrowRight className="h-4 w-4 ml-2" /></>
                ) : (
                  <>Finish <Trophy className="h-4 w-4 ml-2" /></>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Difficulty indicator */}
      <div className="flex justify-center gap-1">
        {[1, 2, 3, 4, 5].map((level) => (
          <div
            key={level}
            className={cn(
              'w-8 h-2 rounded-full transition-all',
              level <= difficulty ? 'bg-purple-500' : 'bg-gray-200',
            )}
          />
        ))}
      </div>
    </div>
  );
}

// Helper functions
function generateExpertChallenges(tier: AgeTier, count: number): ExpertChallenge[] {
  const challenges: ExpertChallenge[] = [];
  const types: ExpertChallengeType[] = tier === 'master'
    ? ['analog-guess', 'digital-guess', 'roman-expert', 'global-guess']
    : tier === 'clever'
    ? ['analog-guess', 'digital-guess', 'roman-expert']
    : ['analog-guess', 'timed-read'];

  for (let i = 0; i < count; i++) {
    const type = types[i % types.length];
    const hour = Math.floor(Math.random() * 12) + 1;
    const minute = tier === 'baby' ? 0 : Math.floor(Math.random() * 12) * 5;
    const displayDuration = tier === 'baby' ? 5000 : tier === 'little' ? 4000 : 3000;

    let challenge: ExpertChallenge = {
      type,
      time: { hour, minute },
      displayDuration,
      mode: type === 'roman-expert' ? 'roman' : 'analog',
      correctAnswer: formatTimeAnswer(hour, minute),
    };

    if (type === 'global-guess' && tier === 'master') {
      const city = CITIES[Math.floor(Math.random() * CITIES.length)];
      const utcHour = Math.floor(Math.random() * 24);
      const localHour = (utcHour + city.utcOffset + 24) % 24;
      challenge = {
        ...challenge,
        cityId: city.id,
        utcTime: `${utcHour.toString().padStart(2, '0')}:00`,
        correctAnswer: `${localHour.toString().padStart(2, '0')}:00`,
        time: { hour: localHour, minute: 0 },
      };
    }

    challenges.push(challenge);
  }

  return challenges;
}

function formatTimeAnswer(hour: number, minute: number): string {
  return `${hour}:${minute.toString().padStart(2, '0')}`;
}

// Generate quick time options that include the correct answer plus distractors
function generateQuickOptions(hour: number, minute: number, tier: AgeTier): string[] {
  const correctAnswer = formatTimeAnswer(hour, minute);
  const options = new Set<string>();
  options.add(correctAnswer);

  // For baby/little tiers, only use o'clock times
  if (tier === 'baby' || tier === 'little') {
    // Add nearby hours as distractors
    const nearbyHours = [
      ((hour - 2 + 12 - 1) % 12) + 1,
      ((hour - 1 + 12 - 1) % 12) + 1,
      ((hour + 1 - 1) % 12) + 1,
      ((hour + 2 - 1) % 12) + 1,
    ];
    nearbyHours.forEach(h => {
      if (options.size < 5) {
        options.add(formatTimeAnswer(h, minute === 0 ? 0 : [0, 15, 30, 45][Math.floor(Math.random() * 4)]));
      }
    });
  } else {
    // For clever/master, include minute variations
    const minuteVariations = [0, 15, 30, 45];
    const hourVariations = [
      ((hour - 1 + 12 - 1) % 12) + 1,
      hour,
      ((hour + 1 - 1) % 12) + 1,
    ];

    hourVariations.forEach(h => {
      minuteVariations.forEach(m => {
        if (options.size < 6) {
          options.add(formatTimeAnswer(h, m));
        }
      });
    });
  }

  // Ensure we have exactly 5 options, shuffle them
  const optionsArray = [...options].slice(0, 5);

  // Shuffle the array
  for (let i = optionsArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [optionsArray[i], optionsArray[j]] = [optionsArray[j], optionsArray[i]];
  }

  return optionsArray;
}

function normalizeTimeAnswer(input: string): string {
  // Remove spaces, convert to lowercase
  const cleaned = input.trim().toLowerCase().replace(/\s+/g, '');

  // Handle various formats
  const match = cleaned.match(/^(\d{1,2}):?(\d{2})?(?:am|pm)?$/);
  if (match) {
    const hour = parseInt(match[1]);
    const minute = parseInt(match[2] || '0');
    return `${hour}:${minute.toString().padStart(2, '0')}`;
  }

  // Handle "X o'clock" format
  const oclockMatch = cleaned.match(/^(\d{1,2})o'?clock$/);
  if (oclockMatch) {
    return `${parseInt(oclockMatch[1])}:00`;
  }

  return cleaned;
}

export default ExpertMode;

