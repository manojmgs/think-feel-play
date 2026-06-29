// @languagebee-mode
/**
 * useFeedbackAdvance — shared post-answer advance controller (MODULE_BIBLE §2).
 *
 * Encapsulates the "show feedback then advance" timing for every game so the
 * games stay UI-only and free of magic numbers (DRY). On a miss for 8+ learners
 * it waits for an explicit tap (requireTap) with a long safety auto-advance.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveFeedbackTiming, type FeedbackQuality, type FeedbackTiming } from '../engine/feedbackTiming';

export interface FeedbackAdvance {
  /** True while the child must tap "Next" to continue (8+ misses). */
  readonly needsTap: boolean;
  /** Schedule advance for this answer; returns the resolved timing (for toast duration). */
  readonly schedule: (qualityRank: FeedbackQuality, onAdvance: () => void) => FeedbackTiming;
  /** Advance immediately (tap "Next" or skip). */
  readonly advanceNow: () => void;
}

export function useFeedbackAdvance(ageBand: string): FeedbackAdvance {
  const [needsTap, setNeedsTap] = useState(false);
  const timerRef = useRef<number | null>(null);
  const advanceRef = useRef<(() => void) | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const advanceNow = useCallback(() => {
    clear();
    setNeedsTap(false);
    advanceRef.current?.();
    advanceRef.current = null;
  }, [clear]);

  const schedule = useCallback(
    (qualityRank: FeedbackQuality, onAdvance: () => void): FeedbackTiming => {
      clear();
      const timing = resolveFeedbackTiming(ageBand, qualityRank);
      advanceRef.current = onAdvance;
      setNeedsTap(timing.requireTap);
      timerRef.current = window.setTimeout(advanceNow, timing.autoAdvanceMs);
      return timing;
    },
    [ageBand, clear, advanceNow],
  );

  useEffect(() => clear, [clear]);

  return { needsTap, schedule, advanceNow };
}
