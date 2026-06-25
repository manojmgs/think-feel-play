/**
 * Hook: useTTS
 *
 * Per ARCHITECT.md §20: Every game screen that displays text to a child must use this hook.
 * Ages 3-7: auto-trigger. Ages 8+: tap-to-hear via 💬 button.
 *
 * Resolves ITTSPort from the DI container — no concrete adapter import.
 *
 * TTS Speed Configuration (ARCHITECT.md §20):
 *   '3-5':  0.75
 *   '6-7':  0.85
 *   '8-10': 1.0
 *   '11-13':1.0
 *   '14-18':1.0
 */

import { useState, useCallback, useRef, useEffect, useContext } from 'react';
import { ServiceContext } from '@/hooks/useService';
import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from '@/tokens';
import type { ITTSPort } from '@pequemente/shared/ports/ITTSPort';

const TTS_SPEED_BY_AGE: Record<string, number> = {
  '3-5': 0.75,
  '6-7': 0.85,
  '8-10': 1.0,
  '11-13': 1.0,
  '14-18': 1.0,
};

interface UseTTSOptions {
  ageGroup?: string;
  language?: string;
}

export function useTTS(options: UseTTSOptions = {}) {
  const fallbackTts = {
    isAvailable: () => false,
    speak: async () => {},
    stop: () => {},
    isSpeaking: () => false,
    getAvailableVoices: () => [],
  } satisfies ITTSPort;
  const container = useContext(ServiceContext) ?? ServiceContainer;
  let tts: ITTSPort = fallbackTts;
  try {
    tts = container.resolve<ITTSPort>(TOKENS.TTS);
  } catch {
    // use fallbackTts
  }
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsAvailable, setTtsAvailable] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    setTtsAvailable(tts.isAvailable());
    return () => { mountedRef.current = false; };
  }, [tts]);

  const speak = useCallback(
    async (text: string, overrides?: { lang?: string; rate?: number }) => {
      if (!tts.isAvailable()) {
        setTtsAvailable(false);
        throw new Error('TTS not available');
      }

      setIsSpeaking(true);

      try {
        await tts.speak(text, {
          language: overrides?.lang ?? options.language ?? 'en',
          rate: overrides?.rate ?? TTS_SPEED_BY_AGE[options.ageGroup ?? '8-10'] ?? 1.0,
          onEnd: () => { if (mountedRef.current) setIsSpeaking(false); },
          onError: () => { if (mountedRef.current) setIsSpeaking(false); },
        });
      } catch {
        if (mountedRef.current) setIsSpeaking(false);
        throw new Error('TTS speak failed');
      }
    },
    [tts, options.language, options.ageGroup],
  );

  const stop = useCallback(() => {
    tts.stop();
    setIsSpeaking(false);
  }, [tts]);

  return { speak, stop, isSpeaking, ttsAvailable };
}

