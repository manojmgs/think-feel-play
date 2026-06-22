import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSessionSafeMock: vi.fn(),
  userProfileMaybeSingleMock: vi.fn(),
  childProfilesIsMock: vi.fn(),
  userProfilesSelectMock: vi.fn(),
  childProfilesSelectMock: vi.fn(),
  supabaseFromMock: vi.fn(),
}));

vi.mock('@/contexts/auth/sessionAccess', () => ({
  getAccessTokenSafe: vi.fn(),
  getSessionSafe: mocks.getSessionSafeMock,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: mocks.supabaseFromMock,
  },
}));

import ApiClient from './ApiClient';

describe('ApiClient.ftue.getStatus', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.getSessionSafeMock.mockResolvedValue({
      user: { id: 'auth-user-1', email: 'parent@example.com' },
    });

    mocks.userProfilesSelectMock.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        is: vi.fn().mockReturnValue({
          maybeSingle: mocks.userProfileMaybeSingleMock,
        }),
      }),
    });

    mocks.childProfilesSelectMock.mockReturnValue({
      eq: vi.fn().mockReturnValue({
        is: mocks.childProfilesIsMock,
      }),
    });

    mocks.supabaseFromMock.mockImplementation((table: string) => {
      if (table === 'user_profiles') {
        return { select: mocks.userProfilesSelectMock };
      }
      if (table === 'child_profiles') {
        return { select: mocks.childProfilesSelectMock };
      }
      throw new Error(`Unexpected table: ${table}`);
    });
  });

  it('keeps parent FTUE incomplete when no child profiles exist yet', async () => {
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

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: false,
        userExists: false,
        role: 'parent',
        profileCount: 0,
        displayName: 'Parent User',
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

    const result = await ApiClient.ftue.getStatus();

    expect(result).toEqual({
      data: {
        completed: true,
        userExists: true,
        role: 'parent',
        profileCount: 1,
        displayName: 'Parent User',
      },
      error: null,
      status: 200,
    });
  });
});