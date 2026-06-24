/**
 * Auth callback helpers — keep the page component focused on orchestration.
 */

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { User } from '@supabase/supabase-js';
import { AUTH_ROUTES, resolvePostLoginRoute } from '@/constants/authRoutes';
import { FTUECloudSync } from '@/services/ftue/FTUECloudSync';
import ApiClient from '@/services/api/ApiClient';
import { markExistingAuthenticatedSession } from '@/services/auth/authNavigation';
import { clearFtueAuthResumeIntent, readFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import { safeStorage } from '@/lib/safeStorage';
import { supabase } from '@/lib/supabase';

const CALLBACK_WAIT_MS = 1500;
const CALLBACK_EXCHANGE_WAIT_MS = 2500;
const POLL_INTERVAL_MS = 150;

/** safeStorage key holding this device's auth_sessions row id (single-device guard). */
export const DEVICE_SESSION_ID_KEY = 'device_session_id';

/** Resolve a simple device hint from the current user agent. */
export function getDeviceHint(): string {
  const ua = navigator.userAgent;
  if (/iPhone|iPad/.test(ua)) return /Safari/.test(ua) ? 'iPhone Safari' : 'iPhone App';
  if (/Android/.test(ua)) return /Chrome/.test(ua) ? 'Android Chrome' : 'Android App';
  if (/Macintosh/.test(ua)) return 'Mac Desktop';
  if (/Windows/.test(ua)) return 'Windows Desktop';
  return 'Unknown Device';
}

/** Best-effort device session registration; auth still succeeds if this fails. */
export async function registerDeviceSession(accessToken: string): Promise<void> {
  try {
    const res = await fetch('/api/register-session', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ deviceHint: getDeviceHint() }),
    });
    // Persist this device's session id so useDeviceSessionGuard can detect
    // when it is invalidated by a login on another device (single-device rule).
    const data = (await res.json().catch(() => null)) as { sessionId?: string | null } | null;
    if (data?.sessionId) {
      safeStorage.set(DEVICE_SESSION_ID_KEY, data.sessionId);
    }
  } catch (error) {
    console.warn('[AuthCallback] register-session failed', error);
  }
}

/** Read any callback error from the Supabase redirect URL. */
export function readCallbackError(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return searchParams.get('error_description') ?? hashParams.get('error_description') ?? searchParams.get('error') ?? hashParams.get('error');
}

/** Complete the authenticated redirect flow once a Supabase session is available. */
export async function routeAuthenticatedSession(sessionUser: User, rememberedPath: string | null): Promise<string | null> {
  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token ?? undefined;
  const resumeIntent = readFtueAuthResumeIntent();

  try {
    const ftueStatus = await ApiClient.ftue.getStatus();
    if (ftueStatus.data?.completed !== true) {
      return AUTH_ROUTES.FTUE;
    }
  } catch (error) {
    console.warn('[AuthCallback] FTUE status check failed; routing to FTUE for safety', error);
    return AUTH_ROUTES.FTUE;
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('id, roles, subscription_status')
    .eq('auth_user_id', sessionUser.id)
    .maybeSingle();

  if (!profile) {
    return AUTH_ROUTES.FTUE;
  }

  markExistingAuthenticatedSession();
  safeStorage.set('returning_user', 'true');

  if (accessToken) {
    void registerDeviceSession(accessToken);
  }

  if (resumeIntent) {
    const ftueDraft = await FTUECloudSync.loadFTUEState(resumeIntent.role, Boolean(accessToken), accessToken);
    if (ftueDraft) {
      return AUTH_ROUTES.FTUE;
    }

    clearFtueAuthResumeIntent();
  }

  return resolvePostLoginRoute(profile.roles ?? [], true, rememberedPath);
}

/** Resolve the current callback into a ready session user, if available. */
export async function settleAuthCallback(setErrorMessage: Dispatch<SetStateAction<string | null>>, setSessionUser: Dispatch<SetStateAction<User | null>>, isActive: () => boolean): Promise<void> {
  const callbackError = readCallbackError();
  if (callbackError) {
    if (isActive()) setErrorMessage(callbackError);
    return;
  }

  if (await finishIfSessionReady(CALLBACK_WAIT_MS, setSessionUser, isActive)) return;

  const exchangeError = await exchangeCodeFromUrl();
  if (exchangeError) {
    if (isActive()) setErrorMessage(exchangeError);
    return;
  }

  if (await finishIfSessionReady(CALLBACK_EXCHANGE_WAIT_MS, setSessionUser, isActive)) return;

  if (isActive()) setErrorMessage('We could not finish signing you in yet. Please try again.');
}

/** Bootstrap the callback page's auth session and error state. */
export function useAuthCallbackSession(): { errorMessage: string | null; sessionUser: User | null } {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessionUser, setSessionUser] = useState<User | null>(null);

  useEffect(() => {
    let isActive = true;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (isActive && session?.user) setSessionUser(session.user);
    });

    void settleAuthCallback(setErrorMessage, setSessionUser, () => isActive);

    return () => {
      isActive = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return { errorMessage, sessionUser };
}

async function finishIfSessionReady(timeoutMs: number, setSessionUser: Dispatch<SetStateAction<User | null>>, isActive: () => boolean): Promise<boolean> {
  const session = await waitForSession(timeoutMs);
  if (!session?.user) return false;
  if (isActive()) setSessionUser(session.user);
  return true;
}

async function exchangeCodeFromUrl(): Promise<string | null> {
  const authCode = new URLSearchParams(window.location.search).get('code');
  if (!authCode) return null;
  const { error } = await supabase.auth.exchangeCodeForSession(authCode);
  return error?.message ?? null;
}

async function waitForSession(timeoutMs: number): Promise<{ user: User } | null> {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) return { user: data.session.user };
    await delay(POLL_INTERVAL_MS);
  }
  return null;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}



