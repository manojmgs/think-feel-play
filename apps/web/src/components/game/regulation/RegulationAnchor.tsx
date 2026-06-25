/**
 * RegulationAnchor
 *
 * Clinical Rule: REGULATE BEFORE YOU RELATE.
 * A child cannot answer empathy questions while dysregulated.
 *
 * This component CANNOT be skipped. There is no skip button.
 * onComplete is the only exit — fires after child interaction.
 *
 * Age formats (canonical bands — @pequemente/config/ageBands is the source of truth):
 *   3-5:   BellyBreathing — animated bear belly, child taps 3 times
 *   6-7:   CountingBreath — count 1-2-3-4, child taps each number
 *   8-10:  BoxBreathing   — animated box guides inhale/hold/exhale/hold
 *   11-13: BodyCheckIn    — child selects how their body feels (3 options)
 *   14-18: Grounding      — child selects their current state (3 options)
 *
 * TTS: auto-play for ages 3-7 (3-5: immediate, 6-7: 3-second delay)
 *      tap-to-hear for ages 8+
 *
 * Sprint K1 — Task 2
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { AGE_BAND_ORDER, type AgeBand } from '@pequemente/config/ageBands';
import { useRegulationVoice } from '@/hooks/useRegulationVoice';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface RegulationAnchorProps {
  ageBand: AgeBand;
  childName: string;
  language: string;
  onComplete: (regulationScore: number) => void;
}

// ── Greeting text by age band ─────────────────────────────────────────────────

function getGreeting(childName: string, ageBand: AgeBand): string {
  const name = childName || 'friend';
  switch (ageBand) {
    case '3-5':   return `Hi ${name}! Let's power up with three big bear breaths! 🐻`;
    case '6-7':   return `Hi ${name}! Let's charge up your focus power. Ready? ⚡`;
    case '8-10':  return `Hi ${name}! Switch on your focus shield with one box breath.`;
    case '11-13': return `Hi ${name}! Let's load your calm power — tune in to how your body feels.`;
    case '14-18': return `Hey ${name}. Take a beat to ground your focus before you dive in.`;
    default:      return `Hi ${name}! Let's power up and get ready.`;
  }
}

// ── Sub-components ─────────────────────────────────────────────────────────────

/**
 * 3-5: BellyBreathing — animated bear belly, child taps 3 times
 */
