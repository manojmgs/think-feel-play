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

function createConsentExistsQuery(result: { data: unknown[]; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue(result),
        }),
      }),
    }),
  };
}

function createDeferredFtueStateQuery(result: { data: Record<string, unknown> | null; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue(result),
      }),
    }),
  };
}

function createParentPinQuery(result: { data: Record<string, unknown> | null; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue(result),
    }),
  };
}

function createChildCountQuery(result: { count: number; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      is: vi.fn().mockResolvedValue(result),
    }),
  };
}

function createFtueUpsert(result: { data: Record<string, unknown>; error: unknown }) {
  return vi.fn().mockReturnValue({
    select: vi.fn().mockReturnValue({
      single: vi.fn().mockResolvedValue(result),
    }),
  });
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
    await expect(response.json()).resolves.toMatchObject({
      state: null,
      effectiveStep: 'consent',
      message: 'No existing parent FTUE state',
      source: 'database',
    });
  });

  it('marks successful ftue-complete responses as no-store', async () => {
    const rpcMock = vi.fn().mockResolvedValue({
      data: [{ user_profile_id: 'profile-1', child_profile_id: 'child-1' }],
      error: null,
    });
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1', email: 'parent@example.com' },
      profile: { id: 'profile-1' },
      supabase: {
        rpc: rpcMock,
        from: (table: string) => {
          if (table === 'consent_records') {
            return { select: vi.fn().mockReturnValue(createConsentExistsQuery({ data: [{ id: 'consent-1' }], error: null })) };
          }
          if (table === 'parent_pins') {
            return { select: vi.fn().mockReturnValue(createParentPinQuery({ data: { pin_kdf: 'hash' }, error: null })) };
          }
          if (table === 'child_profiles') {
            return { select: vi.fn().mockReturnValue(createChildCountQuery({ count: 0, error: null })) };
          }
          if (table === 'ftue_state') {
            return { select: vi.fn().mockReturnValue(createDeferredFtueStateQuery({ data: null, error: null })) };
          }
          throw new Error(`Unexpected table ${table}`);
        },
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
        childProfile: { name: 'Mila', avatar: 'lion', age: 6, dob: '2020-01-01' },
        language: 'en',
      }),
    }));

    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    expect(response.headers.get('Pragma')).toBe('no-cache');
    expect(rpcMock).toHaveBeenCalledWith('ftue_complete_atomic', expect.objectContaining({
      p_child_data: expect.objectContaining({
        childProfile: expect.objectContaining({
          dob: '2020-01-01',
          dateOfBirth: '2020-01-01',
          date_of_birth: '2020-01-01',
        }),
      }),
    }));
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
      profile: { id: 'profile-1' },
      supabase: {
        rpc: vi.fn(),
        from: (table: string) => {
          if (table === 'consent_records') {
            return { select: vi.fn().mockReturnValue(createConsentExistsQuery({ data: [{ id: 'consent-1' }], error: null })) };
          }
          if (table === 'parent_pins') {
            return { select: vi.fn().mockReturnValue(createParentPinQuery({ data: { pin_kdf: 'hash' }, error: null })) };
          }
          if (table === 'child_profiles') {
            return { select: vi.fn().mockReturnValue(createChildCountQuery({ count: 0, error: null })) };
          }
          if (table === 'ftue_state') {
            return { select: vi.fn().mockReturnValue(createDeferredFtueStateQuery({ data: null, error: null })) };
          }
          throw new Error(`Unexpected table ${table}`);
        },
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
        childProfile: null,
        language: 'en',
      }),
    }));

    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    await expect(response.json()).resolves.toEqual({
      error: 'Parent FTUE requires a child profile or deferred child setup.',
    });
  });

  it('allows parent ftue-complete without a child after first child setup is deferred', async () => {
    const rpcMock = vi.fn().mockResolvedValue({
      data: [{ user_profile_id: 'profile-1', child_profile_id: null }],
      error: null,
    });
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1', email: 'parent@example.com' },
      profile: { id: 'profile-1' },
      supabase: {
        rpc: rpcMock,
        from: (table: string) => {
          if (table === 'consent_records') {
            return { select: vi.fn().mockReturnValue(createConsentExistsQuery({ data: [{ id: 'consent-1' }], error: null })) };
          }
          if (table === 'parent_pins') {
            return { select: vi.fn().mockReturnValue(createParentPinQuery({ data: { pin_kdf: 'hash' }, error: null })) };
          }
          if (table === 'child_profiles') {
            return { select: vi.fn().mockReturnValue(createChildCountQuery({ count: 0, error: null })) };
          }
          if (table === 'ftue_state') {
            return { select: vi.fn().mockReturnValue(createDeferredFtueStateQuery({
              data: { first_child_deferred_at: '2026-06-23T00:00:00.000Z' },
              error: null,
            })) };
          }
          throw new Error(`Unexpected table ${table}`);
        },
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
        childProfile: null,
        language: 'en',
      }),
    }));

    expect(response.status).toBe(201);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    expect(rpcMock).toHaveBeenCalledTimes(1);
    await expect(response.json()).resolves.toMatchObject({
      success: true,
      profile: null,
    });
  });

  it('rejects skip-child when consent and parent PIN are not complete', async () => {
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1' },
      profile: { id: 'profile-1' },
      supabase: {
        from: (table: string) => {
          if (table === 'ftue_state') {
            return { select: vi.fn().mockReturnValue(createFtueStateQuery({ data: null, error: null })) };
          }
          if (table === 'consent_records') {
            return { select: vi.fn().mockReturnValue(createConsentQuery({ data: [], error: null })) };
          }
          if (table === 'parent_pins') {
            return { select: vi.fn().mockReturnValue(createParentPinQuery({ data: null, error: null })) };
          }
          if (table === 'child_profiles') {
            return { select: vi.fn().mockReturnValue(createChildCountQuery({ count: 0, error: null })) };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      },
    });

    const response = await ftueParentHandler(new Request('http://localhost/api/ftue-parent', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer token-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action: 'defer-first-child' }),
    }));

    expect(response.status).toBe(409);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    await expect(response.json()).resolves.toEqual({
      error: 'Parent consent is required before skipping child setup.',
    });
  });

  it('persists skip-child as a server FTUE fact after consent and PIN exist', async () => {
    const upsertMock = createFtueUpsert({
      data: {
        id: 'ftue-1',
        auth_user_id: 'auth-user-1',
        role: 'parent',
        first_child_deferred_at: '2026-06-23T00:00:00.000Z',
      },
      error: null,
    });
    parentMocks.verifyRequestMock.mockResolvedValue({
      user: { id: 'auth-user-1' },
      profile: { id: 'profile-1' },
      supabase: {
        from: (table: string) => {
          if (table === 'ftue_state') {
            return {
              select: vi.fn().mockReturnValue(createFtueStateQuery({ data: null, error: null })),
              upsert: upsertMock,
            };
          }
          if (table === 'consent_records') {
            return { select: vi.fn().mockReturnValue(createConsentQuery({
              data: [{ consent_version: 'v1', accepted_at: '2026-06-23T00:00:00.000Z' }],
              error: null,
            })) };
          }
          if (table === 'parent_pins') {
            return { select: vi.fn().mockReturnValue(createParentPinQuery({ data: { pin_kdf: 'hash' }, error: null })) };
          }
          if (table === 'child_profiles') {
            return { select: vi.fn().mockReturnValue(createChildCountQuery({ count: 0, error: null })) };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      },
    });

    const response = await ftueParentHandler(new Request('http://localhost/api/ftue-parent', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer token-1',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ action: 'defer-first-child' }),
    }));

    expect(response.status).toBe(200);
    expect(upsertMock).toHaveBeenCalledWith(expect.objectContaining({
      auth_user_id: 'auth-user-1',
      role: 'parent',
      sync_status: 'synced',
    }), { onConflict: 'auth_user_id,role' });
    await expect(response.json()).resolves.toMatchObject({
      saved: true,
      skipped: true,
      source: 'database',
      state: {
        currentStep: 'complete',
        firstChildDeferred: true,
        tutorialCompleted: true,
      },
    });
  });
});
