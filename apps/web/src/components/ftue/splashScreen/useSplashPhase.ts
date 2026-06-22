/**
 * useSplashPhase - lifecycle hook for the boot splash screen.
 *
 * Owns the progress timer, tap-to-skip gate, one-shot narration, and the
 * deferred completion. All pure thresholds/transforms come from
 * splashScreen.domain.ts so this hook only orchestrates effects.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { useLanguage } from '@/contexts/LanguageContext';
import { useTTS } from '@/hooks/useTTS';
import {
  FINISH_DELAY_MS,
  NARRATION_DELAY_MS,
  POWER_MODULES,
  SKIP_THRESHOLD,
  canSkip,
  computeActiveModuleCount,
  nextProgress,
  progressStepMs,
} from './splashScreen.domain';

export interface UseSplashPhaseResult {
  t: (key: string, params?: Record<string, string | number>) => string;
  progress: number;
  showTap: boolean;
  isVisible: boolean;
  activeModuleCount: number;
  ctaText: string;
  finish: () => void;
  handleScreenTap: () => void;
}

export function useSplashPhase(onComplete: () => void, duration: number): UseSplashPhaseResult {
  const [progress, setProgress] = useState(0);
  const [showTap, setShowTap] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  const { playMagic } = useDeviceFeedback();
  const { language, t } = useLanguage();
  const { speak, ttsAvailable } = useTTS({ language, ageGroup: '3-5' });

  const hasStartedRef = useRef(false);
  const hasNarratedRef = useRef(false);
  const hasCompletedRef = useRef(false);

  const ctaText = t('common.ftue.launch');

  const finish = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setIsVisible(false);
    setTimeout(onComplete, FINISH_DELAY_MS);
  }, [onComplete]);

  useEffect(() => {
    if (hasStartedRef.current) return undefined;
    hasStartedRef.current = true;
    playMagic();

    if (ttsAvailable && !hasNarratedRef.current) {
      hasNarratedRef.current = true;
      setTimeout(() => {
        void speak(t('common.ftue.splash.tagline'), { lang: language }).catch(() => undefined);
      }, NARRATION_DELAY_MS);
    }

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = nextProgress(prev);
        if (next >= SKIP_THRESHOLD) {
          setShowTap(true);
        }
        if (next >= 100) {
          clearInterval(interval);
        }
        return next;
      });
    }, progressStepMs(duration));

    const timer = setTimeout(finish, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleScreenTap = useCallback(() => {
    if (canSkip(progress)) {
      finish();
    }
  }, [progress, finish]);

  return {
    t,
    progress,
    showTap,
    isVisible,
    activeModuleCount: computeActiveModuleCount(progress, POWER_MODULES.length),
    ctaText,
    finish,
    handleScreenTap,
  };
}
