// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import { PARENT_ACCOUNT_DRAFT_KEYS } from './parentAccount/parentAccount.draft';

const {
  feedbackClickMock,
  feedbackSuccessMock,
  feedbackErrorMock,
  checkAccountExistsByEmailMock,
  normalizeAccountLookupEmailMock,
  signInWithOAuthMock,
  signInWithOtpMock,
  signInWithPasswordMock,
  signUpMock,
  requestPasswordResetMock,
  getUserMock,
  browserStorageGetItemMock,
  browserStorageSetItemMock,
  browserStorageRemoveItemMock,
} = vi.hoisted(() => ({
  feedbackClickMock: vi.fn(),
  feedbackSuccessMock: vi.fn(),
  feedbackErrorMock: vi.fn(),
  checkAccountExistsByEmailMock: vi.fn(),
  normalizeAccountLookupEmailMock: vi.fn((email: string) => email.trim().toLowerCase()),
  signInWithOAuthMock: vi.fn(),
  signInWithOtpMock: vi.fn(),
  signInWithPasswordMock: vi.fn(),
  signUpMock: vi.fn(),
  requestPasswordResetMock: vi.fn(),
  getUserMock: vi.fn(),
  browserStorageGetItemMock: vi.fn(() => null),
  browserStorageSetItemMock: vi.fn(),
  browserStorageRemoveItemMock: vi.fn(),
}));

const draftStorage = new Map<string, string>();

const motionFactory = (tag: keyof JSX.IntrinsicElements) => {
  return ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) =>
    React.createElement(tag, props as Record<string, unknown>, children);
};

let currentLanguage: 'en' | 'fr' | 'hi' = 'en';

vi.mock('framer-motion', () => ({
  motion: new Proxy({}, {
    get: (_target, prop: string) => motionFactory(prop as keyof JSX.IntrinsicElements),
  }),
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({
    feedbackClick: feedbackClickMock,
    feedbackSuccess: feedbackSuccessMock,
    feedbackError: feedbackErrorMock,
  }),
}));

vi.mock('@/contexts/LanguageContext', () => ({
  useLanguage: () => ({ language: currentLanguage }),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: getUserMock,
      signInWithOAuth: signInWithOAuthMock,
      signInWithOtp: signInWithOtpMock,
      signInWithPassword: signInWithPasswordMock,
      signUp: signUpMock,
    },
  },
}));

vi.mock('@/components/game/_platform/infra/BrowserLocalStorageAdapter', () => ({
  browserStorage: {
    getItem: browserStorageGetItemMock,
    setItem: browserStorageSetItemMock,
    removeItem: browserStorageRemoveItemMock,
  },
}));

vi.mock('@/services/auth/accountExistenceService', () => ({
  checkAccountExistsByEmail: checkAccountExistsByEmailMock,
  normalizeAccountLookupEmail: normalizeAccountLookupEmailMock,
}));

vi.mock('@/contexts/auth/SupabaseAuthService', () => ({
  requestPasswordReset: requestPasswordResetMock,
}));

import { ParentVerification } from './ParentVerification';
import { TeacherAccountStep } from '@/components/ftue/TeacherAccountStep';

function fillCreateForm() {
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Parent Tester' } });
  fireEvent.change(screen.getByLabelText('Parent email'), { target: { value: 'Parent.Tester@Example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Example123!' } });
  fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'Example123!' } });
}

