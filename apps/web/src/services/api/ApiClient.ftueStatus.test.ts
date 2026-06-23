import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getAccessTokenSafeMock: vi.fn(),
  getSessionSafeMock: vi.fn(),
  userProfileMaybeSingleMock: vi.fn(),
  ftueStateEqMock: vi.fn(),
  childProfilesIsMock: vi.fn(),
  userProfilesSelectMock: vi.fn(),
  ftueStateSelectMock: vi.fn(),
  childProfilesSelectMock: vi.fn(),
  supabaseFromMock: vi.fn(),
}));

vi.mock('@/contexts/auth/sessionAccess', () => ({
  getAccessTokenSafe: mocks.getAccessTokenSafeMock,
  getSessionSafe: mocks.getSessionSafeMock,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: mocks.supabaseFromMock,
  },
}));

import ApiClient from './ApiClient';

function mockParentStatusStep(currentStep: string, firstChildDeferred = false): void {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    state: { currentStep, role: 'parent', firstChildDeferred },
    source: 'database',
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })));
}

describe('ApiClient.ftue.getStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.getSessionSafeMock.mockResolvedValue({
      user: { id: 'auth-user-1', email: 'parent@example.com' },
    });
    mocks.getAccessTokenSafeMock.mockResolvedValue('token-1');
    mockParentStatusStep('create-profile');

    mocks.userProfilesSelectMock.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        is: vi.fn().mockReturnValue({
          maybeSingle: mocks.userProfileMaybeSingleMock,
        }),
      }),
    });

    mocks.ftueStateSelectMock.mockReturnValue({
      eq: mocks.ftueStateEqMock,
    });

    mocks.childProfilesSelectMock.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        is: mocks.childProfilesIsMock,
      }),
    });

    mocks.ftueStateEqMock.mockResolvedValue({ data: [], error: null });

    mocks.supabaseFromMock.mockImplementation((table: string) => {
      if (table === 'user_profiles') {
        return { select: mocks.userProfilesSelectMock };
      }
      if (table === 'ftue_state') {
        return { select: mocks.ftueStateSelectMock };
      }
      if (table === 'child_profiles') {
        return { select: mocks.childProfilesSelectMock };
      }
      throw new Error(`Unexpected table: ${table}`);
    });
  });

  it('returns consent as the unfinished parent step when consent is missing', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: ['parent'],
        active_role: 'parent',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 0, error: null });
    mockParentStatusStep('consent');

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: false,
        userExists: false,
        role: 'parent',
        profileCount: 0,
        displayName: 'Parent User',
        firstChildDeferred: false,
        effectiveStep: 'consent',
      },
      error: null,
      status: 200,
    });
  });

  it('returns parent-pin as the unfinished parent step after consent but before PIN', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: ['parent'],
        active_role: 'parent',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 0, error: null });
    mockParentStatusStep('parent-pin');

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: false,
        userExists: false,
        role: 'parent',
        profileCount: 0,
        displayName: 'Parent User',
        firstChildDeferred: false,
        effectiveStep: 'parent-pin',
      },
      error: null,
      status: 200,
    });
  });

  it('marks parent FTUE complete once a child profile exists', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: ['parent'],
        active_role: 'parent',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 1, error: null });
    mockParentStatusStep('complete');

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: true,
        userExists: true,
        role: 'parent',
        profileCount: 1,
        displayName: 'Parent User',
        firstChildDeferred: false,
        effectiveStep: 'complete',
      },
      error: null,
      status: 200,
    });
  });

  it('keeps parent FTUE incomplete until a child profile exists even with stale completion state', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: ['parent'],
        active_role: 'parent',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.ftueStateEqMock.mockResolvedValue({
      data: [{ role: 'parent', completed_at: '2026-06-22T00:00:00.000Z' }],
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 0, error: null });
    mockParentStatusStep('create-profile');

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: false,
        userExists: false,
        role: 'parent',
        profileCount: 0,
        displayName: 'Parent User',
        firstChildDeferred: false,
        effectiveStep: 'create-profile',
      },
      error: null,
      status: 200,
    });
  });

  it('keeps legacy blank-role profiles incomplete when no child profile exists', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: [],
        active_role: '',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 0, error: null });
    mockParentStatusStep('create-profile');

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: false,
        userExists: false,
        role: 'parent',
        profileCount: 0,
        displayName: 'Parent User',
        firstChildDeferred: false,
        effectiveStep: 'create-profile',
      },
      error: null,
      status: 200,
    });
  });

  it('marks parent FTUE complete when first child setup was deferred on the server', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: ['parent'],
        active_role: 'parent',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.ftueStateEqMock.mockResolvedValue({
      data: [{ role: 'parent', completed_at: null, first_child_deferred_at: '2026-06-23T00:00:00.000Z' }],
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 0, error: null });
    mockParentStatusStep('complete', true);

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: true,
        userExists: true,
        role: 'parent',
        profileCount: 0,
        displayName: 'Parent User',
        firstChildDeferred: true,
        effectiveStep: 'complete',
      },
      error: null,
      status: 200,
    });
  });

  it('surfaces a failure (try again later) when the parent status endpoint is unavailable (503)', async () => {
    mocks.userProfileMaybeSingleMock.mockResolvedValue({
      data: {
        id: 'profile-1',
        roles: ['parent'],
        active_role: 'parent',
        display_name: 'Parent User',
      },
      error: null,
    });
    mocks.childProfilesIsMock.mockResolvedValue({ count: 0, error: null });
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      JSON.stringify({ error: 'Service Unavailable' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    )));

    const result = await ApiClient.ftue.getStatus();

    expect(result.data).toBeNull();
    expect(result.status).toBe(503);
    expect(result.error).toBeTruthy();
  });
});