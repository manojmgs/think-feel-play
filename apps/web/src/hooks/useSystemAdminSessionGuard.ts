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

import { useEffect } from 'react';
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

  useEffect(() => {
    if (!isSystemAdmin) return;

    // Record login time if not already set (first mount after sign-in)
    const stored = safeStorage.get(SYSTEM_ADMIN_LOGIN_TIME_KEY);
    if (!stored) {
      safeStorage.set(SYSTEM_ADMIN_LOGIN_TIME_KEY, Date.now().toString());
      return;
    }

    const checkTimeout = (): void => {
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
    };

    // Immediate check, then every minute
    checkTimeout();
    const interval = setInterval(checkTimeout, CHECK_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [isSystemAdmin, navigate]);
}

