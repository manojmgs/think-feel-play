import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AUTH_ROUTES, consumePostAuthRedirect, consumePreAuthRoute, LOGIN_ROUTE, rememberPasswordRecoverySession } from '@/constants/authRoutes';
import { useAuth } from '@/contexts/useAuth';
import { routeAuthenticatedSession, useAuthCallbackSession } from './authCallback.helpers';
import { AuthCallbackCard } from './AuthCallbackCard';
import { safeStorage } from '@/lib/safeStorage';
import { supabase } from '@/lib/supabase';

const DEMO_CONVERSION_ERROR_MESSAGE = 'We could not finish converting your demo yet. Please try again.';

/** Complete Supabase email/OAuth redirect flows and return the parent to the app. */
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { search } = useLocation();
  const { isAuthenticated } = useAuth();
  const { errorMessage, sessionUser } = useAuthCallbackSession();
  const [demoConversionErrorMessage, setDemoConversionErrorMessage] = useState<string | null>(null);
  const [demoConversionRetryCount, setDemoConversionRetryCount] = useState(0);
  const rememberedPathRef = useRef<string | null>(consumePreAuthRoute(consumePostAuthRedirect('')) || null);
  const isRecoveryFlow = new URLSearchParams(search).get('type') === 'recovery';

  const handleDemoConversionRetry = useCallback(() => {
    setDemoConversionErrorMessage(null);
    setDemoConversionRetryCount((count) => count + 1);
  }, []);

  const runDemoConversion = useCallback(async () => {
    if (!sessionUser || !isAuthenticated) return;

    const pendingDemoId = safeStorage.get('pending_demo_migration');
    if (!pendingDemoId) return;

    try {
      const { data } = await supabase.auth.getSession();
      const accessToken = data.session?.access_token;
      if (!accessToken) {
        setDemoConversionErrorMessage(DEMO_CONVERSION_ERROR_MESSAGE);
        return;
      }

      const response = await fetch('/api/demo-session-convert', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sessionId: pendingDemoId,
          realProfileId: sessionUser.id,
        }),
      });

      const responseBody = await response.json().catch(() => null) as { success?: boolean; error?: string } | null;
      if (!response.ok || responseBody?.success !== true) {
        console.warn('[AuthCallbackPage] Demo conversion failed', responseBody?.error ?? response.status);
        setDemoConversionErrorMessage(DEMO_CONVERSION_ERROR_MESSAGE);
        return;
      }

      safeStorage.remove('pending_demo_migration');
      safeStorage.remove('demo_converting');
      setDemoConversionErrorMessage(null);

      try {
        const route = await routeAuthenticatedSession(sessionUser, rememberedPathRef.current);
        if (route) {
          navigate(route, { replace: true });
        }
      } catch (routeError) {
        console.warn('[AuthCallbackPage] Demo conversion route resolution failed', routeError);
        navigate('/parent', { replace: true });
      }
    } catch (conversionError) {
      console.warn('[AuthCallbackPage] Demo conversion request failed', conversionError);
      setDemoConversionErrorMessage(DEMO_CONVERSION_ERROR_MESSAGE);
    }
  }, [isAuthenticated, navigate, sessionUser]);


  useEffect(() => {
    if (!sessionUser || !isAuthenticated) return;

    if (isRecoveryFlow) {
      rememberPasswordRecoverySession();
      void routeAuthenticatedSession(sessionUser, rememberedPathRef.current).then(() => {
        navigate(AUTH_ROUTES.RESET_PASSWORD, { replace: true });
      });
      return;
    }

    const pendingDemoId = safeStorage.get('pending_demo_migration');
    if (pendingDemoId) {
      void runDemoConversion();
      return;
    }

    void routeAuthenticatedSession(sessionUser, rememberedPathRef.current).then((route) => {
      if (route) navigate(route, { replace: true });
    });
  }, [demoConversionRetryCount, isAuthenticated, navigate, runDemoConversion, sessionUser, isRecoveryFlow]);

  const callbackErrorMessage = demoConversionErrorMessage ?? errorMessage;

  return (
    <AuthCallbackCard
      errorMessage={callbackErrorMessage}
      onHome={() => navigate('/', { replace: true })}
      onLogin={() => navigate(LOGIN_ROUTE, { replace: true })}
      onRetry={demoConversionErrorMessage ? handleDemoConversionRetry : undefined}
    />
  );
}