function BellyBreathing({ onDone }: { onDone: (score: number) => void }) {
  const [tapCount, setTapCount] = useState(0);
  const TARGET_TAPS = 3;

  const handleTap = () => {
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= TARGET_TAPS) onDone(5);
  };

  return (
    <div className="flex flex-col items-center gap-6" aria-label="Belly breathing exercise">
      <p className="text-2xl font-bold text-center text-purple-700">
        {tapCount < TARGET_TAPS
          ? `Tap the bear ${TARGET_TAPS - tapCount} more time${TARGET_TAPS - tapCount !== 1 ? 's' : ''}!`
          : '🎉 Calm power activated!'}
      </p>
      {/* Bear belly — large tap target (min 80x80px for ages 3-5) */}
      <button
        type="button"
        onClick={handleTap}
        disabled={tapCount >= TARGET_TAPS}
        aria-label="Tap the bear belly to breathe"
        className="w-48 h-48 rounded-full flex items-center justify-center text-8xl
          bg-amber-100 border-4 border-amber-300 shadow-lg
          active:scale-95 transition-transform
          disabled:opacity-50 disabled:cursor-not-allowed
          focus:outline-none focus:ring-4 focus:ring-amber-400"
        style={{ minWidth: 80, minHeight: 80 }}
      >
        🐻
      </button>
      <div className="flex gap-3" aria-label={`${tapCount} of ${TARGET_TAPS} breaths complete`}>
        {Array.from({ length: TARGET_TAPS }).map((_, i) => (
          <span
            key={i}
            className={`w-5 h-5 rounded-full transition-colors ${
              i < tapCount ? 'bg-purple-500' : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * 6-7: CountingBreath — count 1-2-3-4, child taps each number
 */
function CountingBreath({ onDone }: { onDone: (score: number) => void }) {
  const counts = [1, 2, 3, 4];
  const [current, setCurrent] = useState(0);

  const handleTap = () => {
    const next = current + 1;
    setCurrent(next);
    if (next >= counts.length) onDone(4);
  };

  const done = current >= counts.length;

  return (
    <div className="flex flex-col items-center gap-6" aria-label="Counting breath exercise">
      <p className="text-xl font-semibold text-center text-blue-700">
        {done ? '✨ Focus power charged!' : `Tap number ${current + 1}`}
      </p>
      <div className="flex gap-4">
        {counts.map((n, i) => (
          <button
            key={n}
            type="button"
            onClick={i === current && !done ? handleTap : undefined}
            aria-label={`Tap ${n}`}
            aria-disabled={i !== current || done}
            className={`w-20 h-20 rounded-2xl text-3xl font-bold transition-all
              ${i < current ? 'bg-blue-400 text-white scale-95' : ''}
              ${i === current && !done
                ? 'bg-blue-100 border-4 border-blue-400 text-blue-700 animate-pulse active:scale-90'
                : ''}
              ${i > current || done ? 'bg-gray-100 text-gray-400 cursor-default' : ''}
              focus:outline-none focus:ring-4 focus:ring-blue-300`}
            style={{ minWidth: 80, minHeight: 80 }}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * 8-10: BoxBreathing — animated box guides inhale/hold/exhale/hold
 *
 * ARCHITECTURE NOTE: Uses a single `uiState` object + `uiStateRef` pattern.
 * The setInterval callback reads mutable state through a ref (never stale closures)
 * and calls setState only once per tick (no nested setState inside updaters).
 * `onDone` is fired in a dedicated useEffect that runs after React commits the
 * `done: true` state — never during another component's render phase.
 * This eliminates the "Cannot update a component while rendering" React warning.
 */
const BOX_STEPS = [
  { label: 'Breathe in', count: 4, color: 'bg-teal-100 border-teal-400' },
  { label: 'Hold', count: 4, color: 'bg-yellow-100 border-yellow-400' },
  { label: 'Breathe out', count: 4, color: 'bg-blue-100 border-blue-400' },
  { label: 'Hold', count: 4, color: 'bg-purple-100 border-purple-400' },
];

interface BoxBreathingState {
  step: number;
  counter: number;
  done: boolean;
}

function BoxBreathing({ onDone }: { onDone: (score: number) => void }) {
  const [uiState, setUiState] = useState<BoxBreathingState>({
    step: 0,
    counter: BOX_STEPS[0].count,
    done: false,
  });

  // Ref always has the latest state — safe to read inside setInterval without stale closures
  const uiStateRef = useRef(uiState);
  uiStateRef.current = uiState;

  // Guard: onDone fires exactly once, AFTER React commits done=true (not during render)
  const completedRef = useRef(false);
  useEffect(() => {
    if (!uiState.done || completedRef.current) return;
    completedRef.current = true;
    onDone(4);
  }, [uiState.done, onDone]);

  // Single interval — reads current state through ref, writes state as a plain object
  // (never inside another setState's updater function → no React warning)
  useEffect(() => {
    const intervalId = setInterval(() => {
      const cur = uiStateRef.current;
      if (cur.done) {
        clearInterval(intervalId);
        return;
      }

      if (cur.counter > 1) {
        setUiState((s) => ({ ...s, counter: s.counter - 1 }));
        return;
      }

      // Counter reached 1 → advance to next step
      const nextStep = cur.step + 1;
      if (nextStep >= BOX_STEPS.length) {
        clearInterval(intervalId);
        setUiState({ step: cur.step, counter: 0, done: true });
        return;
      }

      setUiState({ step: nextStep, counter: BOX_STEPS[nextStep].count, done: false });
    }, 1000);

    return () => clearInterval(intervalId);
  // Run once on mount — uiStateRef handles reading current values without stale closures
  }, []);

  const current = BOX_STEPS[uiState.step];

  return (
    <div className="flex flex-col items-center gap-6" aria-label="Box breathing exercise">
      <p className="text-xl font-semibold text-center text-teal-700">
        {uiState.done ? '🟦 Focus shield online — ready to go!' : current.label}
      </p>
      <div
        className={`w-40 h-40 rounded-2xl border-4 flex items-center justify-center text-5xl font-bold transition-colors ${current.color}`}
        aria-live="polite"
        aria-atomic="true"
        aria-label={`${current.label}: ${uiState.counter}`}
      >
        {uiState.done ? '✓' : uiState.counter}
      </div>
      <div className="flex gap-2 mt-2">
        {BOX_STEPS.map((_, i) => (
          <span
            key={i}
            className={`w-3 h-3 rounded-full transition-colors ${
              i < uiState.step
                ? 'bg-teal-500'
                : i === uiState.step
                  ? 'bg-teal-300 animate-pulse'
                  : 'bg-gray-200'
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * 11-13: BodyCheckIn — child selects how their body feels (3 options)
 */
const BODY_CHECK_OPTIONS = [
  { emoji: '😌', label: 'Calm', score: 5 },
  { emoji: '😐', label: 'Okay', score: 3 },
  { emoji: '😤', label: 'Tense', score: 2 },
];

function BodyCheckIn({ onDone }: { onDone: (score: number) => void }) {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (score: number, index: number) => {
    setSelected(index);
    setTimeout(() => onDone(score), 400);
  };

  return (
    <div className="flex flex-col items-center gap-6" aria-label="Body check-in">
      <p className="text-xl font-semibold text-center text-indigo-700">
        Quick calm-power check — how does your body feel <em>right now</em>?
      </p>
      <div className="flex gap-4">
        {BODY_CHECK_OPTIONS.map((opt, i) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => selected === null && handleSelect(opt.score, i)}
            aria-pressed={selected === i}
            aria-label={opt.label}
            className={`flex flex-col items-center gap-2 px-6 py-4 rounded-2xl border-2 transition-all
              ${selected === i
                ? 'border-indigo-500 bg-indigo-100 scale-105'
                : 'border-gray-200 bg-white hover:border-indigo-300'}
              focus:outline-none focus:ring-4 focus:ring-indigo-300`}
            style={{ minWidth: 80, minHeight: 80 }}
          >
            <span className="text-4xl">{opt.emoji}</span>
            <span className="text-sm font-medium text-gray-600">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * 14-18: Grounding — child selects their current state (3 options)
 */
const GROUNDING_OPTIONS = [
  { emoji: '🌿', label: 'Present', score: 5 },
  { emoji: '🌊', label: 'Drifting', score: 3 },
  { emoji: '⚡', label: 'Scattered', score: 2 },
];

function Grounding({ onDone }: { onDone: (score: number) => void }) {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (score: number, index: number) => {
    setSelected(index);
    setTimeout(() => onDone(score), 400);
  };

  return (
    <div className="flex flex-col items-center gap-6" aria-label="Grounding check-in">
      <p className="text-xl font-semibold text-center text-gray-700">
        Lock in your focus — where is your attention right now?
      </p>
      <p className="text-sm text-gray-500 text-center max-w-xs">
        No right answer — just notice what's true for you.
      </p>
      <div className="flex gap-4">
        {GROUNDING_OPTIONS.map((opt, i) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => selected === null && handleSelect(opt.score, i)}
            aria-pressed={selected === i}
            aria-label={opt.label}
            className={`flex flex-col items-center gap-2 px-6 py-4 rounded-2xl border-2 transition-all
              ${selected === i
                ? 'border-slate-500 bg-slate-100 scale-105'
                : 'border-gray-200 bg-white hover:border-slate-300'}
              focus:outline-none focus:ring-4 focus:ring-slate-300`}
            style={{ minWidth: 56, minHeight: 56 }}
          >
            <span className="text-4xl">{opt.emoji}</span>
            <span className="text-sm font-medium text-gray-600">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ── RegulationAnchor (root) ───────────────────────────────────────────────────

// Bands that get auto-play TTS (3-5 immediate, 6-7 delayed). Tap-to-hear for 8+.
const AUTO_TTS_BANDS: AgeBand[] = ['3-5', '6-7'];
// Bands that use the delayed (3s) TTS start.
const DELAYED_TTS_BANDS: AgeBand[] = ['6-7'];

export function RegulationAnchor({
  ageBand,
  childName,
  language,
  onComplete,
}: RegulationAnchorProps) {
  const completedRef = useRef(false);
  const greeting = getGreeting(childName, ageBand);

  // Plays the pre-rendered ElevenLabs clip for this band; falls back to TTS.
  const { playVoice } = useRegulationVoice({ ageBand, language, fallbackText: greeting });

  // Voice auto-play rule: immediate for 3-5, 3-second delay for 6-7, tap-only for 8+
  useEffect(() => {
    if (!AUTO_TTS_BANDS.includes(ageBand)) return;

    const delay = DELAYED_TTS_BANDS.includes(ageBand) ? 3000 : 0;
    const t = setTimeout(() => {
      void playVoice();
    }, delay);

    return () => clearTimeout(t);
  // Fire once on mount only
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Only one completion — prevent double-fire
  const handleComplete = useCallback(
    (score: number) => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete(Math.min(5, Math.max(1, score)));
    },
    [onComplete],
  );

  // Tap-to-hear button for ages 8+
  const handleManualSpeak = useCallback(() => {
    void playVoice();
  }, [playVoice]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-blue-50 to-white px-6 py-10"
      role="main"
      aria-label="Regulation exercise"
    >
      {/* Header */}
      <div className="mb-8 text-center max-w-md">
        <p className="text-lg text-gray-600 leading-relaxed">{greeting}</p>

        {/* Tap-to-hear for ages 8+ (TTS mandate) */}
        {!AUTO_TTS_BANDS.includes(ageBand) && (
          <button
            type="button"
            onClick={handleManualSpeak}
            aria-label="Tap to hear instructions"
            className="mt-3 inline-flex items-center gap-2 text-sm text-blue-500 hover:text-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300 rounded"
          >
            <span aria-hidden="true">💬</span> Tap to hear
          </button>
        )}
      </div>

      {/* Age-appropriate exercise — NO skip button anywhere */}
      {ageBand === '3-5'   && <BellyBreathing onDone={handleComplete} />}
      {ageBand === '6-7'   && <CountingBreath onDone={handleComplete} />}
      {ageBand === '8-10'  && <BoxBreathing onDone={handleComplete} />}
      {ageBand === '11-13' && <BodyCheckIn onDone={handleComplete} />}
      {ageBand === '14-18' && <Grounding onDone={handleComplete} />}

      {/* Fallback for unknown bands — uses BodyCheckIn */}
      {!AGE_BAND_ORDER.includes(ageBand) && (
        <BodyCheckIn onDone={handleComplete} />
      )}
    </div>
  );
}

export default RegulationAnchor;

