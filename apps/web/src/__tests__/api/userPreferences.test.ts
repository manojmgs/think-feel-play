import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  eqMock: vi.fn(),
  maybeSingleMock: vi.fn(),
  selectMock: vi.fn(),
  updateMock: vi.fn(),
  fromMock: vi.fn(),
  verifyRequestMock: vi.fn(),
}));

vi.mock('../../../../../api/_lib/auth', () => ({
  verifyRequest: mocks.verifyRequestMock,
  jsonError: (error: unknown) => {
    if (error && typeof error === 'object' && typeof (error as { message?: unknown }).message === 'string') {
      return { message: String((error as { message: string }).message), status: 500 };
    }
    return { message: error instanceof Error ? error.message : 'Internal Server Error', status: 500 };
  },
}));

import handler from '../../../../../api/user-preferences';

describe('user-preferences API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.eqMock.mockReturnValue({ maybeSingle: mocks.maybeSingleMock, select: mocks.selectMock });
    mocks.selectMock.mockReturnValue({ eq: mocks.eqMock });
    mocks.updateMock.mockReturnValue({ eq: mocks.eqMock });
    mocks.fromMock.mockReturnValue({ select: mocks.selectMock, update: mocks.updateMock });
    mocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1' },
      profile: null,
      supabase: { from: mocks.fromMock },
    });
  });

  it('fetches language by auth user id rather than profile id', async () => {
    mocks.maybeSingleMock.mockResolvedValue({ data: { preferred_language: 'es' }, error: null });

    const response = await handler(new Request('http://localhost/api/user-preferences?route=language', {
      method: 'GET',
      headers: { Authorization: 'Bearer token-1' },
    }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ language: 'es', source: 'database' });
    expect(mocks.eqMock).toHaveBeenCalledWith('auth_user_id', 'auth-user-1');
  });

  it('returns fallback language instead of failing when the DB read errors', async () => {
    mocks.maybeSingleMock.mockResolvedValue({ data: null, error: { message: 'schema cache miss' } });

    const response = await handler(new Request('http://localhost/api/user-preferences?route=language', {
      method: 'GET',
      headers: { Authorization: 'Bearer token-1' },
    }));

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ language: 'en', source: 'fallback', saved: false });
  });
});
