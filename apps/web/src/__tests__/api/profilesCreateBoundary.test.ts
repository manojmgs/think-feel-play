import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  verifyRequestMock: vi.fn(),
}));

vi.mock('../../../../../api/_lib/auth', () => ({
  verifyRequest: mocks.verifyRequestMock,
  jsonError: (error: unknown) => ({
    message: error instanceof Error ? error.message : 'error',
    status: 500,
  }),
}));

import profilesCreateHandler from '../../../../../api/profiles-create';

function createMaybeSingleQuery(result: { data: Record<string, unknown> | null; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      maybeSingle: vi.fn().mockResolvedValue(result),
    }),
  };
}

function createNestedMaybeSingleQuery(result: { data: Record<string, unknown> | null; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({
        is: vi.fn().mockReturnValue({
          maybeSingle: vi.fn().mockResolvedValue(result),
        }),
      }),
    }),
  };
}

function createCountQuery(result: { count: number; error: unknown }) {
  return {
    eq: vi.fn().mockReturnValue({
      is: vi.fn().mockResolvedValue(result),
    }),
  };
}

function createInsertQuery(result: { data: Record<string, unknown> | null; error: unknown }) {
  return vi.fn().mockReturnValue({
    select: vi.fn().mockReturnValue({
      single: vi.fn().mockResolvedValue(result),
    }),
  });
}

function createRequest(body: Record<string, unknown>) {
  return new Request('http://localhost/api/profiles-create', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer token-1',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
}

describe('profiles-create boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects child creates without an allowed creation source', async () => {
    mocks.verifyRequestMock.mockResolvedValue({
      profile: { id: 'profile-1' },
      supabase: {},
    });

    const response = await profilesCreateHandler(createRequest({
      name: 'Ava',
      avatar: 'fox',
      dob: '2020-01-01',
      clientActionId: 'action-1',
    }));

    expect(response.status).toBe(400);
    expect(response.headers.get('Cache-Control')).toBe('no-store, private');
    await expect(response.json()).resolves.toEqual({
      error: 'Valid creation source is required',
    });
  });

  it('rejects child creates without explicit DOB and avatar', async () => {
    mocks.verifyRequestMock.mockResolvedValue({
      profile: { id: 'profile-1' },
      supabase: {},
    });

    const response = await profilesCreateHandler(createRequest({
      name: 'Ava',
      source: 'parent-dashboard',
      clientActionId: 'action-1',
    }));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Avatar is required' });
  });

  it('creates a child only through the server boundary with source and clientActionId', async () => {
    const childProfilesSelectMock = vi.fn()
      .mockReturnValueOnce(createNestedMaybeSingleQuery({ data: null, error: null }))
      .mockReturnValueOnce(createCountQuery({ count: 0, error: null }))
      .mockReturnValueOnce(createNestedMaybeSingleQuery({ data: null, error: null }));
    const insertMock = createInsertQuery({
      data: {
        id: 'child-1',
        nickname: 'Ava',
        avatar_url: 'fox',
        date_of_birth: '2020-01-01',
        created_from: 'parent-dashboard',
        client_action_id: 'action-1',
      },
      error: null,
    });

    mocks.verifyRequestMock.mockResolvedValue({
      profile: { id: 'profile-1' },
      supabase: {
        from: (table: string) => {
          if (table === 'parent_pins') {
            return { select: vi.fn().mockReturnValue(createMaybeSingleQuery({ data: { pin_kdf: 'hash' }, error: null })) };
          }
          if (table === 'user_profiles') {
            return { select: vi.fn().mockReturnValue(createMaybeSingleQuery({ data: { subscription_status: 'free' }, error: null })) };
          }
          if (table === 'child_profiles') {
            return {
              select: childProfilesSelectMock,
              insert: insertMock,
            };
          }
          throw new Error(`Unexpected table ${table}`);
        },
      },
    });

    const response = await profilesCreateHandler(createRequest({
      name: 'Ava',
      avatar: 'fox',
      dob: '2020-01-01',
      source: 'parent-dashboard',
      clientActionId: 'action-1',
      language: 'en',
    }));

    expect(response.status).toBe(201);
    expect(insertMock).toHaveBeenCalledWith(expect.objectContaining({
      owner_profile_id: 'profile-1',
      nickname: 'Ava',
      avatar_url: 'fox',
      date_of_birth: '2020-01-01',
      created_from: 'parent-dashboard',
      client_action_id: 'action-1',
    }));
  });
});
