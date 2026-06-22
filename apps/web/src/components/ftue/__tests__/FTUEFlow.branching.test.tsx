// @vitest-environment jsdom
/* eslint-disable */

import * as React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { rememberFtueAuthResumeIntent } from '@/services/auth/authNavigation';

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

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: 'en', setLanguage: vi.fn() }),
}));

vi.mock('@/contexts/ThemeContext', () => ({
  useTheme: () => ({ setAgeGroup: setAgeGroupMock }),
  AGE_BANDS: { TINY_EXPLORERS: 'tiny' },
}));

vi.mock('@/modules/kid-theme', () => ({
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
  setParentPin: () => undefined,
  isParentPinSet: () => false,
  PARENT_PIN_STATUS_CHANGED_EVENT: 'pequemente:parent-pin-status-changed',
}));

vi.mock('@/services/api/ApiClient', () => ({
  default: { parent: { linkPending: vi.fn(), saveConsent: vi.fn() } },
}));

vi.mock('@/services/storage/consentStore', () => ({
  consentStore: { save: vi.fn(async () => undefined), load: vi.fn(async () => null), clear: vi.fn(async () => undefined) },
  CURRENT_CONSENT_VERSION: '2026-05-10-v1',
}));

vi.mock('@/services/storage/OfflineSyncQueue', () => ({
  offlineSyncQueue: { enqueue: vi.fn(async () => ({})), flush: vi.fn(), getPendingItems: vi.fn(async () => []) },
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

vi.mock('../LanguageSelection', () => ({
  LanguageSelection: ({ onComplete }: { onComplete: (language: string) => void }) => (
    <button type="button" onClick={() => onComplete('en')}>finish language</button>
  ),
}));

vi.mock('@/components/privacy/ParentVerification', () => ({
  ParentVerification: ({ onVerified }: { onVerified: (email: string, fullName?: string) => void }) => (
    <button type="button" onClick={() => onVerified('parent@example.com', 'Parent')}>verified parent</button>
  ),
}));

vi.mock('../TeacherAccountStep', () => ({
  TeacherAccountStep: ({ onVerified }: { onVerified: (email: string, fullName?: string) => void }) => (
    <button type="button" onClick={() => onVerified('teacher@example.com', 'Teacher')}>verified teacher account</button>
  ),
}));

vi.mock('@/components/privacy/PrivacyPolicy', () => ({
  PrivacyPolicy: ({ onAccept }: { onAccept: () => void }) => <button type="button" onClick={onAccept}>accept privacy</button>,
}));

vi.mock('@/components/privacy/ConsentCheckboxes', () => ({
  ConsentCheckboxes: ({ onComplete }: { onComplete: (settings: unknown) => void }) => <button type="button" onClick={() => onComplete({ isParentGuardian: true })}>accept consent</button>,
}));

vi.mock('../steps/ConsentStep', () => ({
  ConsentStep: ({ onComplete, isParentGuardian }: { onComplete: (result: unknown) => void; isParentGuardian?: boolean }) => (
    <button
      type="button"
      onClick={() => onComplete({ essential: true, analytics: false, aiInsights: false, marketingEmail: false, acceptedAt: new Date().toISOString(), locale: 'en' })}
    >
      {isParentGuardian === false ? 'accept teacher consent' : 'accept consent'}
    </button>
  ),
}));

vi.mock('../steps/ValuePropStep', () => ({
  ValuePropStep: ({ onContinue }: { onContinue: () => void }) => (
    <button type="button" onClick={onContinue}>continue parent value</button>
  ),
}));

vi.mock('../TeacherSetup', () => ({
  TeacherSetup: ({ onComplete }: { onComplete: (data: { name: string; email: string; institutionName?: string; className?: string; age?: number }) => void }) => (
    <button type="button" onClick={() => onComplete({ name: 'Ms. Rivera', email: 'teacher@school.edu', institutionName: 'Sunrise Academy', className: 'Grade 5 Blue', age: 35 })}>finish teacher setup</button>
  ),
}));

// Sprint 4 mocks
vi.mock('../TeacherPathSelect', () => ({
  TeacherPathSelect: ({ onSelect }: { onSelect: (path: 'independent' | 'school') => void }) => (
    <button type="button" onClick={() => onSelect('independent')}>select independent path</button>
  ),
}));

vi.mock('../SchoolCodeJoin', () => ({
  SchoolCodeJoin: ({ onJoin }: { onJoin: (code: string) => void }) => (
    <button type="button" onClick={() => onJoin('ABC123')}>join school code</button>
  ),
}));

vi.mock('../TeacherHeatmapWow', () => ({
  TeacherHeatmapWow: ({ onContinue }: { onContinue: () => void }) => (
    <button type="button" onClick={onContinue}>finish teacher heatmap</button>
  ),
}));

vi.mock('../AgeSelection', () => ({
  AgeSelection: ({ role, onComplete }: { role: 'parent' | 'user'; onComplete: (age: number, ageGroup: string) => void }) => (
    <div>
      <div>{`age selection role:${role}`}</div>
      <button type="button" onClick={() => onComplete(6, '5-7')}>finish age selection</button>
    </div>
  ),
}));

vi.mock('../ParentPinSetup', () => ({
  ParentPinSetup: ({ onComplete }: { onComplete: (pin: string) => void }) => (
    <button type="button" onClick={() => onComplete('1234')}>finish parent pin</button>
  ),
}));

vi.mock('../ParentChildProfileStep', () => ({
  ParentChildProfileStep: ({ onComplete }: { onComplete: (profile: { name: string; avatar: string; age: number; ageGroup: string; dob: string }) => void }) => (
    <button type="button" onClick={() => onComplete({ name: 'Demo Child', avatar: '🧒', age: 6, ageGroup: '5-7', dob: '2018-01-01' })}>finish child profile</button>
  ),
}));

vi.mock('../AvatarCreation', () => ({
  AvatarCreation: ({ onComplete }: { onComplete: (avatar: { name: string; emoji: string }) => void }) => (
    <button type="button" onClick={() => onComplete({ name: 'Demo Child', emoji: '🧒' })}>finish avatar</button>
  ),
}));

vi.mock('../ParentSetup', () => ({
  ParentSetup: ({ onComplete, onSkip }: { onComplete: (settings: unknown) => void; onSkip: () => void }) => (
    <div>
      <button type="button" onClick={() => onComplete({ email: 'parent@example.com', screenTimeLimit: 60, ageAppropriateOnly: true, allowCompetitive: false, allowSocial: false })}>finish parent setup</button>
      <button type="button" onClick={onSkip}>skip parent setup</button>
    </div>
  ),
}));

function ParentHandoffStepMock({ childName, onContinue }: { childName: string; onContinue: () => void }) {
  return <button type="button" onClick={onContinue}>{`Hand the device to ${childName}`}</button>;
}

function mockParentHandoffModule() {
  return {
    ParentHandoffStep: ParentHandoffStepMock,
  };
}

vi.mock('../ParentHandoffStep', mockParentHandoffModule);

import { FTUEFlow } from '../FTUEFlow';

async function driveParentBranchToHandoff(): Promise<void> {
  fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
  fireEvent.click(screen.getByRole('button', { name: 'finish language' }));
  fireEvent.click(screen.getByRole('button', { name: 'parent' }));
  fireEvent.click(screen.getByRole('button', { name: 'continue parent value' }));
  fireEvent.click(screen.getByRole('button', { name: 'verified parent' }));
  fireEvent.click(screen.getByRole('button', { name: 'accept privacy' }));
  fireEvent.click(screen.getByRole('button', { name: 'accept consent' }));

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'finish parent pin' })).toBeTruthy();
  });

  fireEvent.click(screen.getByRole('button', { name: 'finish parent pin' }));

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'finish child profile' })).toBeTruthy();
  });
  fireEvent.click(screen.getByRole('button', { name: 'finish child profile' }));

  await waitFor(() => {
    expect(screen.getByRole('button', { name: 'finish parent setup' })).toBeTruthy();
  });
  fireEvent.click(screen.getByRole('button', { name: 'finish parent setup' }));
}

