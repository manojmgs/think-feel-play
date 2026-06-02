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

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/services/parent/parentPinService', () => ({
  isParentPinSet: () => isParentPinSetMock(),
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
    currentStep: 'complete',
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
    authState = {
      isAuthenticated: true,
      user: { id: 'parent-1', email: 'parent@example.com', displayName: 'Parent User' },
      session: null,
    };
    checkExistingCloudProfileMock.mockResolvedValue({ found: true });
    getReentryEmailMock.mockReturnValue('parent@example.com');
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  it('routes re-entering parents back to avatar when no child profile exists', async () => {
    render(<Harness state={parentState} />);

    await waitFor(() => {
      expect(updateStateMock).toHaveBeenCalledWith({ currentStep: 'avatar' });
    });

    expect(toastMock).toHaveBeenCalled();
    expect(onCompleteMock).not.toHaveBeenCalled();
    expect(checkExistingCloudProfileMock).toHaveBeenCalledWith('parent-1', 'parent@example.com');
  });
});