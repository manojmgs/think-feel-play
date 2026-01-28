// filepath: src/components/game/clock-quest/ClockQuestV2.tsx
// Clock Quest V2 - Complete Rewrite with all new features
import React, { useState, useEffect, useCallback } from 'react';
import { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import {
  Star, ArrowLeft, BookOpen, Trophy, Volume2, VolumeX,
  Globe, Zap, Award, ChevronRight, Info, Coins
} from 'lucide-react';
import { cn } from '@/lib/utils';
import InteractiveClock from './InteractiveClock';
import ExpertMode from './ExpertMode';
import GlobalSeasonalChallenge from './GlobalSeasonalChallenge';
import ClockQuestParentHintDialog from './ClockQuestParentHintDialog';
import SoundOnboardingDialog from '../SoundOnboardingDialog';
import Confetti from '../Confetti';
import FeedbackOverlay from '../FeedbackOverlay';
import { TIER_LESSONS, BADGES, generateQuestions } from './data';
import type { AgeTier, GameScreen, ClockMode, Season, PlayerProgress, ClockQuestion } from './types';
import { APP_CONFIG } from '@/config/appConfig';
import { recordSeconds, canStartSession, remainingSeconds } from '@/services/playtimeLimit';

interface ClockQuestV2Props {
  playerName: string;
  onQuit: () => void;
  onComplete: (score: number) => void;
}

// Default player progress
const DEFAULT_PROGRESS: PlayerProgress = {
  xp: 0,
  coins: 0,
  streak: 0,
  lastPlayedDate: '',
  badges: ['first_star'],
  completedLessons: [],
  completedExercises: 0,
  tierProgress: { baby: 0, little: 0, clever: 0, master: 0 },
};

export function ClockQuestV2({ playerName, onQuit, onComplete }: ClockQuestV2Props) {
  // Sound effects
  const {
    enabled: soundEnabled,
    toggleSound,
    playCorrect,
    playWrong,
    playVictory,
    playClick,
    playMagic
  } = useSoundEffects({ preferSynth: true });

  // Core game state
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [ageTier, setAgeTier] = useState<AgeTier>('little');
  const [clockMode, setClockMode] = useState<ClockMode>('analog');
  const [season, setSeason] = useState<Season>('summer');

  // Progress state
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    try {
      const saved = localStorage.getItem('clockquest_progress');
      return saved ? { ...DEFAULT_PROGRESS, ...JSON.parse(saved) } : DEFAULT_PROGRESS;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  // Session state
  const [score, setScore] = useState(0);
  const [lessonStep, setLessonStep] = useState(0);
  const [quizIndex, setQuizIndex] = useState(0);
  const [questions, setQuestions] = useState<ClockQuestion[]>([]);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  // UI toggles missing earlier
  const [showParentHints, setShowParentHints] = useState(false);
  const [showSoundOnboard, setShowSoundOnboard] = useState(false);
  const [showBadges, setShowBadges] = useState(false);
  const [dstAnimation, setDstAnimation] = useState<'spring-forward' | 'fall-back' | null>(null);

  // Playtime tracking for demo/guest profiles
  const playtimeAccRef = useRef<number>(0);
  const playtimeIntervalRef = useRef<number | null>(null);

  // Current lesson data
  const currentLesson = TIER_LESSONS[ageTier];
  const currentLessonStep = currentLesson?.[lessonStep];

  // Save progress
  useEffect(() => {
    localStorage.setItem('clockquest_progress', JSON.stringify(progress));
  }, [progress]);

  // Check first-time sound onboarding
  useEffect(() => {
    try {
      const seen = localStorage.getItem('thinkfeel_sound_seen_clockquest');
      if (!seen) setShowSoundOnboard(true);
    } catch (e) {
      console.warn('clockquest sound check failed', e);
    }
  }, []);

  // Generate questions when starting quiz
  const startQuiz = useCallback(() => {
    const newQuestions = generateQuestions(ageTier, 10);
    setQuestions(newQuestions);
    setQuizIndex(0);
    setScore(0);
    setScreen('quiz');
    playClick();
  }, [ageTier, playClick]);

  // Handle quiz answer
  const handleAnswer = useCallback((selected: string) => {
    const q = questions[quizIndex];
    const isCorrect = selected === q.answer;

    if (isCorrect) {
      playCorrect();
      const pointsEarned = q.difficulty === 'hard' ? 25 : q.difficulty === 'medium' ? 15 : 10;
      setScore(prev => prev + pointsEarned);
      setProgress(prev => ({
        ...prev,
        xp: prev.xp + pointsEarned,
        coins: prev.coins + Math.floor(pointsEarned / 5),
        completedExercises: prev.completedExercises + 1,
      }));
      setFeedback({ isCorrect: true, text: `+${pointsEarned} XP! ${q.explanation}` });
    } else {
      playWrong();
      setFeedback({ isCorrect: false, text: `Not quite! ${q.explanation}` });
    }
  }, [questions, quizIndex, playCorrect, playWrong]);

  // Handle next question
  const handleNextQuestion = useCallback(() => {
    setFeedback(null);
    if (quizIndex < questions.length - 1) {
      setQuizIndex(prev => prev + 1);
    } else {
      // Quiz complete - update tier progress
      const tierProgressValue = Math.min(100, progress.tierProgress[ageTier] + 20);
      setProgress(prev => ({
        ...prev,
        tierProgress: { ...prev.tierProgress, [ageTier]: tierProgressValue },
      }));
      playVictory();
      setScreen('celebration');
    }
  }, [quizIndex, questions.length, progress.tierProgress, ageTier, playVictory]);

  // Handle lesson navigation
  const handleNextLessonStep = useCallback(() => {
    if (lessonStep < currentLesson.length - 1) {
      setLessonStep(prev => prev + 1);
      playClick();

      // Check for DST animation
      const nextStep = currentLesson[lessonStep + 1];
      if (nextStep?.animation === 'spring-forward') {
        setDstAnimation('spring-forward');
        setTimeout(() => setDstAnimation(null), 2500);
      } else if (nextStep?.animation === 'fall-back') {
        setDstAnimation('fall-back');
        setTimeout(() => setDstAnimation(null), 2500);
      }
    } else {
      // Lesson complete
      const lessonId = `${ageTier}-lesson`;
      if (!progress.completedLessons.includes(lessonId)) {
        setProgress(prev => ({
          ...prev,
          completedLessons: [...prev.completedLessons, lessonId],
          xp: prev.xp + 50,
          coins: prev.coins + 10,
        }));
      }
      playMagic();
      setScreen('menu');
      setLessonStep(0);
    }
  }, [lessonStep, currentLesson, ageTier, progress.completedLessons, playClick, playMagic]);

  // Handle season change with DST animation
  const handleSeasonChange = useCallback((newSeason: Season) => {
    if (newSeason !== season) {
      setSeason(newSeason);
      setDstAnimation(newSeason === 'summer' ? 'spring-forward' : 'fall-back');
      setTimeout(() => setDstAnimation(null), 2500);
    }
  }, [season]);

  // Tier card data
  const tierCards = [
    { tier: 'baby' as AgeTier, name: 'Tiny', ages: '3-5', emoji: '🌅', subtitle: 'Day & Night', color: 'bg-yellow-400' },
    { tier: 'little' as AgeTier, name: 'Little', ages: '5-8', emoji: '⏱️', subtitle: '60-Minute Loop', color: 'bg-blue-400' },
    { tier: 'clever' as AgeTier, name: 'Clever', ages: '9-12', emoji: '🌐', subtitle: '24-Hour Day', color: 'bg-purple-400' },
    { tier: 'master' as AgeTier, name: 'Master', ages: '12-15', emoji: '🌍', subtitle: 'Global Clock', color: 'bg-indigo-600' },
  ];

  // Render tier select cards
  const renderTierSelect = () => (
    <motion.div
      key="tier-select"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-md space-y-4"
    >
      <h2 className="text-2xl font-black text-center text-indigo-900 mb-6">Choose Your Level</h2>

      <div className="grid grid-cols-2 gap-4">
        {tierCards.map((card) => (
          <motion.button
            key={card.tier}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setAgeTier(card.tier);
              setScreen('menu');
              playClick();
            }}
            className={cn(
              'p-4 rounded-2xl shadow-lg border-4 transition-all text-left',
              ageTier === card.tier ? 'border-yellow-400 ring-4 ring-yellow-200' : 'border-white',
            )}
            style={{ backgroundColor: card.tier === ageTier ? '#fefce8' : 'white' }}
          >
            <div className="text-4xl mb-2">{card.emoji}</div>
            <div className="font-black text-lg text-gray-900">{card.name}</div>
            <div className="text-xs text-gray-500">Ages {card.ages}</div>
            <div className="text-sm font-medium text-indigo-600 mt-1">{card.subtitle}</div>

            {/* Progress bar */}
            <div className="mt-3 bg-gray-200 rounded-full h-2">
              <div
                className={cn('h-2 rounded-full transition-all', card.color)}
                style={{ width: `${progress.tierProgress[card.tier]}%` }}
              />
            </div>
            <div className="text-xs text-gray-400 mt-1">{progress.tierProgress[card.tier]}% complete</div>
          </motion.button>
        ))}
      </div>

      <Button variant="ghost" onClick={() => setScreen('menu')} className="w-full mt-4">
        ← Back to Menu
      </Button>
    </motion.div>
  );

  // Render main menu
  const renderMenu = () => (
    <motion.div
      key="menu"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full max-w-md space-y-6"
    >
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border-4 border-white ring-4 ring-indigo-100">
        {/* Title */}
        <h1 className="text-3xl font-black text-indigo-900 mb-2 uppercase italic tracking-tighter text-center">
          Clock Quest! ⏰
        </h1>
        <p className="text-indigo-600 font-medium mb-4 text-center">
          Welcome back, {playerName}!
        </p>

        {/* Current Tier Display */}
        <button
          onClick={() => setScreen('tier-select')}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-4 rounded-2xl mb-6 flex items-center justify-between hover:opacity-90 transition-opacity"
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl">{tierCards.find(t => t.tier === ageTier)?.emoji}</span>
            <div className="text-left">
              <div className="font-bold">{tierCards.find(t => t.tier === ageTier)?.name} Mode</div>
              <div className="text-xs text-indigo-200">Ages {tierCards.find(t => t.tier === ageTier)?.ages}</div>
            </div>
          </div>
          <ChevronRight className="h-6 w-6" />
        </button>

        {/* Clock Mode Toggle */}
        <div className="flex justify-center gap-2 mb-6">
          {(['analog', 'digital', 'roman'] as ClockMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => setClockMode(mode)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-bold uppercase transition-all',
                clockMode === mode ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500',
              )}
            >
              {mode === 'roman' ? '🏛️' : mode === 'digital' ? '📱' : '🕐'} {mode}
            </button>
          ))}
        </div>

        {/* Main Actions */}
        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full h-16 text-lg font-bold rounded-2xl border-4 border-indigo-200 bg-white text-indigo-700 hover:bg-indigo-50 flex gap-3"
            onClick={() => {
              setLessonStep(0);
              setScreen('lesson');
              playClick();
            }}
          >
            <BookOpen className="h-8 w-8 text-orange-400" />
            <div className="text-left flex-1">
              <div>Clock School</div>
              <div className="text-xs text-gray-500 font-normal">Learn {tierCards.find(t => t.tier === ageTier)?.subtitle}</div>
            </div>
          </Button>

          <Button
            className="w-full h-16 text-lg font-bold rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg flex gap-3"
            onClick={startQuiz}
          >
            <Trophy className="h-8 w-8 text-yellow-400" />
            <div className="text-left flex-1">
              <div>Time Challenge</div>
              <div className="text-xs text-indigo-200 font-normal">Win XP & Coins!</div>
            </div>
          </Button>

          <Button
            variant="outline"
            className="w-full h-16 text-lg font-bold rounded-2xl border-4 border-purple-200 bg-white text-purple-700 hover:bg-purple-50 flex gap-3"
            onClick={() => setScreen('expert-mode')}
          >
            <Zap className="h-8 w-8 text-purple-500" />
            <div className="text-left flex-1">
              <div>Expert Mode</div>
              <div className="text-xs text-gray-500 font-normal">Guess the Time!</div>
            </div>
          </Button>

          {ageTier === 'master' && (
            <Button
              variant="outline"
              className="w-full h-16 text-lg font-bold rounded-2xl border-4 border-green-200 bg-white text-green-700 hover:bg-green-50 flex gap-3"
              onClick={() => setScreen('global-challenge')}
            >
              <Globe className="h-8 w-8 text-green-500" />
              <div className="text-left flex-1">
                <div>Global Challenge</div>
                <div className="text-xs text-gray-500 font-normal">DST & Time Zones</div>
              </div>
            </Button>
          )}
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2 mt-6 justify-center">
          <Button variant="ghost" size="sm" onClick={() => setShowParentHints(true)}>
            <Info className="h-4 w-4 mr-1" /> Parent Tips
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setShowBadges(true)}>
            <Award className="h-4 w-4 mr-1" /> Badges
          </Button>
        </div>
      </div>
    </motion.div>
  );

  // Render lesson screen
  const renderLesson = () => {
    if (!currentLessonStep) return null;

    return (
      <motion.div
        key="lesson"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="w-full max-w-lg space-y-6"
      >
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl text-center">
          {/* Progress */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm text-gray-500">
              Step {lessonStep + 1} of {currentLesson.length}
            </span>
            <div className="bg-gray-200 rounded-full h-2 flex-1 mx-4">
              <div
                className="bg-indigo-600 h-2 rounded-full transition-all"
                style={{ width: `${((lessonStep + 1) / currentLesson.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Clock Display */}
          <div className="mb-6">
            <InteractiveClock
              time={currentLessonStep.time}
              mode={currentLessonStep.mode || clockMode}
              tier={ageTier}
              live={currentLessonStep.live}
              showHourHandOnly={currentLessonStep.showHourHandOnly}
              showMinuteRing={currentLessonStep.showMinuteRing}
              show24hToggle={currentLessonStep.show24hToggle}
              showSeasonSlider={currentLessonStep.showSeasonSlider}
              showDigitalDisplay={!!currentLessonStep.digital}
              showSecondHand={ageTier === 'clever' || ageTier === 'master'}
              season={season}
              dstAnimation={dstAnimation}
              onSeasonChange={handleSeasonChange}
            />
          </div>

          {/* Lesson Text */}
          <motion.div
            key={lessonStep}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-h-[6rem]"
          >
            <h3 className="text-xl font-black text-indigo-900 leading-tight mb-3">
              {currentLessonStep.text}
            </h3>
            {currentLessonStep.tips && (
              <div className="bg-orange-50 text-orange-700 p-3 rounded-xl text-sm font-medium border border-orange-100">
                💡 {currentLessonStep.tips}
              </div>
            )}
          </motion.div>

          {/* Next Button */}
          <Button
            className="w-full h-14 text-lg rounded-2xl bg-orange-500 hover:bg-orange-600 shadow-lg mt-6"
            onClick={handleNextLessonStep}
          >
            {lessonStep < currentLesson.length - 1 ? 'Next Tip ➡️' : 'Finish Lesson 🏆'}
          </Button>
        </div>
      </motion.div>
    );
  };

  // Render quiz screen
  const renderQuiz = () => {
    const q = questions[quizIndex];
    if (!q) return null;

    return (
      <motion.div
        key="quiz"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        className="w-full max-w-lg space-y-6"
      >
        <div className="bg-white p-6 rounded-[2.5rem] shadow-xl text-center relative">
          {/* Progress */}
          <div className="absolute top-4 right-6 text-indigo-300 font-black text-sm">
            {quizIndex + 1} / {questions.length}
          </div>

          {/* Clock */}
          <InteractiveClock
            time={q.time}
            mode={q.mode}
            tier={ageTier}
            showSecondHand={ageTier === 'clever' || ageTier === 'master'}
            showHourHandOnly={ageTier === 'baby'}
          />

          {/* Question */}
          <div className="mt-6">
            <h3 className="text-lg font-bold text-indigo-900 mb-4">{q.question}</h3>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt) => (
                <Button
                  key={opt}
                  variant="outline"
                  className={cn(
                    'h-14 text-lg font-bold rounded-2xl border-4 transition-all',
                    feedback && opt === q.answer && 'bg-green-100 border-green-500',
                    feedback && opt !== q.answer && feedback.isCorrect === false && 'opacity-50',
                  )}
                  onClick={() => handleAnswer(opt)}
                  disabled={!!feedback}
                >
                  {opt}
                </Button>
              ))}
            </div>
          </div>

          {/* Feedback Overlay */}
          <AnimatePresence>
            {feedback && (
              <FeedbackOverlay
                type={feedback.isCorrect ? 'success' : 'error'}
                message={feedback.text}
                onNext={handleNextQuestion}
                nextLabel={quizIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
                autoSpeak={true}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    );
  };

  // Render celebration screen
  const renderCelebration = () => (
    <motion.div
      key="celebration"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center bg-white p-10 rounded-[3rem] shadow-2xl border-8 border-yellow-400 max-w-lg w-full"
    >
      <Confetti />
      <div className="text-8xl mb-6">👑</div>
      <h1 className="text-4xl font-black text-indigo-900 mb-4 tracking-tight uppercase italic">
        Time Champion!
      </h1>
      <p className="text-xl text-indigo-700 mb-4 font-bold">
        You earned {score} XP!
      </p>

      <div className="flex justify-center gap-4 mb-8">
        <div className="bg-yellow-100 px-4 py-2 rounded-xl">
          <div className="text-2xl font-bold text-yellow-700">{score}</div>
          <div className="text-xs text-yellow-600">XP Earned</div>
        </div>
        <div className="bg-blue-100 px-4 py-2 rounded-xl">
          <div className="text-2xl font-bold text-blue-700">{Math.floor(score / 5)}</div>
          <div className="text-xs text-blue-600">Coins</div>
        </div>
      </div>

      <Button
        onClick={() => onComplete(score)}
        className="w-full py-8 text-2xl font-black rounded-3xl bg-yellow-400 text-yellow-900 hover:bg-yellow-500 shadow-xl"
      >
        FINISH! 🎉
      </Button>
    </motion.div>
  );

  // Render badges modal
  const renderBadgesModal = () => (
    <AnimatePresence>
      {showBadges && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setShowBadges(false)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0.9 }}
            className="bg-white rounded-3xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-black text-indigo-900 mb-4 text-center">🏆 Your Badges</h2>

            <div className="grid grid-cols-3 gap-3">
              {BADGES.map((badge) => {
                const earned = progress.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={cn(
                      'p-3 rounded-xl text-center transition-all',
                      earned ? 'bg-yellow-50 border-2 border-yellow-300' : 'bg-gray-100 opacity-50',
                    )}
                  >
                    <div className="text-3xl mb-1">{earned ? badge.emoji : '🔒'}</div>
                    <div className="text-xs font-bold text-gray-700">{badge.name}</div>
                  </div>
                );
              })}
            </div>

            <Button
              variant="outline"
              className="w-full mt-6"
              onClick={() => setShowBadges(false)}
            >
              Close
            </Button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // Start/stop playtime when entering quiz/expert/global challenge screens
  useEffect(() => {
    const playingScreens = new Set(['quiz', 'expert-mode', 'global-challenge']);
    const isPlaying = playingScreens.has(screen);
    function currentProfileId() {
      try {
        const g = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
        return g ? JSON.parse(g).id : 'guest-1';
      } catch { return 'guest-1'; }
    }
    const profileId = currentProfileId();

    if (isPlaying) {
      try {
        if (!canStartSession(profileId)) {
          const rem = remainingSeconds(profileId);
          alert(`Demo daily limit reached. ${Math.ceil(rem / 60)} minutes remaining.`);
          onQuit();
          return;
        }

        playtimeAccRef.current = 0;
        playtimeIntervalRef.current = window.setInterval(() => {
          playtimeAccRef.current += 1;
          if (playtimeAccRef.current >= 5) {
            recordSeconds(profileId, playtimeAccRef.current);
            playtimeAccRef.current = 0;
          }
        }, 1000) as unknown as number;
      } catch (e) {
        console.warn('ClockQuest playtime start failed', e);
      }
    } else {
      try {
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
          playtimeIntervalRef.current = null;
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      } catch (e) {
        console.warn('ClockQuest playtime stop failed', e);
      }
    }

    return () => {
      try {
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
          playtimeIntervalRef.current = null;
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      } catch (e) {
        console.warn('ClockQuest playtime cleanup failed', e);
      }
    };
  }, [screen, onQuit]);

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-indigo-100 to-purple-100 flex flex-col items-center safe-area-inset p-4 sm:p-6 overflow-y-auto">
      {/* HUD */}
      <div className="w-full max-w-lg flex justify-between items-center mb-6">
        <Button
          variant="ghost"
          onClick={screen === 'menu' ? onQuit : () => setScreen('menu')}
          className="bg-white/80 rounded-2xl shadow-sm"
        >
          <ArrowLeft className="mr-2 h-5 w-5" />
          {screen === 'menu' ? 'Quit' : 'Back'}
        </Button>

        <div className="flex gap-2 items-center">
          {/* Thinking Tokens Display */}
          <div className="bg-white px-3 py-1.5 rounded-full shadow-sm border border-indigo-100 font-bold text-indigo-700 flex items-center gap-1" title="Thinking Tokens">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-500" />
            <span>{progress.xp}</span>
          </div>

          {/* Bonus Points Display */}
          <div className="bg-white px-3 py-1.5 rounded-full shadow-sm border border-yellow-100 font-bold text-yellow-700 flex items-center gap-1" title="Bonus Points">
            <Coins className="h-4 w-4 text-yellow-500" />
            <span>{progress.coins}</span>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="bg-white p-2 rounded-full shadow-sm border border-indigo-50"
            aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5 text-indigo-700" />
            ) : (
              <VolumeX className="h-5 w-5 text-indigo-400" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {screen === 'menu' && renderMenu()}
        {screen === 'tier-select' && renderTierSelect()}
        {screen === 'lesson' && renderLesson()}
        {screen === 'quiz' && renderQuiz()}
        {screen === 'celebration' && renderCelebration()}
        {screen === 'expert-mode' && (
          <ExpertMode
            tier={ageTier}
            onComplete={(s, c) => {
              setProgress(prev => ({ ...prev, xp: prev.xp + s }));
              setScreen('menu');
            }}
            onBack={() => setScreen('menu')}
            playCorrect={playCorrect}
            playWrong={playWrong}
            playVictory={playVictory}
          />
        )}
        {screen === 'global-challenge' && (
          <GlobalSeasonalChallenge
            onComplete={(s, c) => {
              setProgress(prev => ({ ...prev, xp: prev.xp + s }));
              setScreen('menu');
            }}
            onBack={() => setScreen('menu')}
            playCorrect={playCorrect}
            playWrong={playWrong}
            playVictory={playVictory}
          />
        )}
      </AnimatePresence>

      {/* Modals */}
      <ClockQuestParentHintDialog open={showParentHints} onOpenChange={setShowParentHints} />
      <SoundOnboardingDialog
        open={showSoundOnboard}
        onOpenChange={setShowSoundOnboard}
        onEnableSounds={() => { if (!soundEnabled) toggleSound(); }}
      />
      {renderBadgesModal()}
    </div>
  );
}

export default ClockQuestV2;

