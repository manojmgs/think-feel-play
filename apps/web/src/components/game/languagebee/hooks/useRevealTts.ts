// @languagebee-mode
/**
 * LanguageBee — reveal pronunciation hook.
 *
 * Pedagogy: the highest-value moment to hear a target word is at *feedback*,
 * AFTER the child has committed an answer (preserves the retrieval/testing
 * effect). This hook speaks the correct answer in its native accent when the
 * feedback is revealed.
 *
 * Age policy mirrors the prompt TTS (engine/promptTtsPolicy): ages 3-7 hear the
 * answer automatically; 8+ tap-to-hear. Unlike the prompt hook it NEVER blocks —
 * the answer is already given, so this is purely reinforcing input.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import { speakSequence, stopSpeaking, type SpeechSegment } from '@/lib/tts';
import { resolvePromptTtsConfig } from '../engine/promptTtsPolicy';

export interface UseRevealTtsResult {
  /** True while the answer is being spoken. */
  isSpeaking: boolean;
  /** Manually (re)play the answer aloud (tap-to-hear). */
  replay: () => void;
}

/** Brief delay so the answer voice does not collide with the feedback chime. */
const REVEAL_DELAY_MS = 350;

const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

export function useRevealTts(
  ageBand: AgeBand,
  segments: readonly SpeechSegment[],
  active: boolean,
): UseRevealTtsResult {
  const config = resolvePromptTtsConfig(ageBand);
  const [isSpeaking, setIsSpeaking] = useState(false);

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
      () => setIsSpeaking(false),
      () => setIsSpeaking(false),
    );
  }, []);

  // Auto-play once the feedback is revealed (ages 3-7 only, per policy).
  useEffect(() => {
    if (!active || !config.autoPlay || !segmentsKey || !ttsSupported) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) speak();
    }, REVEAL_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      cancelRef.current?.();
      cancelRef.current = null;
    };
  }, [active, segmentsKey, config.autoPlay, speak]);

  // Stop any answer speech when the component unmounts.
  useEffect(() => () => stopSpeaking(), []);

  return { isSpeaking, replay: speak };
}
