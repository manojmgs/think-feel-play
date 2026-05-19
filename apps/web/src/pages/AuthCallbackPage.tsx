import { useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { consumePostAuthRedirect, LOGIN_ROUTE } from '@/constants/authRoutes';
import { useAuth } from '@/contexts/useAuth';
import { supabase } from '@/lib/supabase';
import {
  isNewlyAuthenticatedUser,
  markExistingAuthenticatedSession,
  resolvePostAuthDestination,
} from '@/services/auth/authNavigation';

const CALLBACK_WAIT_MS = 1500;
const CALLBACK_EXCHANGE_WAIT_MS = 2500;
const POLL_INTERVAL_MS = 150;
const DEFAULT_CALLBACK_ERROR = 'We could not finish signing you in yet. Please try again.';

/** Best-effort device hint derived from the User-Agent string. */
function getDeviceHint(): string {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) return /Safari/.test(ua) ? 'iPhone Safari' : 'iPhone App';
  if (/Android/.test(ua)) return /Chrome/.test(ua) ? 'Android Chrome' : 'Android App';
  if (/Macintosh/.test(ua)) return 'Mac Desktop';
  if (/Windows/.test(ua)) return 'Windows Desktop';
  return 'Unknown Device';
}

/** Register the current device session server-side (free=single-device, premium=multi). */
async function registerDeviceSession(accessToken: string): Promise<void> {
  try {
    await fetch('/api/register-session', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ deviceHint: getDeviceHint() }),
    });
  } catch (err) {
    // Non-critical — if registration fails the session still works; multi-device
    // enforcement is best-effort on registration failure.
    console.warn('[AuthCallback] register-session failed', err);
  }
}

/**
 * Complete Supabase email/OAuth redirect flows and return the parent to the app.
 */
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<User | null>(null);
  const rememberedPathRef = useRef<string | null>(consumePostAuthRedirect('') || null);

  useEffect(() => {
    let isActive = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isActive && session?.user) {
        setSessionUser(session.user);
      }
    });

    void settleAuthCallback(setErrorMessage, setSessionUser, () => isActive);

    return () => {
      isActive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!sessionUser || !isAuthenticated) {
      return;
    }

    const isNewUser = isNewlyAuthenticatedUser(sessionUser);
    if (!isNewUser) {
      markExistingAuthenticatedSession();
    }

    // Register device session (multi-device enforcement for free vs premium users)
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session?.access_token) {
        void registerDeviceSession(data.session.access_token);
      }
    });

    navigate(resolvePostAuthDestination({
      rememberedPath: rememberedPathRef.current,
      isNewUser,
      profile: user,
    }), { replace: true });
  }, [isAuthenticated, navigate, sessionUser, user]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-lg">
        <div className="mb-4 flex items-center gap-3">
          {errorMessage ? (
            <AlertCircle className="h-6 w-6 text-destructive" />
          ) : (
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          )}
          <h1 className="text-xl font-semibold">
            {errorMessage ? 'Sign-in needs one more step' : 'Finishing sign-in…'}
          </h1>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">
          {errorMessage ?? 'Please wait while we safely restore your session.'}
        </p>
        <div className="flex gap-3">
          <Button className="flex-1" onClick={() => navigate('/', { replace: true })}>
            Go home
          </Button>
          <Button className="flex-1" variant="outline" onClick={() => navigate(LOGIN_ROUTE, { replace: true })}>
            Open sign-in
          </Button>
        </div>
      </div>
    </div>
  );
}

async function settleAuthCallback(
  setErrorMessage: React.Dispatch<React.SetStateAction<string | null>>,
  setSessionUser: React.Dispatch<React.SetStateAction<User | null>>,
  isActive: () => boolean,
): Promise<void> {
  const callbackError = readCallbackError();
  if (callbackError) {
    setCallbackError(setErrorMessage, isActive, callbackError);
    return;
  }

  if (await finishIfSessionReady(CALLBACK_WAIT_MS, setSessionUser, isActive)) {
    return;
  }

  const exchangeError = await exchangeCodeFromUrl();
  if (exchangeError) {
    setCallbackError(setErrorMessage, isActive, exchangeError);
    return;
  }

  if (await finishIfSessionReady(CALLBACK_EXCHANGE_WAIT_MS, setSessionUser, isActive)) {
    return;
  }

  setCallbackError(setErrorMessage, isActive, DEFAULT_CALLBACK_ERROR);
}

async function finishIfSessionReady(
  timeoutMs: number,
  setSessionUser: React.Dispatch<React.SetStateAction<User | null>>,
  isActive: () => boolean,
): Promise<boolean> {
  const session = await waitForSession(timeoutMs);
  if (!session?.user) {
    return false;
  }

  if (isActive()) {
    setSessionUser(session.user);
  }

  return true;
}

async function exchangeCodeFromUrl(): Promise<string | null> {
  const authCode = new URLSearchParams(window.location.search).get('code');
  if (!authCode) {
    return null;
  }

  const { error } = await supabase.auth.exchangeCodeForSession(authCode);
  return error?.message || null;
}

function setCallbackError(
  setErrorMessage: React.Dispatch<React.SetStateAction<string | null>>,
  isActive: () => boolean,
  message: string,
): void {
  if (isActive()) {
    setErrorMessage(message);
  }
}

function readCallbackError(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return searchParams.get('error_description')
    ?? hashParams.get('error_description')
    ?? searchParams.get('error')
    ?? hashParams.get('error');
}

async function waitForSession(timeoutMs: number): Promise<{ user: User } | null> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) {
      return { user: data.session.user };
    }
    await delay(POLL_INTERVAL_MS);
  }
  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

