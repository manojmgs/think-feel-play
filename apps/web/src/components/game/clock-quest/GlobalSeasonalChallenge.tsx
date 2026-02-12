// filepath: src/components/game/clock-quest/GlobalSeasonalChallenge.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Globe, MapPin, Sun, Snowflake, ArrowRight, Star, Trophy, HelpCircle, Map } from 'lucide-react';
import { CITIES, generateSeasonalChallenges } from './data';
import type { Season, SeasonalChallenge, CityTimeZone } from './types';
import Confetti from '../Confetti';
import WorldMap from './WorldMap';

interface GlobalSeasonalChallengeProps {
  onComplete: (score: number, correctCount: number) => void;
  onBack: () => void;
  playCorrect: () => void;
  playWrong: () => void;
  playVictory: () => void;
}

export function GlobalSeasonalChallenge({
  onComplete,
  onBack,
  playCorrect,
  playWrong,
  playVictory,
}: GlobalSeasonalChallengeProps) {
  const [challenges] = useState(() => generateSeasonalChallenges(10));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [incorrectCount, setIncorrectCount] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<{ correct: boolean; message: string } | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [season, setSeason] = useState<Season>('summer');
  const [showWorldMap, setShowWorldMap] = useState(false);

  const challenge = challenges[currentIndex];
  const city = useMemo(() => CITIES.find(c => c.id === challenge?.cityId), [challenge]);

  // Generate answer options based on question type
  const options = useMemo(() => {
    if (!challenge) return [];

    switch (challenge.question) {
      case 'does-observe-dst':
        return [
          { value: 'true', label: 'Yes! Uses DST', emoji: '✅' },
          { value: 'false', label: 'No DST', emoji: '❌' },
        ];
      case 'what-happens':
        return [
          { value: 'spring-forward', label: 'Clocks Spring Forward +1h', emoji: '⏰➡️' },
          { value: 'fall-back', label: 'Clocks Fall Back -1h', emoji: '⏰⬅️' },
          { value: 'stays-same', label: 'Clocks Stay Same', emoji: '⏰' },
        ];
      case 'predict-time':
        // Generate time options
        const correctTime = challenge.correctAnswer as string;
        const correctHour = parseInt(correctTime.split(':')[0]);
        const options = new Set<string>();
        options.add(correctTime);
        while (options.size < 4) {
          const h = (correctHour + Math.floor(Math.random() * 6) - 3 + 24) % 24;
          options.add(`${h.toString().padStart(2, '0')}:00`);
        }
        return [...options].map(t => ({ value: t, label: t, emoji: '🕐' }));
      default:
        return [];
    }
  }, [challenge]);

  const handleAnswer = (answer: string) => {
    if (feedback) return; // Already answered

    setSelectedAnswer(answer);
    const isCorrect = String(challenge.correctAnswer) === answer;

    if (isCorrect) {
      playCorrect();
      const streakBonus = streak >= 3 ? 10 : streak >= 2 ? 5 : 0;
      const difficultyBonus = challenge.difficulty === 'hard' ? 20 : challenge.difficulty === 'medium' ? 10 : 5;
      const pointsEarned = 15 + streakBonus + difficultyBonus;
      setScore(prev => prev + pointsEarned);
      setStreak(prev => prev + 1);
      setFeedback({ correct: true, message: `+${pointsEarned} points! ${challenge.explanation}` });
    } else {
      playWrong();
      setStreak(0);
      setIncorrectCount(prev => prev + 1);
      setFeedback({ correct: false, message: `Not quite! ${challenge.explanation}` });
    }
  };

  const handleNext = () => {
    setFeedback(null);
    setSelectedAnswer(null);
    setShowHint(false);

    if (currentIndex < challenges.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Challenge complete
      playVictory();
      setShowCelebration(true);
    }
  };

  const handleUseHint = () => {
    setShowHint(true);
    setHintsUsed(prev => prev + 1);
  };

  // Show hint after 2 incorrect in a row
  useEffect(() => {
    if (incorrectCount >= 2 && !showHint) {
      setShowHint(true);
    }
  }, [incorrectCount, showHint]);

  if (showCelebration) {
    const correctCount = challenges.filter((_, i) => i < challenges.length).length - incorrectCount + hintsUsed;
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center bg-white p-10 rounded-[3rem] shadow-2xl border-8 border-yellow-400 max-w-lg w-full"
      >
        <Confetti />
        <div className="text-8xl mb-6">🌍</div>
        <h1 className="text-4xl font-black text-indigo-900 mb-4 tracking-tight uppercase italic">
          Global Champion!
        </h1>
        <p className="text-xl text-indigo-700 mb-4 font-bold">
          You scored {score} points!
        </p>
        <div className="flex justify-center gap-4 mb-8">
          <div className="bg-green-100 px-4 py-2 rounded-xl">
            <div className="text-2xl font-bold text-green-700">{challenges.length - incorrectCount}</div>
            <div className="text-xs text-green-600">Correct</div>
          </div>
          <div className="bg-yellow-100 px-4 py-2 rounded-xl">
            <div className="text-2xl font-bold text-yellow-700">{streak}</div>
            <div className="text-xs text-yellow-600">Best Streak</div>
          </div>
        </div>
        <Button
          onClick={() => onComplete(score, challenges.length - incorrectCount)}
          className="w-full py-6 text-xl font-black rounded-3xl bg-yellow-400 text-yellow-900 hover:bg-yellow-500 shadow-xl"
        >
          Finish Challenge!
        </Button>
      </motion.div>
    );
  }

  if (!challenge || !city) return null;

  return (
    <div className="w-full max-w-lg space-y-4">
      {/* Compact Header: Score + Streak + World Map Button */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <div className="bg-white px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-500" />
            <span className="font-bold text-indigo-700">{score}</span>
          </div>
          <div className="bg-white px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1">
            <span className="text-orange-500">🔥</span>
            <span className="font-bold text-orange-600">{streak}</span>
          </div>
        </div>

        {/* World Map Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowWorldMap(true)}
          className="flex items-center gap-2 bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100"
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">World Map</span>
          <span className="sm:hidden">🗺️</span>
        </Button>
      </div>

      {/* Progress bar */}
      <div className="bg-gray-200 rounded-full h-2">
        <motion.div
          className="bg-indigo-600 h-2 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex + 1) / challenges.length) * 100}%` }}
        />
      </div>

      {/* Season Toggle - Compact for mobile */}
      <div className="flex justify-center">
        <div className="inline-flex bg-gray-100 rounded-full p-1">
          <button
            onClick={() => setSeason('winter')}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-bold transition-all flex items-center gap-1',
              season === 'winter' ? 'bg-blue-500 text-white shadow-md' : 'text-gray-500',
            )}
          >
            ❄️ <span className="hidden sm:inline">Winter</span>
          </button>
          <button
            onClick={() => setSeason('summer')}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-bold transition-all flex items-center gap-1',
              season === 'summer' ? 'bg-orange-500 text-white shadow-md' : 'text-gray-500',
            )}
          >
            ☀️ <span className="hidden sm:inline">Summer</span>
          </button>
        </div>
      </div>

      {/* Challenge Card - Compact for mobile */}
      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] shadow-xl"
      >
        {/* City Info - Compact */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-3xl sm:text-4xl shadow-inner">
            {city.emoji}
          </div>
          <div className="flex-1">
            <h2 className="text-xl sm:text-2xl font-black text-indigo-900 leading-tight">{city.name}</h2>
            <p className="text-xs text-gray-500">{city.country}</p>
            <div className="flex gap-1.5 mt-1">
              <span className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] font-medium">
                UTC{city.utcOffset >= 0 ? '+' : ''}{city.utcOffset}
              </span>
              <span className={cn(
                'px-1.5 py-0.5 rounded text-[10px] font-medium',
                city.hemisphere === 'north' ? 'bg-blue-100 text-blue-700' :
                city.hemisphere === 'south' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
              )}>
                {city.hemisphere === 'north' ? '🌍 N' : city.hemisphere === 'south' ? '🌏 S' : '🌐 Eq'}
              </span>
            </div>
          </div>
        </div>

        {/* Question - Compact */}
        <div className="bg-indigo-50 p-3 rounded-xl mb-4">
          <h3 className="text-sm sm:text-base font-bold text-indigo-900 text-center leading-snug">
            {challenge.question === 'does-observe-dst' && (
              <>Does {city.name} observe Daylight Saving Time?</>
            )}
            {challenge.question === 'what-happens' && (
              <>In {season}, what happens to clocks in {city.name}?</>
            )}
            {challenge.question === 'predict-time' && (
              <>12:00 UTC = ? in {city.name} ({season})</>
            )}
          </h3>
        </div>

        {/* Hint - Compact */}
        {showHint && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-yellow-50 border border-yellow-200 p-2 rounded-lg mb-3 text-xs text-yellow-800"
          >
            💡 {city.observesDST
              ? `${city.name} uses DST!`
              : `${city.name} doesn't use DST.`}
          </motion.div>
        )}

        {/* Options - Compact touch-friendly buttons */}
        <div className="space-y-2">
          {options.map((option) => (
            <motion.button
              key={option.value}
              onClick={() => handleAnswer(option.value)}
              disabled={!!feedback}
              whileTap={{ scale: 0.98 }}
              className={cn(
                'w-full p-3 sm:p-4 rounded-xl font-bold text-left flex items-center gap-3 transition-all',
                'border-2 active:scale-[0.98]',
                'min-h-[52px]', // Touch-friendly minimum height
                !feedback && 'hover:bg-indigo-50 hover:border-indigo-300 active:bg-indigo-100',
                feedback && selectedAnswer === option.value && feedback.correct && 'bg-green-100 border-green-500',
                feedback && selectedAnswer === option.value && !feedback.correct && 'bg-red-100 border-red-500',
                feedback && String(challenge.correctAnswer) === option.value && 'bg-green-100 border-green-500',
                !feedback && 'border-gray-200 bg-white',
              )}
            >
              <span className="text-xl sm:text-2xl">{option.emoji}</span>
              <span className="text-sm sm:text-base">{option.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Feedback + Next Button - Always visible */}
        <AnimatePresence>
          {feedback && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-4 space-y-3"
            >
              {/* Feedback message */}
              <div className={cn(
                'p-3 rounded-xl text-sm',
                feedback.correct ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800',
              )}>
                <p className="font-bold">{feedback.correct ? '✅ Correct!' : '❌ Not quite!'}</p>
                <p className="text-xs mt-0.5 opacity-90">{feedback.message}</p>
              </div>

              {/* Next Button - Prominent */}
              <Button
                onClick={handleNext}
                className="w-full h-12 bg-indigo-600 hover:bg-indigo-700 text-base font-bold rounded-xl shadow-lg"
              >
                {currentIndex < challenges.length - 1 ? (
                  <>Continue <ArrowRight className="h-5 w-5 ml-2" /></>
                ) : (
                  <>Finish! <Trophy className="h-5 w-5 ml-2" /></>
                )}
              </Button>

              {/* Auto-advance indicator */}
              <AutoAdvanceTimer onComplete={handleNext} duration={3000} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hint button when no feedback */}
        {!feedback && !showHint && (
          <Button
            variant="ghost"
            onClick={handleUseHint}
            className="w-full mt-3 text-gray-500"
            size="sm"
          >
            <HelpCircle className="h-4 w-4 mr-1" /> Need a hint?
          </Button>
        )}
      </motion.div>


      {/* World Map Modal - Mobile Optimized */}
      <AnimatePresence>
        {showWorldMap && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex flex-col"
            onClick={() => setShowWorldMap(false)}
          >
            {/* Modal Content - Slides up from bottom on mobile */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="mt-auto bg-white rounded-t-3xl sm:rounded-3xl sm:m-4 max-h-[90vh] sm:max-h-[85vh] overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drag handle for mobile */}
              <div className="flex justify-center pt-2 pb-1 sm:hidden">
                <div className="w-10 h-1 bg-gray-300 rounded-full" />
              </div>

              {/* Modal Header - Compact */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-black text-indigo-900">World Map</h2>
                </div>
                <button
                  onClick={() => setShowWorldMap(false)}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 text-lg font-bold"
                >
                  ×
                </button>
              </div>

              {/* Season Toggle - Compact inline */}
              <div className="flex justify-center py-2 bg-gray-50">
                <div className="inline-flex bg-white rounded-full p-1 shadow-sm">
                  <button
                    onClick={() => setSeason('winter')}
                    className={cn(
                      'px-3 py-1 rounded-full text-sm font-bold transition-all flex items-center gap-1',
                      season === 'winter' ? 'bg-blue-500 text-white' : 'text-gray-500',
                    )}
                  >
                    ❄️ Winter
                  </button>
                  <button
                    onClick={() => setSeason('summer')}
                    className={cn(
                      'px-3 py-1 rounded-full text-sm font-bold transition-all flex items-center gap-1',
                      season === 'summer' ? 'bg-orange-500 text-white' : 'text-gray-500',
                    )}
                  >
                    ☀️ Summer
                  </button>
                </div>
              </div>

              {/* Map Container - Scrollable */}
              <div className="flex-1 overflow-auto p-3">
                <WorldMap
                  selectedCityId={city.id}
                  season={season}
                  highlightDSTCities={true}
                  animateDST={false}
                  showTimezoneLines={true}
                  className="rounded-xl border-2 border-indigo-100"
                />

                {/* Current City Info - Compact */}
                <div className="mt-3 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-3 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-2xl">
                    {city.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-indigo-900 truncate">{city.name}</div>
                    <div className="text-xs text-indigo-600 flex flex-wrap gap-1">
                      <span>UTC{city.utcOffset >= 0 ? '+' : ''}{city.utcOffset}</span>
                      {city.observesDST && <span className="text-orange-600">• DST</span>}
                      <span className="text-gray-400">• {city.country}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Close Button - Fixed at bottom */}
              <div className="p-3 border-t border-gray-100 bg-white">
                <Button
                  onClick={() => setShowWorldMap(false)}
                  className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 rounded-xl font-bold"
                >
                  Back to Challenge
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Auto-advance timer component with visual progress
function AutoAdvanceTimer({ onComplete, duration }: { onComplete: () => void; duration: number }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / duration) * 100, 100);
      setProgress(newProgress);

      if (elapsed >= duration) {
        clearInterval(interval);
        onComplete();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, onComplete]);

  return (
    <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
      <div className="flex-1 bg-gray-200 rounded-full h-1 overflow-hidden">
        <motion.div
          className="h-full bg-indigo-400 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
      <span>Auto-next in {Math.ceil((duration - (progress / 100 * duration)) / 1000)}s</span>
    </div>
  );
}

export default GlobalSeasonalChallenge;

