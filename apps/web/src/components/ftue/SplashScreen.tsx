/**
 * SplashScreen - Magical Entry Animation
 *
 * FTUE Screen 1: First thing users see when launching the app
 *
 * Features:
 * - Full-screen gradient (sky blue → purple)
 * - Logo with bounce animation
 * - Sparkle particles floating upward
 * - Gentle chime + ambient music (optional)
 * - Loading progress bar
 * - Auto-advances after 2-3 seconds
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTTS } from '@/hooks/useTTS';
import Sparkles from '@/components/game/Sparkles';

interface SplashScreenProps {
  onComplete: () => void;
  duration?: number; // milliseconds, default 4000
}

const SPLASH_COPY = {
  en: {
    tagline: 'Think · Feel · Play',
    loading: 'Waking up your Thinking OS…',
    cta: "Let's go →",
  },
  es: {
    tagline: 'Piensa · Siente · Juega',
    loading: 'Despertando tu Thinking OS…',
    cta: 'Vamos →',
  },
  hi: {
    tagline: 'सोचो · महसूस करो · खेलो',
    loading: 'आपका Thinking OS जाग रहा है…',
    cta: 'चलें →',
  },
  ar: {
    tagline: 'فكّر · اشعر · العب',
    loading: 'جارٍ إيقاظ نظام التفكير لديك…',
    cta: 'هيا بنا →',
  },
  de: {
    tagline: 'Denken · Fühlen · Spielen',
    loading: 'Dein Thinking OS wacht auf…',
    cta: 'Los geht’s →',
  },
  fr: {
    tagline: 'Pense · Ressens · Joue',
    loading: 'Réveil de ton Thinking OS…',
    cta: 'On y va →',
  },
} as const;

export function SplashScreen({ onComplete, duration = 4000 }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const { playMagic } = useDeviceFeedback();
  const { language } = useLanguage();
  const { speak, ttsAvailable } = useTTS({ language, ageGroup: '3-5' });
  const hasStartedRef = useRef(false);
  const hasNarratedRef = useRef(false);

  const copy = SPLASH_COPY[language] ?? SPLASH_COPY.en;

  const finishSplash = useCallback(() => {
    setIsVisible(false);
    setTimeout(onComplete, 500);
  }, [onComplete]);

  const narrateTagline = useCallback(async () => {
    if (hasNarratedRef.current || !ttsAvailable) {
      return;
    }

    hasNarratedRef.current = true;

    try {
      await speak(copy.tagline, { lang: language });
    } catch {
      // Silent fallback — splash audio must never block FTUE progression.
    }
  }, [copy.tagline, language, speak, ttsAvailable]);

  useEffect(() => {
    if (hasStartedRef.current) {
      return undefined;
    }

    hasStartedRef.current = true;

    // Play magical sound on mount
    playMagic();

    const narrationTimer = setTimeout(() => {
      void narrateTagline();
    }, 250);

    // Animate progress bar
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 2;
      });
    }, duration / 50);

    // Auto-advance after duration
    const timer = setTimeout(() => {
      finishSplash();
    }, duration);

    return () => {
      clearTimeout(narrationTimer);
      clearInterval(progressInterval);
      clearTimeout(timer);
    };
  }, [duration, narrateTagline, finishSplash, playMagic]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, #FFF8EE 0%, #F6D6A8 100%)',
          }}
        >
          {/* Sparkle Particles */}
          <div className="absolute inset-0 pointer-events-none">
            <Sparkles count={25} />
          </div>

          {/* Logo Container */}
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 20,
              delay: 0.2,
            }}
            className="relative z-10 text-center"
          >
            {/* Stars around logo */}
            <motion.span
              animate={{
                rotate: 360,
                scale: [1, 1.2, 1],
              }}
              transition={{
                rotate: { duration: 8, repeat: Infinity, ease: 'linear' },
                scale: { duration: 2, repeat: Infinity },
              }}
              className="absolute -left-8 -top-4 text-4xl"
            >
              🌟
            </motion.span>
            <motion.span
              animate={{
                rotate: -360,
                scale: [1, 1.3, 1],
              }}
              transition={{
                rotate: { duration: 10, repeat: Infinity, ease: 'linear' },
                scale: { duration: 2.5, repeat: Infinity },
              }}
              className="absolute -right-8 -top-4 text-4xl"
            >
              🌟
            </motion.span>

            {/* Brand Name */}
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-black text-white drop-shadow-lg">
              <span className="text-4xl sm:text-5xl md:text-6xl text-amber-900">peque</span>
              <span className="text-orange-500">Mente</span>
            </h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-3 text-lg sm:text-xl text-amber-950/90 font-medium"
            >
              {copy.tagline}
            </motion.p>
          </motion.div>

          {/* Loading Section */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="absolute bottom-20 left-0 right-0 px-12 text-center"
          >
            <button
              type="button"
              onClick={finishSplash}
              className="mb-4 rounded-full bg-amber-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-600"
            >
              {copy.cta}
            </button>

            <p className="text-amber-950/80 text-sm mb-3">{copy.loading}</p>

            {/* Progress Bar */}
            <div className="w-full max-w-xs mx-auto h-2 bg-white/40 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-amber-500 rounded-full"
                initial={{ width: '0%' }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            <p className="text-amber-950/60 text-xs mt-2">{progress}%</p>
          </motion.div>

          {/* Floating decorative elements */}
          <motion.div
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-20 left-10 text-6xl opacity-50"
          >
            ✨
          </motion.div>
          <motion.div
            animate={{ y: [10, -10, 10] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-32 right-12 text-5xl opacity-40"
          >
            💫
          </motion.div>
          <motion.div
            animate={{ y: [-5, 15, -5] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-40 left-8 text-4xl opacity-30"
          >
            ⭐
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SplashScreen;
