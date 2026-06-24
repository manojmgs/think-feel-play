/**
 * useDeviceSessionGuard — enforces the free-tier single-device rule on the client.
 *
 * Free users may only have one active session. When they log in on a second
 * device, /api/register-session sets `invalidated_at` on all prior active
 * `auth_sessions` rows. This hook polls THIS device's session row and, once it
 * sees its own row invalidated, signs the device out and returns it to login.
 *
 * Premium users' sessions are never invalidated, so this poll is a no-op for
 * them. Offline/transient read failures are ignored — the device stays signed
 * in and re-checks on the next tick.
 *
 * Mount once, app-wide, inside the Router (see App AppRoutes).
 */

import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/useAuth';
import { supabase } from '@/lib/supabase';
import { safeStorage } from '@/lib/safeStorage';
import { AUTH_ROUTES } from '@/constants/authRoutes';
import { DEVICE_SESSION_ID_KEY } from '@/pages/authCallback.helpers';

const CHECK_INTERVAL_MS = 30_000; // re-check every 30 seconds

export function useDeviceSessionGuard(): void {
  const navigate = useNavigate();
  const { session } = useAuth();
  const accessToken = session?.access_token;
  const signedOutRef = useRef(false);

  useEffect(() => {
    if (!accessToken) return;
    signedOutRef.current = false;

    const checkInvalidated = async (): Promise<void> => {
      const sessionId = safeStorage.get(DEVICE_SESSION_ID_KEY);
      if (!sessionId || signedOutRef.current) return;

      try {
        const { data, error } = await supabase
          .from('auth_sessions')
          .select('invalidated_at')
          .eq('id', sessionId)
          .maybeSingle();

        if (error || !data?.invalidated_at || signedOutRef.current) return;

        signedOutRef.current = true;
        safeStorage.remove(DEVICE_SESSION_ID_KEY);
        await supabase.auth.signOut();
        navigate(AUTH_ROUTES.LOGIN, { replace: true });
        toast('Signed out', {
          description: 'You signed in on another device. Free accounts can be used on one device at a time.',
          duration: 6000,
        });
      } catch {
        // Offline or transient error — keep the session and retry next tick.
      }
    };

    void checkInvalidated();
    const intervalId = setInterval(() => { void checkInvalidated(); }, CHECK_INTERVAL_MS);

    return () => clearInterval(intervalId);
  }, [accessToken, navigate]);
}
