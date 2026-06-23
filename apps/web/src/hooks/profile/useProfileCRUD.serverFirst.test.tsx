import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlayerProfile } from './types';
import type { ProfileIdentityActions } from './useProfileIdentity';

const mocks = vi.hoisted(() => ({
  createProfileMock: vi.fn(),
  getParentPinStatusMock: vi.fn(),
  getProfilesMock: vi.fn(),
  addPendingSyncMock: vi.fn(),
  getDeviceIdMock: vi.fn(),
  commitProfilesMock: vi.fn(),
  setProfilesMock: vi.fn(),
  setCurrentProfileMock: vi.fn(),
  toastMock: vi.fn(),
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    user: { id: 'auth-user-1', role: 'parent', subscriptionStatus: 'active' },
  }),
}));

vi.mock('@/services/api/ApiClient', () => ({
  ApiClient: {
    profiles: { create: mocks.createProfileMock },
  },
}));

vi.mock('@/services/parent/parentPinApi', () => ({
  getParentPinStatusFromServer: mocks.getParentPinStatusMock,
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => false,
}));

vi.mock('@/services/storage/playerRepository', () => ({
  playerRepository: {
    getProfiles: mocks.getProfilesMock,
    addPendingSync: mocks.addPendingSyncMock,
    getDeviceId: mocks.getDeviceIdMock,
  },
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: mocks.toastMock,
}));

vi.mock('@/components/game/_platform/infra/BrowserLocalStorageAdapter', () => ({
  browserStorage: {
    getItem: () => null,
    setItem: vi.fn(),
  },
}));

vi.mock('@/services/sessionAnswerService', () => ({
  migrateDeferredAnswers: vi.fn(),
}));

import { useProfileCRUD } from './useProfileCRUD';

function createIdentity(): ProfileIdentityActions {
  return {
    getProfileIdentityKey: (profile) => String(profile.serverId ?? profile.id),
    dedupeProfiles: (profiles) => profiles,
    reconcileLocalTempWithServer: (_local, server) => server,
    commitProfiles: mocks.commitProfilesMock,
  };
}

function renderCrud() {
  return renderHook(() => useProfileCRUD({
    identity: createIdentity(),
    profiles: [],
    setProfiles: mocks.setProfilesMock,
    setCurrentProfile: mocks.setCurrentProfileMock,
  }));
}

describe('useProfileCRUD authenticated child creation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getProfilesMock.mockReturnValue([]);
    mocks.getDeviceIdMock.mockReturnValue('device-1');
    mocks.getParentPinStatusMock.mockResolvedValue({ data: { isPinSet: true }, error: null, status: 200 });
    mocks.commitProfilesMock.mockImplementation((profiles: PlayerProfile[]) => profiles);
  });

  it('does not create a local child when the authenticated server create fails', async () => {
    mocks.createProfileMock.mockResolvedValue({ data: null, error: 'Date of birth is required', status: 400 });
    const { result } = renderCrud();

    let error: unknown = null;
    await act(async () => {
      try {
        await result.current.createProfile('Ava', 'fox', 6, undefined, 'ftue');
      } catch (caught) {
        error = caught;
      }
    });

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe('Date of birth is required');
    expect(mocks.createProfileMock).toHaveBeenCalledTimes(1);
    expect(mocks.commitProfilesMock).not.toHaveBeenCalled();
    expect(mocks.setProfilesMock).not.toHaveBeenCalled();
    expect(mocks.setCurrentProfileMock).not.toHaveBeenCalled();
    expect(mocks.addPendingSyncMock).not.toHaveBeenCalled();
  });

  it('commits only the server-confirmed child for authenticated parents', async () => {
    mocks.createProfileMock.mockResolvedValue({
      data: {
        id: 'child-1',
        serverId: 'child-1',
        name: 'Ava',
        avatar: 'fox',
        dob: '2020-01-01',
        synced: true,
      },
      error: null,
      status: 201,
    });
    const { result } = renderCrud();

    let created: PlayerProfile | null = null;
    await act(async () => {
      created = await result.current.createProfile('Ava', 'fox', 6, '2020-01-01', 'ftue');
    });

    expect(created?.id).toBe('child-1');
    expect(created?.serverId).toBe('child-1');
    expect(created?.synced).toBe(true);
    expect(mocks.commitProfilesMock).toHaveBeenCalledWith(
      [expect.objectContaining({ id: 'child-1', serverId: 'child-1', synced: true })],
      mocks.setProfilesMock,
      expect.any(Function),
    );
    expect(mocks.addPendingSyncMock).not.toHaveBeenCalled();
  });
});