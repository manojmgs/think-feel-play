// @vitest-environment jsdom

import * as React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, waitFor } from '@testing-library/react';
import { useFtueAutoSkip } from '../useFtueAutoSkip';
import type { FTUEState } from '@/components/ftue/FTUEFlow';

const updateStateMock = vi.fn();
const onCompleteMock = vi.fn();
const { toastMock } = vi.hoisted(() => ({
  toastMock: vi.fn(),
}));

let authState = {
  isAuthenticated: true,
  user: { id: 'parent-1', email: 'parent@example.com', displayName: 'Parent User' },
  session: null,
};

const isParentPinSetMock = vi.fn(() => false);
const hydrateChildProfilesFromDbMock = vi.fn(async () => ({ count: 0 }));
const checkExistingCloudProfileMock = vi.fn(async () => ({ found: true }));
const getReentryEmailMock = vi.fn(() => 'parent@example.com');
const getParentPinStatusFromServerMock = vi.fn(async () => ({ data: { isPinSet: false }, error: null }));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => isParentPinSetMock(),
}));

vi.mock('@/services/parent/parentPinApi', () => ({
  getParentPinStatusFromServer: (...args: unknown[]) => getParentPinStatusFromServerMock(...args),
}));

vi.mock('@/services/storage/cloudProfileService', () => ({
  hydrateChildProfilesFromDb: () => hydrateChildProfilesFromDbMock(),
  checkExistingCloudProfile: (...args: Parameters<typeof checkExistingCloudProfileMock>) => checkExistingCloudProfileMock(...args),
  getReentryEmail: () => getReentryEmailMock(),
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: toastMock,
}));

function Harness({ state }: { state: FTUEState }) {
  useFtueAutoSkip({
    state,
    isDraftHydrated: true,
    updateState: updateStateMock,
    onComplete: onCompleteMock,
  });

  return null;
}

describe('useFtueAutoSkip', () => {
  const parentState: FTUEState = {
    role: 'parent',
    currentStep: 'parent-verification',
    language: 'en',
    age: 6,
    tutorialCompleted: false,
    isDemoFlow: false,
    avatar: { name: '', emoji: '🧒' },
  } as FTUEState;

  beforeEach(() => {
    updateStateMock.mockClear();
    onCompleteMock.mockClear();
    toastMock.mockClear();
    isParentPinSetMock.mockClear();
    hydrateChildProfilesFromDbMock.mockClear();
    checkExistingCloudProfileMock.mockClear();
    getReentryEmailMock.mockClear();
    getParentPinStatusFromServerMock.mockClear();
    authState = {
      isAuthenticated: true,
      user: { id: 'parent-1', email: 'parent@example.com', displayName: 'Parent User' },
      session: null,
    };
    checkExistingCloudProfileMock.mockResolvedValue({ found: true });
    getReentryEmailMock.mockReturnValue('parent@example.com');
    getParentPinStatusFromServerMock.mockResolvedValue({ data: { isPinSet: false }, error: null });
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('routes re-entering parents back to create-profile when no child profile exists', async () => {
    render(<Harness state={parentState} />);

    await waitFor(() => {
      expect(updateStateMock).toHaveBeenCalledWith({ currentStep: 'create-profile' });
    });

    expect(toastMock).toHaveBeenCalled();
    expect(onCompleteMock).not.toHaveBeenCalled();
    expect(checkExistingCloudProfileMock).toHaveBeenCalledWith('parent-1', 'parent@example.com');
  });

  it('advances authenticated teachers from teacher-account to consent', async () => {
    authState = {
      isAuthenticated: true,
      user: { id: 'teacher-1', email: 'teacher@example.com', displayName: 'Teacher User' },
      session: null,
    };
    getReentryEmailMock.mockReturnValue(null);

    const teacherState = {
      ...parentState,
      role: 'teacher' as const,
      currentStep: 'teacher-account' as const,
      teacherEmail: null,
      teacherName: null,
    } as FTUEState;

    render(<Harness state={teacherState} />);

    await waitFor(() => {
      expect(updateStateMock).toHaveBeenCalledWith(expect.objectContaining({
        role: 'teacher',
        teacherEmail: 'teacher@example.com',
        teacherName: 'Teacher User',
        currentStep: 'consent',
      }));
    });
  });

  it('routes a verified parent straight to consent instead of the generic re-entry branch', async () => {
    getReentryEmailMock.mockReturnValue(null);
    checkExistingCloudProfileMock.mockResolvedValue({ found: false });
    window.sessionStorage.setItem('parent_email_verified', 'verified.parent@example.com');
    window.localStorage.setItem('pequemente_parent_account_ftue_v1', JSON.stringify({
      fullName: 'manoj',
      email: 'verified.parent@example.com',
      mode: 'create',
    }));

    render(<Harness state={parentState} />);

    await waitFor(() => {
      expect(updateStateMock).toHaveBeenCalledWith({
        parentEmail: 'verified.parent@example.com',
        parentName: 'manoj',
        currentStep: 'consent',
      });
    });
  });
});