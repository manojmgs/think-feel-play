import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AuthModal } from '@/components/auth/AuthModal';
import { useAuth } from '@/contexts/useAuth';
import { resolveAuthenticatedLandingRoute } from '@/services/auth/authNavigation';

/**
 * Dedicated sign-in entry route used by verification flows and direct auth links.
 * Accepts `?email=xxx` to pre-fill the email field (e.g., when redirected from FTUE).
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [searchParams] = useSearchParams();
  const prefillEmail = searchParams.get('email') ?? '';

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      navigate(resolveAuthenticatedLandingRoute(user), { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate, user]);

  return (
    <div className="min-h-screen bg-muted">
      <AuthModal
        isOpen
        initialTab="signin"
        initialEmail={prefillEmail}
        onClose={() => navigate('/', { replace: true })}
      />
    </div>
  );
}

