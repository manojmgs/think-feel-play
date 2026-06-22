import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ucdhebhcyvemdevgdtvb.supabase.co';
const STORAGE_KEY = 'sb-ucdhebhcyvemdevgdtvb-auth-token';

const resolveInitialSessionMock = vi.fn();

vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: vi.fn() } },
  getSupabaseBrowserConfig: () => ({ url: SUPABASE_URL, anonKey: 'anon', isConfigured: true }),
}));

vi.mock('../sessionBootstrap', () => ({
  resolveInitialSession: (args: unknown) => resolveInitialSessionMock(args),
}));

import {
  getAccessTokenSafe,
  getSessionSafe,
  rememberSession,
} from '../sessionAccess';

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    access_token: 'live-token',
    refresh_token: 'r',
    expires_at: Math.floor(Date.now() / 1000) + 3600,
    token_type: 'bearer',
    user: { id: 'user-1', email: 'a@b.co' },
    ...overrides,
  } as unknown as Session;
}

describe('sessionAccess', () => {
  beforeEach(() => {
    resolveInitialSessionMock.mockReset();
    window.localStorage.clear();
    rememberSession(null); // reset in-memory cache
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('returns the live session when the bounded read settles', async () => {
    const live = makeSession();
    resolveInitialSessionMock.mockResolvedValue({ session: live, timedOut: false });

    await expect(getSessionSafe()).resolves.toBe(live);
  });

  it('falls back to the remembered session when the live read times out', async () => {
    const cached = makeSession({ access_token: 'cached-token' });
    rememberSession(cached);
    resolveInitialSessionMock.mockResolvedValue({ session: null, timedOut: true });

    await expect(getSessionSafe()).resolves.toBe(cached);
  });

  it('falls back to the persisted session in storage when no cache exists', async () => {
    const persisted = makeSession({ access_token: 'persisted-token' });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    resolveInitialSessionMock.mockResolvedValue({ session: null, timedOut: true });

    const result = await getSessionSafe();
    expect(result?.access_token).toBe('persisted-token');
  });

  it('ignores an expired persisted session', async () => {
    const expired = makeSession({ expires_at: Math.floor(Date.now() / 1000) - 10 });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expired));
    resolveInitialSessionMock.mockResolvedValue({ session: null, timedOut: true });

    await expect(getSessionSafe()).resolves.toBeNull();
  });

  it('returns null when there is no live, cached, or persisted session', async () => {
    resolveInitialSessionMock.mockResolvedValue({ session: null, timedOut: true });

    await expect(getSessionSafe()).resolves.toBeNull();
  });

  it('getAccessTokenSafe returns the access token of the resolved session', async () => {
    resolveInitialSessionMock.mockResolvedValue({ session: makeSession(), timedOut: false });

    await expect(getAccessTokenSafe()).resolves.toBe('live-token');
  });

  it('getAccessTokenSafe returns null when no session is available', async () => {
    resolveInitialSessionMock.mockResolvedValue({ session: null, timedOut: true });

    await expect(getAccessTokenSafe()).resolves.toBeNull();
  });
});
