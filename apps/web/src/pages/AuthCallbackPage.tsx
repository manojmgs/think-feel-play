import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { consumePostAuthRedirect, consumePreAuthRoute, LOGIN_ROUTE } from '@/constants/authRoutes';
import { useAuth } from '@/contexts/useAuth';
import { routeAuthenticatedSession, useAuthCallbackSession } from './authCallback.helpers';
import { AuthCallbackCard } from './AuthCallbackCard';

/** Complete Supabase email/OAuth redirect flows and return the parent to the app. */
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { errorMessage, sessionUser } = useAuthCallbackSession();
  const rememberedPathRef = useRef<string | null>(consumePreAuthRoute(consumePostAuthRedirect('')) || null);


  useEffect(() => {
    if (!sessionUser || !isAuthenticated) return;
    void routeAuthenticatedSession(sessionUser, rememberedPathRef.current).then((route) => {
      if (route) navigate(route, { replace: true });
    });
  }, [isAuthenticated, navigate, sessionUser]);

  return <AuthCallbackCard errorMessage={errorMessage} onHome={() => navigate('/', { replace: true })} onLogin={() => navigate(LOGIN_ROUTE, { replace: true })} />;
}



