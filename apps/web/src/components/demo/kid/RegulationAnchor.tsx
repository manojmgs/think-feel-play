/**
 * RegulationAnchor — Age-appropriate mindfulness / breathing exercise.
 *
 * MANDATORY: No EQ question is served until this step completes.
 * Cite: THINKING_OS_DESIGN_MASTER.md §5 — "REGULATE BEFORE YOU RELATE"
 *
 * Ages 3-5:  Belly breathing animation — child taps along (3 taps)
 * Ages 5-7:  Counting breath — child taps a number (1-2-3-4)
 * Ages 8+:   Box breathing — child follows a visual timer
 *
 * @module components/demo/kid/RegulationAnchor
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { AgeGroup } from '@/services/storage/demoKidStore';

interface RegulationAnchorProps {
  ageGroup: AgeGroup;
  childName: string;
  onComplete: () => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getAnchordConfig(ageGroup: AgeGroup) {
  if (ageGroup === '3-5') {
    return { type: 'belly' as const, tapsRequired: 3, label: 'Belly Breathing' };
  }
  if (ageGroup === '6-7') {
    return { type: 'count' as const, tapsRequired: 4, label: 'Counting Breaths' };
  }
  return { type: 'box' as const, tapsRequired: 4, label: 'Box Breathing' };
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function BellyBreathing({ onComplete }: { onComplete: () => void }) {
  const [taps, setTaps] = useState(0);
  const REQUIRED = 3;

  const handleTap = () => {
    const next = taps + 1;
    setTaps(next);
    if (next >= REQUIRED) {
      setTimeout(onComplete, 600);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-center text-lg font-medium text-foreground">
        Put your hands on your tummy. Tap the bear each time it gets big! 🐻
      </p>
      <motion.button
        onClick={handleTap}
        animate={{ scale: taps % 2 === 0 ? [1, 1.3, 1] : 1 }}
        transition={{ duration: 2, repeat: Infinity, repeatType: 'loop' }}
        className="w-32 h-32 rounded-full bg-amber-200 border-4 border-amber-400 text-6xl flex items-center justify-center shadow-lg cursor-pointer select-none"
        aria-label="Tap the bear for belly breathing"
      >
        🐻
      </motion.button>
      <div className="flex gap-2">
        {Array.from({ length: REQUIRED }).map((_, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-colors ${i < taps ? 'bg-green-400' : 'bg-muted'}`}
          />
        ))}
      </div>
      <p className="text-muted-foreground text-sm">{taps}/{REQUIRED} breaths</p>
    </div>
  );
}

function CountingBreath({ onComplete }: { onComplete: () => void }) {
  const [count, setCount] = useState(0);
  const REQUIRED = 4;

  const handleTap = (n: number) => {
    if (n === count + 1) {
      const next = n;
      setCount(next);
      if (next >= REQUIRED) {
        setTimeout(onComplete, 600);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-center text-lg font-medium text-foreground">
        Breathe in slowly and tap the numbers in order: 1 → 2 → 3 → 4 🌬️
      </p>
      <div className="grid grid-cols-2 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <motion.button
            key={n}
            onClick={() => handleTap(n)}
            whileTap={{ scale: 0.92 }}
            className={`w-20 h-20 rounded-2xl text-3xl font-black shadow-md transition-colors ${
              n <= count
                ? 'bg-green-400 text-white border-green-500'
                : n === count + 1
                  ? 'bg-primary text-primary-foreground border-primary animate-pulse'
                  : 'bg-muted text-muted-foreground border-border'
            } border-2`}
            aria-label={`Breath count ${n}`}
            disabled={n !== count + 1}
          >
            {n}
          </motion.button>
        ))}
      </div>
      <p className="text-muted-foreground text-sm">{count}/4 breaths counted</p>
    </div>
  );
}

function BoxBreathing({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<'in' | 'hold-in' | 'out' | 'hold-out'>('in');
  const [cycles, setCycles] = useState(0);
  const [progress, setProgress] = useState(0);
  const REQUIRED_CYCLES = 1;
  const PHASE_DURATION_MS = 4000;
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const phaseOrder: Array<typeof phase> = ['in', 'hold-in', 'out', 'hold-out'];
  const phaseLabels: Record<typeof phase, string> = {
    'in': 'Breathe IN',
    'hold-in': 'Hold',
    'out': 'Breathe OUT',
    'hold-out': 'Hold',
  };

  useEffect(() => {
    const startTime = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(elapsed / PHASE_DURATION_MS, 1);
      setProgress(pct);

      if (pct >= 1) {
        clearInterval(timerRef.current!);
        const currentIndex = phaseOrder.indexOf(phase);
        const nextIndex = (currentIndex + 1) % phaseOrder.length;

        if (nextIndex === 0) {
          const newCycles = cycles + 1;
          setCycles(newCycles);
          if (newCycles >= REQUIRED_CYCLES) {
            setTimeout(onComplete, 600);
            return;
          }
        }

        setPhase(phaseOrder[nextIndex]);
        setProgress(0);
      }
    }, 50);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, cycles]);

  const circumference = 2 * Math.PI * 45;

  return (
    <div className="flex flex-col items-center gap-6">
      <p className="text-center text-lg font-medium text-foreground">
        Follow the circle. Breathe with the rhythm. 🌀
      </p>
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-muted)" strokeWidth="8" />
          <motion.circle
            cx="50" cy="50" r="45"
            fill="none"
            stroke="var(--color-primary)"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl">
            {phase === 'in' || phase === 'hold-in' ? '🫁' : '💨'}
          </span>
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.p
          key={phase}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="text-xl font-bold text-primary"
        >
          {phaseLabels[phase]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

/** Regulation Anchor — must complete before any EQ questions are shown. */
export function RegulationAnchor({ ageGroup, childName, onComplete }: RegulationAnchorProps) {
  const config = getAnchordConfig(ageGroup);
  const [anchorDone, setAnchorDone] = useState(false);

  const handleAnchorComplete = () => {
    setAnchorDone(true);
    setTimeout(onComplete, 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-8 py-8 px-4 max-w-sm mx-auto"
    >
      <div className="text-center">
        <h2 className="text-2xl font-black text-foreground mb-2">
          Let's get ready, {childName}! ✨
        </h2>
        <p className="text-muted-foreground text-sm">
          {config.label} — every great thinker starts here
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!anchorDone ? (
          <motion.div
            key="anchor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full"
          >
            {config.type === 'belly' && (
              <BellyBreathing onComplete={handleAnchorComplete} />
            )}
            {config.type === 'count' && (
              <CountingBreath onComplete={handleAnchorComplete} />
            )}
            {config.type === 'box' && (
              <BoxBreathing onComplete={handleAnchorComplete} />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-4"
          >
            <div className="text-5xl mb-3">🌟</div>
            <p className="text-lg font-bold text-foreground">
              Your brain is ready!
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Let's start thinking together…
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

