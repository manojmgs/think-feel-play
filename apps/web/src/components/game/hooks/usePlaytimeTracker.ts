/**
 * usePlaytimeTracker — Tracks and records play time for demo/guest profiles.
 *
 * SRP: ONLY manages the playtime recording interval lifecycle.
 * Pure hook — no business logic beyond time accumulation.
 *
 * Batches recording every FLUSH_INTERVAL_SECONDS to avoid excessive writes.
 * Automatically starts when the game phase is "playing" and stops/flushes otherwise.
 *
 * @param profileId - Resolved profile ID for playtime attribution
 * @param isPlaying - Whether the game is in an active playing phase
 */
import { useEffect, useRef } from 'react';
import { recordSeconds, canStartSession, remainingSeconds } from '@/services/playtimeLimit';

/** Seconds to accumulate before flushing to storage. */
const FLUSH_INTERVAL_SECONDS = 5;
/** Tick interval in ms. */
const TICK_INTERVAL_MS = 1000;

export interface UsePlaytimeTrackerParams {
  /** Resolved profile/user/guest ID */
  readonly profileId: string;
  /** Whether the user is currently in an active game phase */
  readonly isPlaying: boolean;
  /** Called when the daily playtime limit is reached */
  readonly onLimitReached: () => void;
  /**
   * Skip local enforcement entirely. True for authenticated (server-tracked)
   * sessions where session_windows is the canonical cross-device counter, so
   * localStorage is a cache only. Local enforcement runs for guest/demo only.
   */
  readonly disabled: boolean;
}

export function usePlaytimeTracker({
  profileId,
  isPlaying,
  onLimitReached,
  disabled,
}: UsePlaytimeTrackerParams): void {
  const accumulatedRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    // Server-tracked (authenticated) or otherwise exempt: do not enforce the
    // localStorage limit here — the server session_windows counter is canonical.
    if (disabled) {
      flushAndStop(intervalRef, accumulatedRef, profileId);
      return;
    }

    if (!isPlaying) {
      flushAndStop(intervalRef, accumulatedRef, profileId);
      return;
    }

    if (!canStartSession(profileId)) {
      const rem = remainingSeconds(profileId);
      const minutes = Math.ceil(rem / 60);
      alert(`Demo daily limit reached. ${minutes} minutes remaining.`);
      onLimitReached();
      return;
    }

    accumulatedRef.current = 0;
    intervalRef.current = setInterval(() => {
      accumulatedRef.current += 1;
      if (accumulatedRef.current >= FLUSH_INTERVAL_SECONDS) {
        recordSeconds(profileId, accumulatedRef.current);
        accumulatedRef.current = 0;
      }
    }, TICK_INTERVAL_MS);

    return () => flushAndStop(intervalRef, accumulatedRef, profileId);
  }, [isPlaying, profileId, onLimitReached, disabled]);
}

/** Stop the interval and flush any remaining accumulated seconds. */
function flushAndStop(
  intervalRef: React.MutableRefObject<ReturnType<typeof setInterval> | null>,
  accumulatedRef: React.MutableRefObject<number>,
  profileId: string,
): void {
  if (intervalRef.current) {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }
  if (accumulatedRef.current > 0) {
    recordSeconds(profileId, accumulatedRef.current);
    accumulatedRef.current = 0;
  }
}

