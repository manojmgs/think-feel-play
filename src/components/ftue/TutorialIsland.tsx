/**
 * TutorialIsland - Quick Playful Intro (3 seconds)
 *
 * FTUE Final Screen: Fun animated intro before starting the game
 *
 * Vision: "Building Great Little Minds" - Show kids they're about to
 * embark on an adventure that makes them smarter, kinder, and more creative!
 *
 * Features:
 * - 3-second playful animation
 * - Encouraging messages
 * - Auto-starts the game
 * - No user action required (but can tap to skip)
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import Confetti from '@/components/game/Confetti';

interface TutorialIslandProps {
  playerName: string;
  playerAvatar: string;
  onComplete: () => void;
}

// Encouraging messages that rotate
const encouragingMessages = [
  { emoji: '🧠', text: 'Ready to become a super thinker?' },
  { emoji: '💡', text: 'Your brain is about to level up!' },
  { emoji: '🌟', text: 'Time to shine bright!' },
  { emoji: '🚀', text: 'Adventure awaits!' },
];

export function TutorialIsland({ playerName, playerAvatar, onComplete }: TutorialIslandProps) {
  const { feedbackSuccess } = useDeviceFeedback();
  const [phase, setPhase] = useState<'hello' | 'countdown' | 'launch'>('hello');
  const [showConfetti, setShowConfetti] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [messageIndex] = useState(() => Math.floor(Math.random() * encouragingMessages.length));

  const message = encouragingMessages[messageIndex];

  // Auto-progress through phases
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    // Phase 1: Hello (0-1.2s)
    timers.push(setTimeout(() => setPhase('countdown'), 1200));

    // Phase 2: Countdown 3 (1.2s)
    timers.push(setTimeout(() => setCountdown(3), 1200));
    timers.push(setTimeout(() => setCountdown(2), 1800));
    timers.push(setTimeout(() => setCountdown(1), 2400));

    // Phase 3: Launch (3s)
    timers.push(setTimeout(() => {
      setPhase('launch');
      setShowConfetti(true);
      feedbackSuccess();
    }, 3000));

    // Complete (3.8s)
    timers.push(setTimeout(() => {
      onComplete();
    }, 3800));

    return () => timers.forEach(t => clearTimeout(t));
  }, [onComplete, feedbackSuccess]);

  // Tap to skip
  const handleTapToSkip = () => {
    feedbackSuccess();
    onComplete();
  };

  return (
    <motion.div
      className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center"
      onClick={handleTapToSkip}
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
      }}
    >
      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl opacity-20"
            initial={{
              x: Math.random() * 100 + '%',
              y: Math.random() * 100 + '%',
              scale: 0.5 + Math.random() * 0.5,
            }}
            animate={{
              y: [null, '-20%'],
              rotate: [0, 360],
            }}
            transition={{
              duration: 5 + Math.random() * 5,
              repeat: Infinity,
              ease: 'linear',
              delay: Math.random() * 2,
            }}
          >
            {['⭐', '✨', '💫', '🌟', '💡', '🧠', '🎯', '🏆'][i % 8]}
          </motion.div>
        ))}
      </div>

      {/* Confetti on launch */}
      <AnimatePresence>
        {showConfetti && <Confetti />}
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10 text-center px-6">
        <AnimatePresence mode="wait">
          {/* Phase 1: Hello with Avatar */}
          {phase === 'hello' && (
            <motion.div
              key="hello"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="flex flex-col items-center"
            >
              {/* Avatar with glow */}
              <motion.div
                className="relative"
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 0.5, repeat: Infinity }}
              >
                <div className="absolute inset-0 bg-white/30 rounded-full blur-xl scale-150" />
                <span className="text-9xl relative z-10 drop-shadow-2xl">
                  {playerAvatar || '🧒'}
                </span>
              </motion.div>

              {/* Name greeting */}
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-black text-white mt-6 drop-shadow-lg"
              >
                Hi, {playerName}! 👋
              </motion.h1>
            </motion.div>
          )}

          {/* Phase 2: Countdown 3, 2, 1 */}
          {phase === 'countdown' && (
            <motion.div
              key={`countdown-${countdown}`}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 2, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              className="flex flex-col items-center"
            >
              {/* Big countdown number */}
              <motion.div
                className="relative"
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 0.3 }}
              >
                <span className="text-[12rem] font-black text-white drop-shadow-2xl" style={{
                  textShadow: '0 0 60px rgba(255,255,255,0.5), 0 0 120px rgba(255,200,0,0.3)'
                }}>
                  {countdown}
                </span>
              </motion.div>

              {/* Encouraging message below */}
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-xl sm:text-2xl font-bold text-white/80 mt-2 drop-shadow-lg"
              >
                {countdown === 3 ? message.text : countdown === 2 ? 'Get ready...' : 'Here we go!'}
              </motion.p>
            </motion.div>
          )}

          {/* Phase 3: Launch */}
          {phase === 'launch' && (
            <motion.div
              key="launch"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1] }}
              className="flex flex-col items-center"
            >
              {/* Rocket animation */}
              <motion.span
                className="text-9xl drop-shadow-2xl"
                animate={{
                  y: [0, -20, -100],
                  scale: [1, 1.2, 0.5],
                  rotate: [0, 0, 15],
                }}
                transition={{ duration: 0.8, ease: 'easeIn' }}
              >
                🚀
              </motion.span>

              {/* Let's Go! */}
              <motion.h1
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.3, 1] }}
                transition={{ delay: 0.1, type: 'spring' }}
                className="text-5xl font-black text-white mt-4 drop-shadow-lg"
              >
                Let's GO! 🎮
              </motion.h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Tap to skip hint */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 text-white/60 text-sm"
      >
        Tap anywhere to start now
      </motion.p>

      {/* Progress dots */}
      <div className="absolute bottom-16 flex gap-2">
        {['hello', 'countdown', 'launch'].map((p) => (
          <motion.div
            key={p}
            className={`w-3 h-3 rounded-full ${
              phase === p ? 'bg-white' : 'bg-white/30'
            }`}
            animate={phase === p ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 0.3 }}
          />
        ))}
      </div>
    </motion.div>
  );
}

export default TutorialIsland;