async function expectParentHandoffScreen(): Promise<void> {
  await waitFor(() => {
    expect(screen.getByText(/Hand the device to Demo Child/i)).toBeTruthy();
  });
}

describe('FTUEFlow branching', () => {
  beforeEach(() => {
    onCompleteMock.mockClear();
    setAgeGroupMock.mockClear();
    feedbackClickMock.mockClear();
    feedbackSuccessMock.mockClear();
    window.localStorage.clear();
  });

  it('advances from splash to language selection and then role selection', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'finish language' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'finish language' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'kid' })).toBeTruthy();
      expect(screen.getByRole('button', { name: 'teacher' })).toBeTruthy();
    });
  });

  it('completes the teacher branch through account and consent before setup', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    await new Promise((resolve) => setTimeout(resolve, 0));

    // Teacher now goes through account → consent → path-select → teacher-setup → heatmap-wow
    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
    fireEvent.click(screen.getByRole('button', { name: 'finish language' }));
    fireEvent.click(screen.getByRole('button', { name: 'teacher' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'verified teacher account' })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: 'verified teacher account' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'accept teacher consent' })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: 'accept teacher consent' }));

    // Teacher path-select step (independent path)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'select independent path' })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: 'select independent path' }));

    // teacher-setup step
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'finish teacher setup' })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: 'finish teacher setup' }));

    // Sprint 4: heatmap WOW step (independent skips school-code)
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'finish teacher heatmap' })).toBeTruthy();
    });
    fireEvent.click(screen.getByRole('button', { name: 'finish teacher heatmap' }));

    await waitFor(() => {
      expect(onCompleteMock).toHaveBeenCalledWith(expect.objectContaining({
        role: 'teacher',
        teacherPath: 'independent',
        currentStep: 'complete',
        tutorialCompleted: true,
        isDemoFlow: false,
      }));
    });
  });

  it('routes the kid branch into parent verification before completion', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
    fireEvent.click(screen.getByRole('button', { name: 'finish language' }));
    fireEvent.click(screen.getByRole('button', { name: 'kid' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'verified parent' })).toBeTruthy();
    });

    expect(onCompleteMock).not.toHaveBeenCalled();
  });

  it('keeps the real parent branch on parent onboarding after consent and PIN setup', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
    fireEvent.click(screen.getByRole('button', { name: 'finish language' }));
    fireEvent.click(screen.getByRole('button', { name: 'parent' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'continue parent value' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'continue parent value' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'verified parent' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'verified parent' }));
    fireEvent.click(screen.getByRole('button', { name: 'accept privacy' }));
    fireEvent.click(screen.getByRole('button', { name: 'accept consent' }));

    // handleConsentComplete is now async (writes consent to IndexedDB first) — wait for state advance
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'finish parent pin' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'finish parent pin' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'finish child profile' })).toBeTruthy();
    });

    expect(onCompleteMock).not.toHaveBeenCalled();
  });

  it('resumes a kid OAuth flow directly from parent verification to consent', async () => {
    rememberFtueAuthResumeIntent({
      role: 'kid',
      currentStep: 'parent-verification',
      intendedNextStep: 'consent',
      accountAuthMethod: 'google',
      entryIntent: 'kid',
    });

    render(<FTUEFlow onComplete={onCompleteMock} />);

    await new Promise((resolve) => setTimeout(resolve, 0));

    fireEvent.click(screen.getByRole('button', { name: 'finish splash' }));
    fireEvent.click(screen.getByRole('button', { name: 'finish language' }));
    fireEvent.click(screen.getByRole('button', { name: 'kid' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'verified parent' })).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'verified parent' }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'accept consent' })).toBeTruthy();
    });

    expect(screen.queryByRole('button', { name: 'accept privacy' })).toBeNull();
  });

  it('shows an explicit handoff screen before completing the parent flow', async () => {
    render(<FTUEFlow onComplete={onCompleteMock} />);

    await new Promise((resolve) => setTimeout(resolve, 0));

    await driveParentBranchToHandoff();

    await expectParentHandoffScreen();

    fireEvent.click(screen.getByRole('button', { name: /Hand the device to Demo Child/i }));

    await waitFor(() => {
      expect(onCompleteMock).toHaveBeenCalledWith(expect.objectContaining({
        role: 'parent',
        tutorialCompleted: true,
        currentStep: 'complete',
      }));
    });
  });
});

