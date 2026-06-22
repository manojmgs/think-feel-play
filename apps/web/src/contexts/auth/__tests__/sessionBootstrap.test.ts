import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@supabase/supabase-js';
import {
  DEFAULT_BOOTSTRAP_TIMEOUT_MS,
  resolveInitialSession,
} from '../sessionBootstrap';

const fakeSession = { access_token: 'token', user: { id: 'u1' } } as unknown as Session;

describe('resolveInitialSession', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns the resolved session when getSession settles in time', async () => {
    const getSession = vi.fn().mockResolvedValue({ data: { session: fakeSession } });

    const result = await resolveInitialSession({ getSession });

    expect(result).toEqual({ session: fakeSession, timedOut: false });
  });

  it('returns a null session (not timed out) when there is no session', async () => {
    const getSession = vi.fn().mockResolvedValue({ data: { session: null } });

    const result = await resolveInitialSession({ getSession });

    expect(result).toEqual({ session: null, timedOut: false });
  });

  it('never hangs: times out when getSession stalls past the bound', async () => {
    // getSession never resolves — simulates a held cross-tab auth lock.
    const getSession = vi.fn().mockReturnValue(new Promise<never>(() => {}));

    const promise = resolveInitialSession({ getSession, timeoutMs: 1000 });
    await vi.advanceTimersByTimeAsync(1000);

    await expect(promise).resolves.toEqual({ session: null, timedOut: true });
  });

  it('treats a thrown initial read as a timeout fallback', async () => {
    const getSession = vi.fn().mockRejectedValue(new Error('lock error'));

    const result = await resolveInitialSession({ getSession });

    expect(result).toEqual({ session: null, timedOut: true });
  });

  it('uses the default bound when no timeout is provided', async () => {
    const getSession = vi.fn().mockReturnValue(new Promise<never>(() => {}));

    const promise = resolveInitialSession({ getSession });
    await vi.advanceTimersByTimeAsync(DEFAULT_BOOTSTRAP_TIMEOUT_MS);

    await expect(promise).resolves.toEqual({ session: null, timedOut: true });
  });
});
