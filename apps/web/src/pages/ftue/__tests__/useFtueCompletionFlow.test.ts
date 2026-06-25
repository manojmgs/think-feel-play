// @vitest-environment jsdom

import { act, renderHook } from '@testing-library/react';
import type { NavigateFunction } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FtueRole } from '@/components/ftue/ftue.constants';
import type { FTUEState } from '@/components/ftue/ftueFlow.types';
import { useFtueCompletionFlow } from '../useFtueCompletionFlow';

const mocks = vi.hoisted(() => ({
  complete: vi.fn(),
  clearSync: vi.fn(),
  clearDraft: vi.fn(),
  markSession: vi.fn(),
  saveTeacherProfile: vi.fn(),
  toast: vi.fn(),
}));

vi.mock('@/services/api/ApiClient', () => ({
  default: {
    ftue: {
      complete: mocks.complete,
    },
  },
}));

vi.mock('@/services/storage/ftueSyncStore', () => ({
  ftueSyncStore: { clear: mocks.clearSync },
}));

vi.mock('@/services/storage/ftueDraftStore', () => ({
  ftueDraftStore: { clear: mocks.clearDraft },
}));

vi.mock('@/services/storage/teacherOnboardingStore', () => ({
  saveTeacherOnboardingProfile: mocks.saveTeacherProfile,
}));

vi.mock('@/services/auth/authNavigation', () => ({
  markExistingAuthenticatedSession: mocks.markSession,
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: mocks.toast,
}));

function createParentCompletionState(): FTUEState {
  return {
    currentStep: 'complete',
    role: FtueRole.Parent,
    isDemoFlow: false,
    parentEmail: 'parent@example.com',
    parentName: 'Parent User',
    consentSettings: null,
    language: 'en',
    age: 6,
    childDob: '2020-01-01',
    ageGroup: '6-7',
    avatar: {
      name: 'E2E Child',
      emoji: '🧒',
      skinTone: 0,
      hairStyle: 0,
      hairColor: 0,
      eyeStyle: 0,
      outfit: 0,
      accessory: 0,
    },
    parentSettings: {
      email: 'parent@example.com',
      screenTimeLimit: 60,
      ageAppropriateOnly: true,
      allowCompetitive: false,
      allowSocial: false,
    },
    tutorialCompleted: true,
    parentPinSet: true,
    firstChildDeferred: false,
  };
}

describe('useFtueCompletionFlow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
    mocks.complete.mockResolvedValue({ data: { success: true }, error: null, status: 201 });
    mocks.clearSync.mockResolvedValue(undefined);
    mocks.clearDraft.mockResolvedValue(undefined);
  });

  it('creates parent FTUE child through the profile boundary before marking FTUE complete', async () => {
    const createProfile = vi.fn().mockResolvedValue({ id: 'child-1' });
    const navigate = vi.fn() as unknown as NavigateFunction;
    const { result } = renderHook(() => useFtueCompletionFlow({
      navigate,
      isAuthenticated: true,
      displayName: 'Parent User',
      ensureDemoProfile: vi.fn(),
      createProfile,
    }));

    await act(async () => {
      await result.current.handleComplete(createParentCompletionState());
    });

    expect(createProfile).toHaveBeenCalledWith('E2E Child', '🧒', 6, '2020-01-01', 'ftue');
    expect(createProfile.mock.invocationCallOrder[0]).toBeLessThan(mocks.complete.mock.invocationCallOrder[0]);

    const payload = mocks.complete.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(payload.role).toBe(FtueRole.Parent);
    expect(payload).not.toHaveProperty('childProfile');
    expect(mocks.markSession).toHaveBeenCalledOnce();
  });
});