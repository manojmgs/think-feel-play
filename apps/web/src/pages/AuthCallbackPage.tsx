import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { consumePostAuthRedirect, consumePreAuthRoute, LOGIN_ROUTE } from '@/constants/authRoutes';
import { useAuth } from '@/contexts/useAuth';
import { routeAuthenticatedSession, useAuthCallbackSession } from './authCallback.helpers';
import { AuthCallbackCard } from './AuthCallbackCard';
import { safeStorage } from '@/lib/safeStorage';
import { supabase } from '@/lib/supabase';

/** Complete Supabase email/OAuth redirect flows and return the parent to the app. */
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { errorMessage, sessionUser } = useAuthCallbackSession();
  const rememberedPathRef = useRef<string | null>(consumePreAuthRoute(consumePostAuthRedirect('')) || null);


  useEffect(() => {
    if (!sessionUser || !isAuthenticated) return;

    const pendingDemoId = safeStorage.get('pending_demo_migration');
    if (pendingDemoId) {
      safeStorage.remove('pending_demo_migration');
      safeStorage.remove('demo_converting');

      void supabase.auth.getSession().then(({ data }) => {
        const accessToken = data.session?.access_token;
        if (!accessToken) return;

        void fetch('/api/demo-session-convert', {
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
      });

      navigate('/parent', { replace: true });
      return;
    }

    void routeAuthenticatedSession(sessionUser, rememberedPathRef.current).then((route) => {
      if (route) navigate(route, { replace: true });
    });
  }, [isAuthenticated, navigate, sessionUser]);

  return <AuthCallbackCard errorMessage={errorMessage} onHome={() => navigate('/', { replace: true })} onLogin={() => navigate(LOGIN_ROUTE, { replace: true })} />;
}



