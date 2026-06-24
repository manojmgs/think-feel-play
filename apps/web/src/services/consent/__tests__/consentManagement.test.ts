import { describe, it, expect, beforeEach, vi } from 'vitest';

const getSession = vi.fn();
const load = vi.fn();
const save = vi.fn();
const withdraw = vi.fn();

vi.mock('@/lib/supabase', () => ({
  supabase: { auth: { getSession: () => getSession() } },
}));

vi.mock('@/services/storage/consentStore', () => ({
  consentStore: {
    load: () => load(),
    save: (r: unknown) => save(r),
    withdraw: () => withdraw(),
  },
}));

import { applyOptionalConsent, withdrawAllOptionalConsent } from '../consentManagement';

function mockFetchOk() {
  const fetchMock = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function bodyOf(call: unknown[]): Record<string, unknown> {
  return JSON.parse((call[1] as RequestInit).body as string);
}

beforeEach(() => {
  vi.clearAllMocks();
  getSession.mockResolvedValue({ data: { session: { access_token: 'jwt-123' } }, error: null });
  load.mockResolvedValue({
    consentVersion: 'v', essential: true, analyticsEnabled: false, aiInsightsEnabled: false,
    isParentGuardian: true, acceptedAt: '2026-01-01T00:00:00.000Z', locale: 'en',
  });
});

describe('applyOptionalConsent', () => {
  it('posts a cloud decision per optional type with the JWT and given_in_ftue=false', async () => {
    const fetchMock = mockFetchOk();
    await applyOptionalConsent(
      { analytics: true, aiInsights: false, marketingEmail: true, schoolSharing: false },
      'en',
    );

    expect(fetchMock).toHaveBeenCalledTimes(3);
    const types = fetchMock.mock.calls.map((c) => bodyOf(c).consent_type);
    expect(types).toEqual(['analytics', 'marketing_emails', 'data_sharing']);

    const analytics = bodyOf(fetchMock.mock.calls[0]);
    expect(analytics.accepted).toBe(true);
    expect(analytics.given_in_ftue).toBe(false);
    expect((fetchMock.mock.calls[0][1] as RequestInit).headers).toMatchObject({
      Authorization: 'Bearer jwt-123',
    });
  });

  it('mirrors the new flags to the local consent record', async () => {
    mockFetchOk();
    await applyOptionalConsent(
      { analytics: true, aiInsights: true, marketingEmail: false, schoolSharing: false },
      'en',
    );
    expect(save).toHaveBeenCalledWith(
      expect.objectContaining({ analyticsEnabled: true, aiInsightsEnabled: true }),
    );
  });

  it('throws and writes nothing when unauthenticated', async () => {
    const fetchMock = mockFetchOk();
    getSession.mockResolvedValue({ data: { session: null }, error: null });
    await expect(
      applyOptionalConsent(
        { analytics: true, aiInsights: false, marketingEmail: false, schoolSharing: false },
        'en',
      ),
    ).rejects.toThrow(/not authenticated/i);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('withdrawAllOptionalConsent', () => {
  it('posts accepted=false for every optional type and withdraws locally', async () => {
    const fetchMock = mockFetchOk();
    await withdrawAllOptionalConsent('en');
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(4);
    expect(fetchMock.mock.calls.every((c) => bodyOf(c).accepted === false)).toBe(true);
    expect(withdraw).toHaveBeenCalledTimes(1);
  });

  it('surfaces a cloud failure', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 500 });
    vi.stubGlobal('fetch', fetchMock);
    await expect(withdrawAllOptionalConsent('en')).rejects.toThrow(/consent update failed/i);
  });
});