describe('ParentVerification parent account step', () => {
  beforeEach(() => {
    currentLanguage = 'en';
    draftStorage.clear();
    window.localStorage.clear();
    feedbackClickMock.mockReset();
    feedbackSuccessMock.mockReset();
    feedbackErrorMock.mockReset();
    checkAccountExistsByEmailMock.mockReset();
    normalizeAccountLookupEmailMock.mockClear();
    signInWithOAuthMock.mockReset();
    signInWithOtpMock.mockReset();
    signInWithPasswordMock.mockReset();
    signUpMock.mockReset();
    requestPasswordResetMock.mockReset();
    getUserMock.mockResolvedValue({ data: { user: null } });
    browserStorageGetItemMock.mockImplementation((key: string) => draftStorage.get(key) ?? null);
    browserStorageSetItemMock.mockImplementation((key: string, value: string) => {
      draftStorage.set(key, value);
    });
    browserStorageRemoveItemMock.mockImplementation((key: string) => {
      draftStorage.delete(key);
    });
  });

  it('renders the real parent account step without phone or PIN entry', () => {
    render(<ParentVerification onVerified={vi.fn()} />);

    expect(screen.getByText('Create the parent account')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create account' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send magic link' })).toBeTruthy();
    expect(screen.queryByText('Email + PIN')).toBeNull();
    expect(screen.queryByText(/Phone/)).toBeNull();
  });

  it('renders the teacher account step without phone or PIN entry', () => {
    render(<TeacherAccountStep onVerified={vi.fn()} />);

    expect(screen.getByText('Create the teacher account')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Create account' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send magic link' })).toBeTruthy();
    expect(screen.queryByText('Email + PIN')).toBeNull();
    expect(screen.queryByText(/Phone/)).toBeNull();
  });

  it('persists teacher FTUE intent before the Google redirect', async () => {
    signInWithOAuthMock.mockResolvedValue({ error: null });

    render(<TeacherAccountStep onVerified={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Teacher name'), { target: { value: 'Teacher Tester' } });
    fireEvent.change(screen.getByLabelText('Teacher email'), { target: { value: 'teacher.tester@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

    await waitFor(() => {
      expect(signInWithOAuthMock).toHaveBeenCalledWith(expect.objectContaining({
        provider: 'google',
        options: expect.objectContaining({
          redirectTo: `${window.location.origin}/auth/callback`,
        }),
      }));
    });

    expect(readFtueAuthResumeIntent()).toEqual(expect.objectContaining({
      role: 'teacher',
      currentStep: 'teacher-account',
      intendedNextStep: 'consent',
      accountAuthMethod: 'google',
      entryIntent: 'teacher',
    }));
  });

  it('hydrates only the parent draft into the parent account step', () => {
    draftStorage.set(PARENT_ACCOUNT_DRAFT_KEYS.parent, JSON.stringify({ fullName: 'Parent Draft', email: 'parent@example.com', mode: 'signin' }));

    render(<ParentVerification onVerified={vi.fn()} />);

    expect(screen.getByLabelText('Full name')).toHaveValue('Parent Draft');
    expect(screen.getByLabelText('Parent email')).toHaveValue('parent@example.com');
  });

  it('ignores a parent draft when rendering the teacher account step', () => {
    draftStorage.set(PARENT_ACCOUNT_DRAFT_KEYS.parent, JSON.stringify({ fullName: 'Parent Draft', email: 'parent@example.com', mode: 'signin' }));

    render(<TeacherAccountStep onVerified={vi.fn()} />);

    expect(screen.getByText('Create the teacher account')).toBeTruthy();
    expect(screen.getByLabelText('Teacher name')).toHaveValue('');
    expect(screen.getByLabelText('Teacher email')).toHaveValue('');
  });

  it('ignores a teacher draft when rendering the parent account step', () => {
    draftStorage.set(PARENT_ACCOUNT_DRAFT_KEYS.teacher, JSON.stringify({ fullName: 'Teacher Draft', email: 'teacher@example.com', mode: 'signin' }));

    render(<ParentVerification onVerified={vi.fn()} />);

    expect(screen.getByText('Create the parent account')).toBeTruthy();
    expect(screen.getByLabelText('Full name')).toHaveValue('');
    expect(screen.getByLabelText('Parent email')).toHaveValue('');
  });

  it('switching from parent to teacher remounts the form and ignores the mismatched draft', () => {
    draftStorage.set(PARENT_ACCOUNT_DRAFT_KEYS.parent, JSON.stringify({ fullName: 'Parent Draft', email: 'parent@example.com', mode: 'signin' }));

    const { rerender } = render(<ParentVerification onVerified={vi.fn()} />);
    expect(screen.getByLabelText('Full name')).toHaveValue('Parent Draft');

    rerender(<TeacherAccountStep onVerified={vi.fn()} />);

    expect(screen.getByLabelText('Teacher name')).toHaveValue('');
    expect(screen.getByLabelText('Teacher email')).toHaveValue('');
  });

  it('shows inline validation and focuses the full name field when create mode is missing it', async () => {
    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Parent email'), { target: { value: 'parent.tester@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Example123!' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'Example123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeTruthy();
    });

    await waitFor(() => {
      expect(screen.getByLabelText('Full name')).toHaveFocus();
    });
    expect(signUpMock).not.toHaveBeenCalled();
  });

  it('creates a new account and shows the confirmation message for a new email', async () => {
    checkAccountExistsByEmailMock.mockResolvedValue({ exists: false, source: 'rpc' });
    signUpMock.mockResolvedValue({ data: { session: null }, error: null });

    render(<ParentVerification onVerified={vi.fn()} />);

    fillCreateForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(checkAccountExistsByEmailMock).toHaveBeenCalledWith('parent.tester@example.com');
    });

    await waitFor(() => {
      expect(signUpMock).toHaveBeenCalledWith(expect.objectContaining({
        email: 'parent.tester@example.com',
        password: 'Example123!',
        options: expect.objectContaining({
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        }),
      }));
    });

    expect(screen.getByText('We created the account for parent.tester@example.com. Click the confirmation link to continue.')).toBeTruthy();
  });

  it('switches an existing email to sign-in mode instead of redirecting away', async () => {
    const onVerified = vi.fn();
    checkAccountExistsByEmailMock.mockResolvedValue({ exists: true, source: 'rpc' });
    signInWithPasswordMock.mockResolvedValue({ data: { user: { email: 'parent.tester@example.com' } }, error: null });

    render(<ParentVerification onVerified={onVerified} />);

    fillCreateForm();
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));

    await waitFor(() => {
      expect(checkAccountExistsByEmailMock).toHaveBeenCalledWith('parent.tester@example.com');
    });

    expect(screen.getByText('This email already has an account. Sign in to continue.')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByLabelText('Password')).toHaveFocus();
    });
    expect(screen.queryByLabelText('Confirm password')).toBeNull();

    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Example123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(signInWithPasswordMock).toHaveBeenCalledWith({
        email: 'parent.tester@example.com',
        password: 'Example123!',
      });
    });

    expect(onVerified).toHaveBeenCalledWith('parent.tester@example.com', 'Parent Tester');

    expect(screen.getByRole('button', { name: 'Forgot password?' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Forgot password?' }));

    await waitFor(() => {
      expect(requestPasswordResetMock).toHaveBeenCalledWith('parent.tester@example.com');
    });
  });

  it('ignores full name and confirm password in sign-in mode', async () => {
    signInWithPasswordMock.mockResolvedValue({ data: { user: { email: 'parent.tester@example.com' } }, error: null });

    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    fireEvent.change(screen.getByLabelText('Parent email'), { target: { value: 'parent.tester@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'Example123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => {
      expect(signInWithPasswordMock).toHaveBeenCalledWith({
        email: 'parent.tester@example.com',
        password: 'Example123!',
      });
    });

    expect(screen.queryByText('Full name is required')).toBeNull();
    expect(screen.queryByLabelText('Confirm password')).toBeNull();
  });

  it('starts Google sign-in with the current-origin callback url', async () => {
    signInWithOAuthMock.mockResolvedValue({ error: null });

    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Google Parent' } });
    fireEvent.change(screen.getByLabelText('Parent email'), { target: { value: 'google.parent@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));

    await waitFor(() => {
      expect(signInWithOAuthMock).toHaveBeenCalledWith(expect.objectContaining({
        provider: 'google',
        options: expect.objectContaining({
          redirectTo: `${window.location.origin}/auth/callback`,
        }),
      }));
    });

    expect(readFtueAuthResumeIntent()).toEqual(expect.objectContaining({
      role: 'parent',
      currentStep: 'parent-verification',
      intendedNextStep: 'consent',
      accountAuthMethod: 'google',
      entryIntent: 'parent',
    }));
  });

  it('sends a magic link with the current-origin callback url', async () => {
    signInWithOtpMock.mockResolvedValue({ error: null });

    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Magic Parent' } });
    fireEvent.change(screen.getByLabelText('Parent email'), { target: { value: 'Magic.Parent@Example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send magic link' }));

    await waitFor(() => {
      expect(signInWithOtpMock).toHaveBeenCalledWith(expect.objectContaining({
        email: 'magic.parent@example.com',
        options: expect.objectContaining({
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          shouldCreateUser: true,
          data: expect.objectContaining({
            display_name: 'Magic Parent',
            role: 'parent',
          }),
        }),
      }));
    });

    expect(readFtueAuthResumeIntent()).toEqual(expect.objectContaining({
      role: 'parent',
      currentStep: 'parent-verification',
      intendedNextStep: 'consent',
      accountAuthMethod: 'magic-link',
      entryIntent: 'parent',
    }));

    expect(screen.getByText('We sent a sign-in link to magic.parent@example.com. Open it on this device to continue.')).toBeTruthy();
  });
});