import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthModal } from '@/components/auth/AuthModal';
import { useAuth } from '@/contexts/useAuth';
import {
  resolveAuthenticatedLandingRoute,
  resolvePostAuthDestination,
} from '@/services/auth/authNavigation';
import { consumePostAuthRedirect } from '@/constants/authRoutes';
import { rememberPreAuthRoute } from '@/constants/authRoutes';

/**
 * Dedicated sign-in entry route used by verification flows and direct auth links.
 * Accepts `?email=xxx` to pre-fill the email field (e.g., when redirected from FTUE).
 *
 * FIX: Consumes the remembered post-auth redirect path (e.g. /ftue stored by
 * ParentVerification) so returning users land at the right destination after login.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [searchParams] = useSearchParams();
  const prefillEmail = searchParams.get('email') ?? '';
  const isMfaError = new URLSearchParams(location.search).get('error') === 'mfa_required';
  // Consume once on mount — sessionStorage is cleared after first read.
  const rememberedPathRef = useRef<string | null>(consumePostAuthRedirect('') || null);

  useEffect(() => {
    rememberPreAuthRoute(`${window.location.pathname}${window.location.search}${window.location.hash}`);
  }, []);

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const destination = resolvePostAuthDestination({
        rememberedPath: rememberedPathRef.current,
        isNewUser: false,
        profile: user,
      });
      navigate(destination || resolveAuthenticatedLandingRoute(user), { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, user]);

  return (
    <div className="min-h-screen bg-muted">
      {isMfaError ? (
        <div className="mx-auto max-w-xl px-4 pt-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Admin accounts require two-factor authentication. Please set up an authenticator app and try again.
          </div>
        </div>
      ) : null}
      <AuthModal
        isOpen
        initialTab="signin"
        initialEmail={prefillEmail}
        onClose={() => navigate('/', { replace: true })}
      />
    </div>
  );
}

