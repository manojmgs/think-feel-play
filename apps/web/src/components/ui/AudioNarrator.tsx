/**
 * AudioNarrator — Reusable TTS (Text-to-Speech) button component
 *
 * Child-friendly audio button that reads any text aloud.
 * - Auto-plays on mount when `autoPlay` is true (required for ages ≤ 7 per MODULE_BIBLE §8)
 * - Shows animated speaker icon while speaking
 * - Clicking while speaking stops playback
 * - Uses existing speakText() which handles voice selection + iOS quirks
 *
 * Usage:
 *   <AudioNarrator text="Once upon a time…" autoPlay />
 *   <AudioNarrator text={challengeText} size="lg" label="Listen" />
 *
 * @module ui
 * @compliant MODULE_BIBLE §8 — TTS auto-play for ages ≤ 7
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, Loader2 } from 'lucide-react';
import { speakText, stopSpeaking } from '@/lib/tts';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGlobalSound } from '@/contexts/GlobalSoundContext';

export interface AudioNarratorProps {
  /** The text to read aloud. Empty strings are silently ignored. */
  text: string;
  /**
   * Auto-play on mount.
   * Set true for ages ≤ 7 (voice-first requirement per MODULE_BIBLE §4).
   * A 500 ms delay is applied so the screen is visible before audio starts.
   */
  autoPlay?: boolean;
  /** Button size — affects icon + hit target. */
  size?: 'sm' | 'md' | 'lg';
  /** Optional label rendered next to the speaker icon. */
  label?: string;
  /** Extra Tailwind classes applied to the button. */
  className?: string;
  /** Aria-label override (useful for non-English interfaces). */
  ariaLabel?: string;
}

const SIZE: Record<NonNullable<AudioNarratorProps['size']>, { btn: string; icon: string }> = {
  sm: { btn: 'w-8 h-8 min-w-[32px] min-h-[32px]',   icon: 'h-4 w-4' },
  md: { btn: 'w-10 h-10 min-w-[40px] min-h-[40px]',  icon: 'h-5 w-5' },
  lg: { btn: 'w-14 h-14 min-w-[56px] min-h-[56px]',  icon: 'h-7 w-7' },
};

/**
 * AudioNarrator component.
 *
 * @param text     - Text to speak (emojis are stripped by speakText internally)
 * @param autoPlay - Play on first mount (ages ≤ 7)
 * @param size     - 'sm' | 'md' | 'lg'
 * @param label    - Optional text label next to icon
 * @param className - Additional Tailwind classes
 */
export function AudioNarrator({
  text,
  autoPlay = false,
  size = 'md',
  label,
  className = '',
  ariaLabel,
}: AudioNarratorProps) {
  const { language } = useLanguage();
  const { soundEnabled } = useGlobalSound();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const cleanupRef = useRef<(() => void) | null>(null);

  /** Start speaking and track playback state via speechSynthesis.speaking poll. */
  const speak = useCallback(() => {
    const trimmed = (text || '').trim();
    if (!trimmed) return;
    if (!soundEnabled) return; // Respect global mute

    setIsSpeaking(true);

    speakText(trimmed, language, undefined, () => {
      setIsSpeaking(false);
    });

    // Poll-based fallback in case onEnd callback is not fired (some browsers)
    const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    if (!synth) { setIsSpeaking(false); return; }

    const poll = setInterval(() => {
      if (!synth.speaking && !synth.pending) {
        setIsSpeaking(false);
        clearInterval(poll);
      }
    }, 250);

    // Safety ceiling: reset after 45 s max (long story paragraphs)
    const ceiling = setTimeout(() => {
      setIsSpeaking(false);
      clearInterval(poll);
    }, 45_000);

    cleanupRef.current = () => {
      clearInterval(poll);
      clearTimeout(ceiling);
    };
  }, [text, language, soundEnabled]);

  /** Stop playback immediately. */
  const stop = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
    cleanupRef.current?.();
    cleanupRef.current = null;
  }, []);

  /** Auto-play on mount with short delay (screen must be visible first). */
  useEffect(() => {
    if (!autoPlay || !(text || '').trim() || !soundEnabled) return;

    const timer = setTimeout(speak, 500);
    return () => clearTimeout(timer);
    // Intentionally run only when text/autoPlay change (not on every speak re-creation)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text, soundEnabled]);

  /** When sound is muted globally while we are mid-speech, stop. */
  useEffect(() => {
    if (!soundEnabled && isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      cleanupRef.current?.();
      cleanupRef.current = null;
    }
  }, [soundEnabled, isSpeaking]);

  /** Clean up on unmount. */
  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const { btn, icon } = SIZE[size];
  const hasLabel = !!label;
  const muted = !soundEnabled;
  const defaultAriaLabel = muted
    ? 'Sound is off — turn it on from the top bar'
    : isSpeaking
      ? 'Stop reading'
      : `Read aloud: ${(text || '').slice(0, 50)}`;

  return (
    <button
      type="button"
      onClick={isSpeaking ? stop : speak}
      aria-label={ariaLabel ?? defaultAriaLabel}
      title={muted ? 'Sound is muted' : (isSpeaking ? 'Stop' : 'Read aloud')}
      disabled={muted}
      className={[
        'inline-flex items-center justify-center gap-1.5',
        hasLabel ? 'px-3' : '',
        btn,
        'rounded-full',
        'border-2',
        'border-[var(--color-primary,hsl(var(--primary)))]',
        muted
          ? 'bg-[var(--color-surface-neutral,#f3f4f6)] text-[var(--color-text-secondary,#757575)] opacity-60 cursor-not-allowed'
          : 'bg-[var(--color-primary,hsl(var(--primary)))]/10 text-[var(--color-primary,hsl(var(--primary)))]',
        'transition-all duration-200',
        muted ? '' : 'hover:scale-110 hover:bg-[var(--color-primary,hsl(var(--primary)))]/20 active:scale-95',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'focus-visible:ring-[var(--color-primary,hsl(var(--primary)))]',
        className,
      ].filter(Boolean).join(' ')}
    >
      {muted ? (
        <VolumeX className={icon} />
      ) : isSpeaking ? (
        <Loader2 className={`${icon} animate-spin`} />
      ) : (
        <Volume2 className={icon} />
      )}
      {label && (
        <span className="font-semibold text-sm leading-none">{label}</span>
      )}
    </button>
  );
}

export default AudioNarrator;


