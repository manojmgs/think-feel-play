// @languagebee-mode
/**
 * LanguageBee — prompt Text-to-Speech hook.
 *
 * Wires the age-based prompt TTS policy (engine/promptTtsPolicy) to the browser
 * speech synthesis utility (lib/tts). For ages 3-7 the prompt auto-plays and
 * choices are blocked until speech completes (instructions §18); for 8+ it is a
 * tap-to-hear replay only — but available to EVERY age so older learners can
 * still hear native pronunciation on demand.
 *
 * Prompts are passed as language-tagged {@link SpeechSegment}s so bilingual
 * prompts (instruction + target-language fragment) are each spoken in their own
 * accent, in order.
 *
 * Safety: if the device has no speech synthesis support, OR if speech errors,
 * blocking is released so a child is never trapped on an unplayable prompt.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import { speakSequence, stopSpeaking, type SpeechSegment } from '@/lib/tts';
import { resolvePromptTtsConfig } from '../engine/promptTtsPolicy';

export interface UsePromptTtsResult {
  /** True while the prompt is actively being spoken. */
  isSpeaking: boolean;
  /** True when choices should be disabled until the prompt has been heard. */
  isBlocking: boolean;
  /** Manually (re)play the prompt aloud (tap-to-hear). */
  replay: () => void;
}

const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function usePromptTts(
  ageBand: AgeBand,
  segments: readonly SpeechSegment[],
): UsePromptTtsResult {
  const config = resolvePromptTtsConfig(ageBand);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasSpoken, setHasSpoken] = useState(false);

  // Stable identity for the current prompt so effects only re-run when the
  // spoken content changes (segment arrays are rebuilt on every render).
  const segmentsKey = segments.map((s) => `${s.lang}:${s.text}`).join('|');
  const segmentsRef = useRef(segments);
  segmentsRef.current = segments;
  const cancelRef = useRef<(() => void) | null>(null);

  const speak = useCallback(() => {
    if (!ttsSupported) return;
    const segs = segmentsRef.current;
    if (segs.length === 0) return;
    cancelRef.current?.();
    cancelRef.current = speakSequence(
      segs,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setHasSpoken(true);
      },
      () => {
        // On failure, release blocking so the child is never trapped.
        setIsSpeaking(false);
        setHasSpoken(true);
      },
    );
  }, []);

  // Reset spoken state and auto-play when a new prompt appears.
  useEffect(() => {
    setHasSpoken(false);
    if (!config.autoPlay || !segmentsKey || !ttsSupported) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) speak();
    }, config.delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelRef.current?.();
      cancelRef.current = null;
      stopSpeaking();
      setIsSpeaking(false);
    };
  }, [segmentsKey, config.autoPlay, config.delayMs, speak]);

  return {
    isSpeaking,
    isBlocking: config.blocking && ttsSupported && !hasSpoken,
    replay: speak,
  };
}
