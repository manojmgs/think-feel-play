/**
 * GameLoadingScreen
 *
 * Professional animated loading screen with game-like feel
 * Shows the pequeMente branding with clean progress animation
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';

interface GameLoadingScreenProps {
  onComplete: () => void;
  minDuration?: number; // Minimum time to show loading screen (ms)
}

export function GameLoadingScreen({
  onComplete,
  minDuration = 2000 // 2 seconds for smooth feel
}: GameLoadingScreenProps) {
  const { t } = useLanguage();
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState(t('game.loading.loading'));

  // Simulate loading progress
  useEffect(() => {
    console.log('[GameLoadingScreen] Starting loading animation');
    
    const loadingMessages = [
      t('game.loading.loading'),
      t('game.loading.preparing'),
      t('game.loading.almostReady'),
      t('game.loading.letsPlay'),
    ];

    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const newProgress = Math.min((elapsed / minDuration) * 100, 100);
      setProgress(newProgress);

      // Update loading text based on progress
      const messageIndex = Math.min(
        Math.floor(newProgress / 30),
        loadingMessages.length - 1
      );
      setLoadingText(loadingMessages[messageIndex]);

      if (newProgress >= 100) {
        console.log('[GameLoadingScreen] Loading complete, calling onComplete');
        clearInterval(interval);
        setTimeout(onComplete, 200); // Small delay before transition
      }
    }, 50);

    return () => {
      console.log('[GameLoadingScreen] Cleanup - clearing interval');
      clearInterval(interval);
    };
  }, [minDuration, onComplete, t]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{
        background: 'linear-gradient(165deg, #9B8FE3 0%, #7B6FC7 40%, #8B7FD3 100%)',
      }}
    >
      {/* Subtle floating elements - just 6 for clean look */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-40">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-xl"
            style={{
              left: `${15 + (i * 15)}%`,
              top: `${10 + (i % 3) * 30}%`,
            }}
            animate={{
              y: [0, -15, 0],
              opacity: [0.4, 0.7, 0.4],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'easeInOut',
            }}
          >
            {['✨', '⭐', '🌟'][i % 3]}
          </motion.div>
        ))}
      </div>

      {/* Logo Section */}
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="text-center mb-16"
      >
        {/* Sparkle decorations - minimal */}
        <div className="relative inline-block">
          <motion.span
            className="absolute -left-6 -top-2 text-lg opacity-80"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            ✨
          </motion.span>
          <motion.span
            className="absolute -right-6 -top-2 text-lg opacity-80"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
          >
            ✨
          </motion.span>

          {/* Main Logo Text */}
          <h1
            className="text-5xl md:text-6xl font-black tracking-wide"
            style={{
              color: '#F7C948',
              textShadow: '2px 2px 0 #D97706, 4px 4px 8px rgba(0,0,0,0.15)',
              fontFamily: "'Nunito', 'Comic Sans MS', cursive",
            }}
          >
            peque<span style={{ color: '#FBBF24' }}>Mente</span>
          </h1>
        </div>

        {/* Tagline */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-xl text-white/80 mt-3 italic font-medium"
        >
          {t('game.tagline')}
        </motion.p>
      </motion.div>

      {/* Loading Section - centered with more space */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="w-56 md:w-72 text-center"
      >
        {/* Loading text */}
        <p className="text-white/90 text-base mb-3 font-medium">
          {loadingText}
        </p>

        {/* Clean progress bar */}
        <div className="relative h-3 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #F7C948, #FBBF24, #F7C948)',
            }}
            transition={{ duration: 0.1 }}
          />
          {/* Subtle shimmer */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
        </div>

        {/* Progress percentage */}
        <p className="text-white/70 text-sm mt-2">
          {Math.round(progress)}%
        </p>
      </motion.div>

      {/* Minimal bottom decoration */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-10 text-2xl"
      >
        <motion.span
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          🌱
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

