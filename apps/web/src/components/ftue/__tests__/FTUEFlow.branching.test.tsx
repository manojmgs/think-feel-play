// @vitest-environment jsdom

import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const onCompleteMock = vi.fn();
const setAgeGroupMock = vi.fn();
const feedbackClickMock = vi.fn();
const feedbackSuccessMock = vi.fn();

const motionFactory = (tag: keyof JSX.IntrinsicElements) => {
  return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement(tag, props as Record<string, unknown>, children);
};

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => motionFactory(prop as keyof JSX.IntrinsicElements),
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({ user: { role: 'anonymous' } }),
}));

vi.mock('@/contexts/ThemeContext', () => ({
  useTheme: () => ({ setAgeGroup: setAgeGroupMock }),
  AGE_BANDS: { TINY_EXPLORERS: 'tiny' },
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({ feedbackClick: feedbackClickMock, feedbackSuccess: feedbackSuccessMock }),
}));

vi.mock('@/components/game/LanguageSwitcherFloat', () => ({
  LanguageSwitcherFloat: () => <div data-testid="language-switcher" />,
}));

vi.mock('@/components/auth/AuthModal', () => ({
  AuthModal: () => null,
}));

vi.mock('@/services/storage/ftueDraftStore', () => ({
  ftueDraftStore: { load: vi.fn(async () => null), save: vi.fn(async () => undefined), clear: vi.fn(async () => undefined) },
}));

vi.mock('@/services/storage/ftueCompletionStore', () => ({
  ftueCompletionStore: { set: vi.fn(async () => undefined), clear: vi.fn(async () => undefined) },
}));

vi.mock('@/services/parent/parentPinService', () => ({
  setParentPin: vi.fn(),
  pushParentPinToCloud: vi.fn(),
}));

vi.mock('@/services/api/ApiClient', () => ({
  default: { parent: { linkPending: vi.fn(), saveConsent: vi.fn() } },
}));

vi.mock('@/hooks/use-toast', () => ({
  toast: vi.fn(),
}));

vi.mock('../SplashScreen', () => ({
  SplashScreen: ({ onComplete }: { onComplete: () => void }) => (
    <button type="button" onClick={onComplete}>finish splash</button>
  ),
}));

vi.mock('../RoleSelection', () => ({
  RoleSelection: ({ onRoleSelect }: { onRoleSelect: (role: 'kid' | 'parent' | 'teacher') => void }) => (
    <div>
      <button type="button" onClick={() => onRoleSelect('kid')}>kid</button>
      <button type="button" onClick={() => onRoleSelect('parent')}>parent</button>
      <button type="button" onClick={() => onRoleSelect('teacher')}>teacher</button>
    </div>
  ),
}));

vi.mock('@/components/privacy/ParentVerification', () => ({
  ParentVerification: ({ onVerified }: { onVerified: (email: string, fullName?: string) => void }) => (
    <button type="button" onClick={() => onVerified('parent@example.com', 'Parent')}>verified parent</button>
  ),
}));

vi.mock('@/components/privacy/PrivacyPolicy', () => ({
  PrivacyPolicy: ({ onAccept }: { onAccept: () => void }) => <button type="button" onClick={onAccept}>accept privacy</button>,
}));

vi.mock('@/components/privacy/ConsentCheckboxes', () => ({
  ConsentCheckboxes: ({ onComplete }: { onComplete: (settings: unknown) => void }) => <button type="button" onClick={() => onComplete({ isParentGuardian: true })}>accept consent</button>,
}));

vi.mock('../TeacherSetup', () => ({
  TeacherSetup: ({ onComplete }: { onComplete: (data: { email: string; age?: number }) => void }) => (
    <button type="button" onClick={() => onComplete({ email: 'teacher@school.edu', age: 35 })}>finish teacher setup</button>
  ),
}));

vi.mock('../AgeSelection', () => ({
  AgeSelection: () => <div>age selection</div>,
}));

vi.mock('../AvatarCreation', () => ({
  AvatarCreation: () => <div>avatar creation</div>,
}));

vi.mock('../ParentSetup', () => ({
  ParentSetup: ({ onComplete, onSkip }: { onComplete: (settings: unknown) => void; onSkip: () => void }) => (
    <div>
      <button type="button" onClick={() => onComplete({ email: 'parent@example.com', screenTimeLimit: 60, ageAppropriateOnly: true, allowCompetitive: false, allowSocial: false })}>finish parent setup</button>
      <button type="button" onClick={onSkip}>skip parent setup</button>
    </div>
  ),
}));

vi.mock('../TutorialIsland', () => ({
  TutorialIsland: ({ onComplete }: { onComplete: () => void }) => <button type="button" onClick={onComplete}>finish tutorial</button>,
}));

import { FTUEFlow } from '../FTUEFlow';

describe('FTUEFlow branching', () => {
  beforeEach(() => {
    onCompleteMock.mockClear();
    setAgeGroupMock.mockClear();
    feedbackClickMock.mockClear();
    feedbackSuccessMock.mockClear();
    window.localStorage.clear();
  });

  it('advances from splash to role selection', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'kid' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'teacher' })).toBeTruthy();
    });
  });

  it('completes the teacher branch without looping back through language', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
    fireEvent.click(screen.getByRole('button', { name: 'teacher' }));
    fireEvent.click(screen.getByRole('button', { name: 'finish teacher setup' }));

    await waitFor(() => {
      expect(onCompleteMock).toHaveBeenCalledWith(expect.objectContaining({
        role: 'teacher',
        teacherEmail: 'teacher@school.edu',
        currentStep: 'complete',
        tutorialCompleted: true,
      }));
    });
  });

  it('routes the kid branch into parent verification before completion', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
    fireEvent.click(screen.getByRole('button', { name: 'kid' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'verified parent' })).toBeTruthy();
    });

    expect(onCompleteMock).not.toHaveBeenCalled();
  });
});

