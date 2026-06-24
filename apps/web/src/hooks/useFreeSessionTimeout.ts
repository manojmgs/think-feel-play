/**
 * useFreeSessionTimeout — Auto-logout free-tier users after 30 minutes.
 *
 * ARCHITECT ALIGNMENT (April 2026):
 * - Free tier users get 30 minutes of total session time per day.
 * - After 30 minutes, the session is ended and the user is logged out.
 * - Premium/teacher/college users are exempt.
 * - Uses playtimeLimit service for tracking (already integrated).
 *
 * The hook tracks elapsed time since mount and triggers logout when the
 * cumulative daily playtime exceeds FREE_SESSION_LIMIT_SECONDS.
 */

import { useEffect, useRef, useCallback } from 'react';
import { remainingSeconds, recordSeconds } from '@/services/playtimeLimit';
import { toast } from 'sonner';

export interface FreeSessionTimeoutConfig {
  /** Profile ID for playtime tracking */
  profileId: string;
  /**
   * Skip the localStorage timeout entirely. True for authenticated
   * (server-tracked) sessions where session_windows is canonical; the local
   * timeout then governs guest/demo sessions only.
   */
  disabled: boolean;
  /** Callback invoked when the session times out (e.g., redirect to login) */
  onTimeout: () => void;
  /** Whether the session is currently active (in a playing phase) */
  isActive: boolean;
}


/** Warning at 5 minutes remaining */
const WARNING_THRESHOLD_SECONDS = 5 * 60;

export function useFreeSessionTimeout(config: FreeSessionTimeoutConfig) {
  const { profileId, disabled, onTimeout, isActive } = config;
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const warningShownRef = useRef(false);
  const elapsedRef = useRef(0);

  const cleanup = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    // Flush accumulated seconds
    if (elapsedRef.current > 0) {
      recordSeconds(profileId, elapsedRef.current);
      elapsedRef.current = 0;
    }
  }, [profileId]);

  useEffect(() => {
    // Server-tracked (authenticated) or otherwise exempt sessions skip the
    // local timeout — session_windows is canonical for them.
    if (disabled || !isActive) {
      cleanup();
      warningShownRef.current = false;
      return;
    }

    // Check initial remaining time
    const remaining = remainingSeconds(profileId);
    if (remaining <= 0) {
      toast('⏰ Time for a break!', {
        description: 'You\'ve reached your daily learning time. Come back tomorrow for more adventures!',
        duration: 6000,
      });
      onTimeout();
      return;
    }

    // Start interval — tick every second
    elapsedRef.current = 0;
    warningShownRef.current = false;

    intervalRef.current = setInterval(() => {
      elapsedRef.current += 1;

      // Flush every 5 seconds to persist
      if (elapsedRef.current >= 5) {
        recordSeconds(profileId, elapsedRef.current);
        elapsedRef.current = 0;
      }

      const currentRemaining = remainingSeconds(profileId);

      // Show 5-minute warning
      if (
        !warningShownRef.current &&
        currentRemaining <= WARNING_THRESHOLD_SECONDS &&
        currentRemaining > 0
      ) {
        warningShownRef.current = true;
        const minutesLeft = Math.ceil(currentRemaining / 60);
        toast('⏰ Almost time for a break!', {
          description: `You have about ${minutesLeft} minute${minutesLeft > 1 ? 's' : ''} of learning time left today.`,
          duration: 4000,
        });
      }

      // Timeout reached
      if (currentRemaining <= 0) {
        cleanup();
        toast('⏰ Time for a break!', {
          description: 'You\'ve had a great learning session! Come back tomorrow for more adventures.',
          duration: 6000,
        });
        onTimeout();
      }
    }, 1000);

    return cleanup;
  }, [profileId, disabled, isActive, onTimeout, cleanup]);

  return {
    /** Remaining seconds for this profile's daily session */
    remaining: remainingSeconds(profileId),
    /** Whether the free-tier timeout is active */
    isTracking: !disabled && isActive,
  };
}

