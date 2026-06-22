/**
 * useSystemAdminSessionGuard — enforces the 8-hour hard session timeout
 * for users with the SystemAdmin role.
 *
 * From 03_auth_session_architecture.md:
 *   - 8 hours hard timeout (security requirement)
 *   - No "keep me signed in"
 *   - Every login time stored in safeStorage under 'system_admin_login_time'
 *
 * Mount this hook in any layout/page that SystemAdmin users can reach.
 * It checks on mount and refreshes the check every minute.
 */

import { useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { AuthRole } from '@/contexts/AuthCore';
import { safeStorage } from '@/lib/safeStorage';
import { supabase } from '@/lib/supabase';
import { AUTH_ROUTES } from '@/constants/authRoutes';
import { toast } from 'sonner';

const SYSTEM_ADMIN_LOGIN_TIME_KEY = 'system_admin_login_time';
const SESSION_HOURS = 8;
const SESSION_MS = SESSION_HOURS * 60 * 60 * 1000;
const CHECK_INTERVAL_MS = 60_000; // re-check every minute

type SupabaseFactor = { factor_type?: string; type?: string };

export function isLocalDevMfaBypassEnabled(): boolean {
  return import.meta.env.DEV === true && import.meta.env.VITE_DEV_BYPASS === 'true';
}

/** Read whether a Supabase user/session exposes a TOTP MFA factor. */
export function hasTotpMfa(user: unknown): boolean {
  if (!user || typeof user !== 'object') return false;

  const factors = (user as { factors?: unknown }).factors;
  if (!Array.isArray(factors)) return false;

  return factors.some((factor: unknown) => {
    if (!factor || typeof factor !== 'object') return false;
    const typedFactor = factor as SupabaseFactor;
    return typedFactor.factor_type === 'totp' || typedFactor.type === 'totp';
  });
}

/** Enforce the MFA requirement for SystemAdmin users. */
export async function enforceSystemAdminMfa(navigate: ReturnType<typeof useNavigate>): Promise<boolean> {
  const { data } = await supabase.auth.getUser();
  if (hasTotpMfa(data.user)) return true;

  await supabase.auth.signOut();
  navigate(`${AUTH_ROUTES.LOGIN}?error=mfa_required`, { replace: true });
  toast.error('Admin accounts require two-factor authentication. Please set up an authenticator app.');
  return false;
}

/**
 * Enforces systematic 8-hour session expiry for SystemAdmin.
 * Call this hook inside any layout that wraps the /system-admin routes.
 */
export function useSystemAdminSessionGuard(): void {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSystemAdmin =
    user?.roles?.includes(AuthRole.SystemAdmin) ||
    user?.role === AuthRole.SystemAdmin ||
    user?.roles?.includes(AuthRole.Admin);

  const checkTimeout = useCallback((): void => {
    const loginTime = parseInt(safeStorage.get(SYSTEM_ADMIN_LOGIN_TIME_KEY) ?? '0', 10);
    const elapsed = Date.now() - loginTime;
    if (elapsed >= SESSION_MS) {
      safeStorage.remove(SYSTEM_ADMIN_LOGIN_TIME_KEY);
      void supabase.auth.signOut().then(() => {
        navigate(AUTH_ROUTES.LOGIN, { replace: true });
        toast.error('Session expired', {
          description: `Admin sessions expire after ${SESSION_HOURS} hours. Please sign in again.`,
        });
      });
    }
  }, [navigate]);

  useEffect(() => {
    if (!isSystemAdmin) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;
    const localDevMfaBypassEnabled = isLocalDevMfaBypassEnabled();

    const runGuard = async (): Promise<void> => {
      if (localDevMfaBypassEnabled) {
        console.info('[SystemAdminGuard] Local dev MFA bypass enabled');
      } else {
        const allowed = await enforceSystemAdminMfa(navigate);
        if (!allowed) return;
      }

      const stored = safeStorage.get(SYSTEM_ADMIN_LOGIN_TIME_KEY);
      if (!stored) {
        safeStorage.set(SYSTEM_ADMIN_LOGIN_TIME_KEY, Date.now().toString());
        return;
      }

      // Immediate check, then every minute.
      checkTimeout();
      intervalId = setInterval(checkTimeout, CHECK_INTERVAL_MS);
    };

    void runGuard();
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [checkTimeout, isSystemAdmin, navigate]);
}

