// @languagebee-mode
/**
 * LanguageBee — prompt Text-to-Speech hook.
 *
 * Wires the age-based prompt TTS policy (engine/promptTtsPolicy) to the browser
 * speech synthesis utility (lib/tts). For ages 3-7 the prompt auto-plays and
 * choices are blocked until speech completes (instructions §18); for 8+ it is a
 * tap-to-hear replay only.
 *
 * Safety: if the device has no speech synthesis support, OR if speech errors,
 * blocking is released so a child is never trapped on an unplayable prompt.
 */
import { useCallback, useEffect, useState } from 'react';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import { speakText, stopSpeaking } from '@/lib/tts';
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
  text: string,
  voiceLang: string,
): UsePromptTtsResult {
  const config = resolvePromptTtsConfig(ageBand);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasSpoken, setHasSpoken] = useState(false);

  const speak = useCallback(() => {
    if (!text || !ttsSupported) return;
    speakText(
      text,
      voiceLang,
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
  }, [text, voiceLang]);

  // Reset spoken state and auto-play when a new prompt appears.
  useEffect(() => {
    setHasSpoken(false);
    if (!config.autoPlay || !text || !ttsSupported) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (!cancelled) speak();
    }, config.delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      stopSpeaking();
      setIsSpeaking(false);
    };
  }, [text, config.autoPlay, config.delayMs, speak]);

  return {
    isSpeaking,
    isBlocking: config.blocking && ttsSupported && !hasSpoken,
    replay: speak,
  };
}
