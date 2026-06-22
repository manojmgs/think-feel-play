import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  verifyRequestMock: vi.fn(),
  jsonErrorMock: vi.fn(),
  fromMock: vi.fn(),
  selectMock: vi.fn(),
  eqMock: vi.fn(),
  singleMock: vi.fn(),
  rpcMock: vi.fn(),
}));

vi.mock('../../../../../api/_lib/auth', () => ({
  verifyRequest: mocks.verifyRequestMock,
  jsonError: mocks.jsonErrorMock,
}));

import handler from '../../../../../api/session-heartbeat';

describe('api/session-heartbeat', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.jsonErrorMock.mockImplementation((error: unknown) => ({
      message: error instanceof Error ? error.message : 'error',
      status: 500,
    }));
  });

  it('fails open when the verified request has no user profile', async () => {
    mocks.verifyRequestMock.mockResolvedValue({ profile: null, supabase: {} });

    const response = await handler(new Request('http://localhost/api/session-heartbeat', {
      method: 'POST',
      headers: { Authorization: 'Bearer token-1' },
    }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ unlimited: true });
  });

  it('fails open when subscription lookup throws unexpectedly', async () => {
    mocks.singleMock.mockRejectedValue(new Error('db unavailable'));
    mocks.eqMock.mockReturnValue({ single: mocks.singleMock });
    mocks.selectMock.mockReturnValue({ eq: mocks.eqMock });
    mocks.fromMock.mockReturnValue({ select: mocks.selectMock });
    mocks.verifyRequestMock.mockResolvedValue({
      profile: { id: 'profile-1' },
      supabase: {
        from: mocks.fromMock,
        rpc: mocks.rpcMock,
      },
    });

    const response = await handler(new Request('http://localhost/api/session-heartbeat', {
      method: 'POST',
      headers: { Authorization: 'Bearer token-1' },
    }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ unlimited: true });
  });
});

