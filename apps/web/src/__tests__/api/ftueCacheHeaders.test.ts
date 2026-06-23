import { beforeEach, describe, expect, it, vi } from 'vitest';

const parentMocks = vi.hoisted(() => ({
  verifyRequestMock: vi.fn(),
}));

vi.mock('../../../../../api/_lib/auth', () => ({
  verifyRequest: parentMocks.verifyRequestMock,
  jsonError: (error: unknown) => ({
    message: error instanceof Error ? error.message : 'error',
    status: 500,
  }),
}));

import ftueCompleteHandler from '../../../../../api/ftue-complete';
import ftueParentHandler from '../../../../../api/ftue-parent';

function createFtueStateQuery(result: { data: Record<string, unknown> | null; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue(result),
      }),
    }),
  };
}

function createConsentQuery(result: { data: unknown[]; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue(result),
          }),
        }),
      }),
    }),
  };
}

describe('FTUE API cache headers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks ftue-parent GET responses as no-store', async () => {
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1' },
      profile: null,
      supabase: {
        from: (table: string) => {
          if (table === 'ftue_state') {
            return { select: vi.fn().mockReturnValue(createFtueStateQuery({ data: null, error: null })) };
          }

          if (table === 'consent_records') {
            return { select: vi.fn().mockReturnValue(createConsentQuery({ data: [], error: null })) };
          }

          throw new Error(`Unexpected table ${table}`);
        },
      },
    });

    const response = await ftueParentHandler(new Request('http://localhost/api/ftue-parent', {
      method: 'GET',
      headers: { Authorization: 'Bearer token-1' },
    }));

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    expect(response.headers.get('Pragma')).toBe('no-cache');
    await expect(response.json()).resolves.toEqual({
      state: null,
      message: 'No existing parent FTUE state',
      source: 'database',
    });
  });

  it('marks successful ftue-complete responses as no-store', async () => {
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1', email: 'parent@example.com' },
      supabase: {
        rpc: vi.fn().mockResolvedValue({
          data: [{ user_profile_id: 'profile-1', child_profile_id: 'child-1' }],
          error: null,
        }),
      },
    });

    const response = await ftueCompleteHandler(new Request('http://localhost/api/ftue-complete', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer token-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'parent',
        parentName: 'Asha',
        childProfile: { name: 'Mila', avatar: 'lion', age: 6 },
        language: 'en',
      }),
    }));

    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    expect(response.headers.get('Pragma')).toBe('no-cache');
    await expect(response.json()).resolves.toMatchObject({
      success: true,
      user: {
        id: 'profile-1',
        email: 'parent@example.com',
      },
      profile: { id: 'child-1' },
    });
  });

  it('rejects parent ftue-complete requests without a child profile and keeps the response non-cacheable', async () => {
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1', email: 'parent@example.com' },
      supabase: { rpc: vi.fn() },
    });

    const response = await ftueCompleteHandler(new Request('http://localhost/api/ftue-complete', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer token-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        role: 'parent',
        parentName: 'Asha',
        childProfile: null,
        language: 'en',
      }),
    }));

    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    await expect(response.json()).resolves.toEqual({
      error: 'Parent FTUE requires a child profile.',
    });
  });
});
