// @languagebee-mode
/**
 * Bee Café sensory feedback — gentle sound + haptics for each choice.
 *
 * IMPORTANT (Commandments 1 & 4): Bee Café never marks a reply "right" or
 * "wrong". Feedback is *warmth*-based and always kind — a warm choice gets a
 * happy little chime + double tap; a shy choice gets a soft, encouraging tone,
 * never a harsh error buzz. Nothing here punishes or shames.
 *
 * Sound is synthesized with the Web Audio API (no audio assets) and haptics use
 * the Vibration API. Both are feature-detected and fully optional (mute-able);
 * the game is completely playable in silence with no vibration.
 */
import type { ChoiceWarmth } from './engine/beeCafe';

interface ToneStep {
  /** Frequency in Hz. */
  freq: number;
  /** Start offset from "now" in seconds. */
  at: number;
  /** Duration in seconds. */
  dur: number;
}

/** Gentle, kind tone sequences — rising/bright for warm, soft for shy. */
const TONES: Record<ChoiceWarmth, readonly ToneStep[]> = {
  warm: [
    { freq: 523.25, at: 0, dur: 0.16 }, // C5
    { freq: 659.25, at: 0.14, dur: 0.22 }, // E5
  ],
  neutral: [{ freq: 440.0, at: 0, dur: 0.2 }], // A4
  shy: [{ freq: 392.0, at: 0, dur: 0.24 }], // G4 — soft, not an error buzz
};

/** Gentle vibration patterns (ms). Short and kind for every warmth. */
const VIBRATION: Record<ChoiceWarmth, readonly number[]> = {
  warm: [25, 30, 25],
  neutral: [20],
  shy: [18],
};

type AudioContextCtor = typeof AudioContext;

let sharedCtx: AudioContext | null = null;

function resolveAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as Window & { webkitAudioContext?: AudioContextCtor };
  return window.AudioContext ?? w.webkitAudioContext ?? null;
}

function getAudioContext(): AudioContext | null {
  if (sharedCtx) return sharedCtx;
  const Ctor = resolveAudioContextCtor();
  if (!Ctor) return null;
  sharedCtx = new Ctor();
  return sharedCtx;
}

function playTones(steps: readonly ToneStep[]): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  // Browsers suspend the context until a user gesture; a choice tap is one.
  if (ctx.state === 'suspended') void ctx.resume();

  const now = ctx.currentTime;
  for (const step of steps) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = step.freq;

    const start = now + step.at;
    const end = start + step.dur;
    // Soft attack/decay envelope so notes never click or feel harsh.
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);

    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(end + 0.02);
  }
}

function vibrate(pattern: readonly number[]): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  navigator.vibrate([...pattern]);
}

export interface BeeCafeFeedbackOptions {
  sound: boolean;
  haptics: boolean;
}

/** Play the kind sound + haptic for a chosen warmth (both optional). */
export function playWarmthFeedback(
  warmth: ChoiceWarmth,
  options: BeeCafeFeedbackOptions,
): void {
  if (options.sound) playTones(TONES[warmth]);
  if (options.haptics) vibrate(VIBRATION[warmth]);
}
