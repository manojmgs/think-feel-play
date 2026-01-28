/**
 * TutorialIsland - Welcome to Thinking Island!
 *
 * FTUE Screen 6: Interactive tutorial with game world preview
 *
 * Features:
 * - 3D isometric game world view
 * - Wise Owl mascot guide
 * - Tap the glowing bridge to start
 * - Walk to castle animation
 * - First ultra-simple puzzle (can't fail)
 * - Celebration with confetti + XP
 * - Unlock games at the end
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { Button } from '@/components/ui/button';
import Confetti from '@/components/game/Confetti';
import Sparkles from '@/components/game/Sparkles';
import { GameControls } from '@/components/game/GameControls';

interface TutorialIslandProps {
  playerName: string;
  playerAvatar: string;
  onComplete: () => void;
}

type TutorialStep =
  | 'welcome'
  | 'tap-bridge'
  | 'walking'
  | 'first-puzzle'
  | 'celebration'
  | 'complete';

export function TutorialIsland({ playerName, playerAvatar, onComplete }: TutorialIslandProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const [step, setStep] = useState<TutorialStep>('welcome');
  const [showConfetti, setShowConfetti] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);

  const handleTapBridge = () => {
    feedbackClick();
    setStep('walking');

    // Simulate walking animation
    setTimeout(() => {
      setStep('first-puzzle');
    }, 2000);
  };

  const handlePuzzleChoice = (correct: boolean) => {
    feedbackClick();
    // Both choices lead to success (can't fail tutorial)
    setShowConfetti(true);
    setXpEarned(50);
    feedbackSuccess();
    setStep('celebration');

    setTimeout(() => {
      setStep('complete');
    }, 2500);
  };

  const handleComplete = () => {
    feedbackSuccess();
    onComplete();
  };

  const handleQuit = () => {
    if (confirm('Are you sure you want to quit the tutorial?')) {
      onComplete();
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Game Controls */}
      <GameControls
        onQuit={handleQuit}
        showBack={false}
        showQuit={true}
        showLanguage={true}
        showVoice={true}
        showFullscreen={true}
        position="top-right"
        variant="game"
      />

      {/* Background gradient */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: 'linear-gradient(180deg, hsl(200, 80%, 75%) 0%, hsl(150, 60%, 70%) 50%, hsl(40, 70%, 80%) 100%)',
        }}
      />

      {/* Sparkles overlay */}
      <div className="absolute inset-0 z-5 pointer-events-none">
        <Sparkles count={15} />
      </div>

      {/* Confetti */}
      <AnimatePresence>
        {showConfetti && <Confetti />}
      </AnimatePresence>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col p-4 safe-area-inset">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4"
        >
          <h1 className="text-2xl sm:text-3xl font-black text-white drop-shadow-lg flex items-center justify-center gap-2">
            🏝️ Welcome to Thinking Island!
          </h1>
        </motion.div>

        {/* Game World View */}
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* Island Map */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full max-w-sm bg-card/90 backdrop-blur rounded-3xl p-6 shadow-2xl"
          >
            {/* Castle at top */}
            <motion.div
              className="text-center mb-4"
              animate={step === 'walking' || step === 'first-puzzle' ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 1, repeat: step === 'walking' ? Infinity : 0 }}
            >
              <span className="text-5xl">🏰</span>
              <p className="text-xs text-muted-foreground mt-1">
                {step === 'welcome' ? '(locked)' : step === 'complete' ? '✅ Unlocked!' : 'Castle'}
              </p>
            </motion.div>

            {/* Path with bridges */}
            <div className="flex flex-col items-center gap-2">
              {/* Bridge 3 */}
              <div className="flex items-center gap-2">
                <span className="text-3xl opacity-50">🌉</span>
                <span className="text-xs text-muted-foreground">Bridge 3 ⭐⭐⭐</span>
              </div>
              <div className="w-1 h-4 bg-muted rounded-full" />

              {/* Bridge 2 */}
              <div className="flex items-center gap-2">
                <span className="text-3xl opacity-50">🌉</span>
                <span className="text-xs text-muted-foreground">Bridge 2 ⭐⭐☆</span>
              </div>
              <div className="w-1 h-4 bg-muted rounded-full" />

              {/* Bridge 1 - Interactive */}
              <motion.button
                onClick={handleTapBridge}
                disabled={step !== 'welcome' && step !== 'tap-bridge'}
                className={`flex items-center gap-2 p-2 rounded-xl transition-all ${
                  step === 'welcome' || step === 'tap-bridge'
                    ? 'bg-primary/20 cursor-pointer'
                    : step === 'complete'
                    ? 'bg-green-500/20'
                    : ''
                }`}
                animate={step === 'welcome' || step === 'tap-bridge' ? {
                  boxShadow: [
                    '0 0 0 0 hsl(var(--primary) / 0)',
                    '0 0 20px 10px hsl(var(--primary) / 0.3)',
                    '0 0 0 0 hsl(var(--primary) / 0)',
                  ],
                } : {}}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <span className="text-3xl">🌉</span>
                <span className="text-xs font-bold">
                  {step === 'complete' ? 'Bridge 1 ⭐⭐⭐ ✅' : 'Bridge 1 (Tap me!)'}
                </span>
              </motion.button>
              <div className="w-1 h-4 bg-muted rounded-full" />

              {/* Player position */}
              <motion.div
                className="flex items-center gap-2"
                animate={step === 'walking' ? { y: [-80, 0] } : {}}
                transition={{ duration: 2, ease: 'easeInOut' }}
              >
                <span className="text-4xl">{playerAvatar}</span>
                <div className="text-left">
                  <p className="text-sm font-bold">{playerName}</p>
                  <p className="text-xs text-muted-foreground">🏠 Home Base</p>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Mascot Dialog */}
          <AnimatePresence mode="wait">
            {(step === 'welcome' || step === 'tap-bridge') && (
              <motion.div
                key="welcome-dialog"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-6 flex items-start gap-3 bg-card/95 backdrop-blur rounded-2xl p-4 shadow-lg max-w-sm"
              >
                <motion.span
                  className="text-4xl"
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  🦉
                </motion.span>
                <div>
                  <p className="font-bold text-foreground">Wise Owl</p>
                  <p className="text-sm text-muted-foreground">
                    "Tap the glowing bridge to start your first thinking challenge!"
                  </p>
                </div>
              </motion.div>
            )}

            {step === 'walking' && (
              <motion.div
                key="walking-dialog"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="mt-6 text-center"
              >
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  className="text-4xl mb-2"
                >
                  🚶
                </motion.div>
                <p className="text-white font-bold drop-shadow">Walking to the castle...</p>
              </motion.div>
            )}

            {step === 'first-puzzle' && (
              <motion.div
                key="puzzle-dialog"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="mt-6 bg-card rounded-2xl p-5 shadow-lg max-w-sm text-center"
              >
                <h3 className="text-lg font-black text-foreground mb-3">
                  🧩 First Challenge!
                </h3>
                <p className="text-muted-foreground mb-4">
                  Which path looks shorter to the castle?
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={() => handlePuzzleChoice(true)}
                    className="flex-1 h-14 text-lg"
                  >
                    🛤️ Left Path
                  </Button>
                  <Button
                    onClick={() => handlePuzzleChoice(true)}
                    variant="secondary"
                    className="flex-1 h-14 text-lg"
                  >
                    🛤️ Right Path
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  (Both paths lead to success! 😊)
                </p>
              </motion.div>
            )}

            {step === 'celebration' && (
              <motion.div
                key="celebration-dialog"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="mt-6 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl p-6 shadow-lg max-w-sm text-center text-white"
              >
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 1 }}
                  className="text-6xl mb-3"
                >
                  🎉
                </motion.div>
                <h3 className="text-2xl font-black mb-2">You did it!</h3>
                <p className="mb-4">You completed your first challenge!</p>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                  className="bg-white/20 rounded-xl p-3"
                >
                  <p className="text-sm">XP Earned</p>
                  <p className="text-3xl font-black">+{xpEarned} ⚡</p>
                </motion.div>
              </motion.div>
            )}

            {step === 'complete' && (
              <motion.div
                key="complete-dialog"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 text-center max-w-sm"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="bg-card rounded-2xl p-6 shadow-lg"
                >
                  <span className="text-5xl block mb-3">🎮</span>
                  <h3 className="text-xl font-black text-foreground mb-2">
                    Games Unlocked!
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    You're ready to explore Thinking Island and play awesome games!
                  </p>
                  <Button
                    onClick={handleComplete}
                    size="lg"
                    className="w-full h-14 text-lg font-bold rounded-xl"
                  >
                    Start Playing! 🚀
                  </Button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Tap to continue hint */}
        {step === 'welcome' && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="text-center text-white/80 text-sm"
          >
            👆 Tap the glowing bridge to start
          </motion.p>
        )}
      </div>
    </div>
  );
}

export default TutorialIsland;
