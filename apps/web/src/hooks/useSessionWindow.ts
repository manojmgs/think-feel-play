/**
 * Session window hook — free-tier 30-minute session enforcement.
 *
 * Sends a heartbeat to /api/session-heartbeat every 60 seconds.
 * The server atomically increments the daily minute counter in `session_windows`.
 * When limitReached is returned, onLimitReached() is called and heartbeats stop.
 *
 * Design:
 *   - Tracking is server-side → cannot be bypassed by clearing localStorage
 *   - Premium users receive { unlimited: true } and are never limited
 *   - Offline heartbeat failures are silent — session continues locally
 *     (server will catch up when reconnected on next heartbeat)
 */

import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/useAuth';

const HEARTBEAT_INTERVAL_MS = 60_000; // 60 seconds

interface SessionWindowState {
  minutesUsed?: number;
  limitMinutes?: number;
  limitReached: boolean;
  unlimited: boolean;
}

/** Optional runtime guards for when the heartbeat should run. */
export interface UseSessionWindowOptions {
  /** Enable heartbeats only while a child session is actively running. */
  readonly isActive?: boolean;
}

export function useSessionWindow(
  onLimitReached: () => void,
  options?: UseSessionWindowOptions,
): void {
  const { session } = useAuth();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // Prevent calling onLimitReached more than once per mount
  const limitCalledRef = useRef(false);

  useEffect(() => {
    if (!session?.access_token || options?.isActive === false) return;

    limitCalledRef.current = false;

    const sendHeartbeat = async (): Promise<void> => {
      try {
        const res = await fetch('/api/session-heartbeat', {
          method: 'POST',
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (!res.ok) {
          // 401 → session expired; other errors → transient; either way, stay quiet
          return;
        }

        const data = await res.json() as SessionWindowState;

        if (data.unlimited) return; // premium — no limit to enforce

        if (data.limitReached && !limitCalledRef.current) {
          limitCalledRef.current = true;
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          onLimitReached();
        }
      } catch {
        // Offline or network error — heartbeat fails silently.
        // The session continues locally; server reconciles on reconnect.
      }
    };

    // Fire immediately, then every 60 s
    void sendHeartbeat();
    intervalRef.current = setInterval(() => { void sendHeartbeat(); }, HEARTBEAT_INTERVAL_MS);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  // Re-register if the access token changes (token refresh)
  }, [options?.isActive, session?.access_token, onLimitReached]);
}

