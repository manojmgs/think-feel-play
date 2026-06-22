/**
 * useModuleTTS — Text-to-Speech hook for modules.
 *
 * Handles TTS enforcement rules:
 *   - Ages 3-5: Auto-play immediately, BLOCK until complete
 *   - Ages 5-7: Auto-play after 3s delay, BLOCK until complete
 *   - Ages 8+:  Tap-to-hear only (no blocking)
 *
 * @example
 * function QuestionCard({ text, playerAge }) {
 *   const tts = useModuleTTS(playerAge);
 *
 *   useEffect(() => {
 *     tts.speak(text); // Auto-handles age rules
 *   }, [text]);
 *
 *   return (
 *     <div>
 *       {tts.isBlocking && <BlockingOverlay />}
 *       <p>{text}</p>
 *       {!tts.isAutoPlay && <button onClick={() => tts.speak(text)}>🔊</button>}
 *     </div>
 *   );
 * }
 */

import { useCallback, useRef, useState } from 'react';
import { useService } from '@/hooks/useService';
import { TOKENS } from '@/tokens';
import type { ITTSPort } from '@pequemente/shared/ports/ITTSPort';
import { resolveAgeGroup } from '@/components/game/_platform/types/ageBands';

export interface UseModuleTTSReturn {
  /** Speak text (respects age rules for timing). */
  speak: (text: string) => Promise<void>;
  /** Stop current speech. */
  stop: () => void;
  /** Whether TTS is currently speaking. */
  readonly isSpeaking: boolean;
  /** Whether TTS auto-plays for this age (3-7). */
  readonly isAutoPlay: boolean;
  /** Whether gameplay should be BLOCKED until TTS completes (3-7). */
  readonly isBlocking: boolean;
  /** Whether TTS is available on this device. */
  readonly isAvailable: boolean;
}

export function useModuleTTS(playerAge: number, language: string = 'en'): UseModuleTTSReturn {
  const tts = useService<ITTSPort>(TOKENS.TTS);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const ageGroup = resolveAgeGroup(playerAge);
  const isAutoPlay = ageGroup === '3-5' || ageGroup === '5-7';
  const shouldBlock = isAutoPlay; // Block gameplay for ages 3-7

  const speak = useCallback(async (text: string): Promise<void> => {
    if (!tts.isAvailable()) return;

    // Age 5-7: delay 3 seconds before auto-play
    const delay = ageGroup === '5-7' ? 3000 : 0;

    if (delay > 0) {
      await new Promise<void>((resolve) => {
        delayTimerRef.current = setTimeout(resolve, delay);
      });
    }

    if (shouldBlock) setIsBlocking(true);
    setIsSpeaking(true);

    try {
      await tts.speak(text, {
        language,
        rate: ageGroup === '3-5' ? 0.8 : ageGroup === '5-7' ? 0.9 : 1.0,
        onEnd: () => {
          setIsSpeaking(false);
          setIsBlocking(false);
        },
        onError: () => {
          setIsSpeaking(false);
          setIsBlocking(false);
        },
      });
    } catch {
      setIsSpeaking(false);
      setIsBlocking(false);
    }
  }, [tts, language, ageGroup, shouldBlock]);

  const stop = useCallback(() => {
    if (delayTimerRef.current) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    tts.stop();
    setIsSpeaking(false);
    setIsBlocking(false);
  }, [tts]);

  return {
    speak,
    stop,
    isSpeaking,
    isAutoPlay,
    isBlocking,
    isAvailable: tts.isAvailable(),
  };
}
