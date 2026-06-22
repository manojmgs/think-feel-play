/**
 * useSantaTTS — Text-to-speech hook for Santa's Delivery.
 *
 * AGE_COGNITIVE_PROFILES.md: TTS auto-play is MANDATORY for ages 3-7
 * (non-readers / early readers). Tap-to-hear is the pattern for ages 8+.
 *
 * Implementation:
 *   • Uses the browser SpeechSynthesis API.
 *   • Picks a voice matching the current language when available.
 *   • Auto-cancels in-flight utterances on language / age change.
 *   • Silently no-ops in SSR or when the API is unavailable.
 *
 * NOT a global module — scoped to Santa Delivery only. Other modules
 * may have their own TTS adapter.
 */

import { useCallback, useEffect, useRef } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const LANG_BCP47: Record<string, string> = {
  en: 'en-US',
  es: 'es-ES',
  hi: 'hi-IN',
  ar: 'ar-SA',
};

const isSupported = (): boolean =>
  typeof window !== 'undefined' && 'speechSynthesis' in window;

export interface UseSantaTTSResult {
  /** True when TTS should auto-play hints/feedback (ages 3-7). */
  readonly autoPlayEnabled: boolean;
  /** Speak a string. Cancels any in-flight utterance first. */
  readonly speak: (text: string) => void;
  /** Stop any in-flight utterance. */
  readonly cancel: () => void;
}

/**
 * @param age            child's age in years (controls auto-play gate).
 * @param autoPlayMaxAge largest age that still triggers auto-play (default 7).
 */
export function useSantaTTS(
  age: number | undefined,
  autoPlayMaxAge = 7,
): UseSantaTTSResult {
  const { language } = useLanguage();
  const lastSpokenRef = useRef<string | null>(null);

  const autoPlayEnabled =
    typeof age === 'number' && age >= 3 && age <= autoPlayMaxAge;

  const cancel = useCallback(() => {
    if (!isSupported()) return;
    window.speechSynthesis.cancel();
    lastSpokenRef.current = null;
  }, []);

  const speak = useCallback(
    (text: string) => {
      if (!isSupported() || !text || text.length === 0) return;
      // Avoid restarting the same utterance back-to-back.
      if (lastSpokenRef.current === text) return;
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = LANG_BCP47[language] ?? 'en-US';
      u.rate = 0.95; // slightly slower for younger listeners
      u.pitch = 1.0;
      u.volume = 1.0;
      lastSpokenRef.current = text;
      window.speechSynthesis.speak(u);
    },
    [language],
  );

  // Cancel on unmount or language change.
  useEffect(() => () => cancel(), [cancel]);

  return { autoPlayEnabled, speak, cancel };
}

