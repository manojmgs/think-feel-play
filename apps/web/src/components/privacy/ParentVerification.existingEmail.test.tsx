// @vitest-environment jsdom

import * as React from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

const {
  navigateMock,
  feedbackClickMock,
  feedbackSuccessMock,
  feedbackErrorMock,
  checkAccountExistsByEmailMock,
  normalizeAccountLookupEmailMock,
  signInWithOtpMock,
  getUserMock,
  toastMock,
  browserStorageSetItemMock,
} = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  feedbackClickMock: vi.fn(),
  feedbackSuccessMock: vi.fn(),
  feedbackErrorMock: vi.fn(),
  checkAccountExistsByEmailMock: vi.fn(),
  normalizeAccountLookupEmailMock: vi.fn((email: string) => email.trim().toLowerCase()),
  signInWithOtpMock: vi.fn(),
  getUserMock: vi.fn(),
  toastMock: vi.fn(),
  browserStorageSetItemMock: vi.fn(),
}));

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

vi.mock('react-router-dom', async () => ({
  useNavigate: () => navigateMock,
}));

vi.mock('@/hooks/useDeviceFeedback', () => ({
  useDeviceFeedback: () => ({
    feedbackClick: feedbackClickMock,
    feedbackSuccess: feedbackSuccessMock,
    feedbackError: feedbackErrorMock,
  }),
}));

vi.mock('@/hooks/usePlayerProfile', () => ({
  usePlayerProfile: vi.fn(),
}));

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({ signInWithGoogle: vi.fn() }),
}));

vi.mock('@/components/ui/use-toast', () => ({
  toast: toastMock,
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: getUserMock,
      signInWithOtp: signInWithOtpMock,
    },
  },
}));

vi.mock('@/components/game/_platform/infra/BrowserLocalStorageAdapter', () => ({
  browserStorage: {
    getItem: vi.fn(() => null),
    setItem: browserStorageSetItemMock,
    removeItem: vi.fn(),
  },
}));

vi.mock('@/services/storage/cloudProfileService', () => ({
  checkExistingCloudProfile: vi.fn(async () => ({ found: false, profileId: null })),
  markExistingProfileFlow: vi.fn(),
}));

vi.mock('@/services/auth/accountExistenceService', () => ({
  checkAccountExistsByEmail: checkAccountExistsByEmailMock,
  normalizeAccountLookupEmail: normalizeAccountLookupEmailMock,
}));

import { ParentVerification } from './ParentVerification';

describe('ParentVerification existing email guard', () => {
  beforeEach(() => {
    navigateMock.mockReset();
    feedbackClickMock.mockReset();
    feedbackSuccessMock.mockReset();
    feedbackErrorMock.mockReset();
    checkAccountExistsByEmailMock.mockReset();
    normalizeAccountLookupEmailMock.mockClear();
    signInWithOtpMock.mockReset();
    toastMock.mockReset();
    browserStorageSetItemMock.mockReset();
    getUserMock.mockResolvedValue({ data: { user: null } });
  });

  it('redirects an already-registered email to login and never sends OTP', async () => {
    checkAccountExistsByEmailMock.mockResolvedValue({ exists: true, source: 'rpc' });
    signInWithOtpMock.mockResolvedValue({ error: null });

    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Manoj Singh' } });
    fireEvent.change(screen.getByPlaceholderText('parent@example.com'), { target: { value: 'manoj.geet@gmail.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Verification' }));

    await waitFor(() => {
      expect(checkAccountExistsByEmailMock).toHaveBeenCalledWith('manoj.geet@gmail.com');
    });

    expect(signInWithOtpMock).not.toHaveBeenCalled();
    expect(navigateMock).toHaveBeenCalledWith(
      '/login?email=manoj.geet%40gmail.com&from=ftue-existing-user',
      { replace: true },
    );
    expect(toastMock).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Welcome back! 👋',
    }));
  });

  it('sends OTP for a new email and advances to the verification-sent step', async () => {
    checkAccountExistsByEmailMock.mockResolvedValue({ exists: false, source: 'rpc' });
    signInWithOtpMock.mockResolvedValue({ error: null });

    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'New Parent' } });
    fireEvent.change(screen.getByPlaceholderText('parent@example.com'), { target: { value: 'new.parent@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Verification' }));

    await waitFor(() => {
      expect(signInWithOtpMock).toHaveBeenCalledWith(expect.objectContaining({
        email: 'new.parent@example.com',
      }));
    });

    await waitFor(() => {
      expect(screen.getByText('Check Your Email')).toBeTruthy();
    });

    expect(navigateMock).not.toHaveBeenCalled();
    expect(browserStorageSetItemMock).toHaveBeenCalledWith(
      'pequemente_parent_email_for_verification',
      'new.parent@example.com',
    );
  });

  it('redirects to login when lookup is unavailable and Supabase rate-limits OTP', async () => {
    checkAccountExistsByEmailMock.mockResolvedValue({ exists: false, source: 'unavailable' });
    signInWithOtpMock.mockResolvedValue({ error: { message: 'email rate limit exceeded' } });

    render(<ParentVerification onVerified={vi.fn()} />);

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Retry Parent' } });
    fireEvent.change(screen.getByPlaceholderText('parent@example.com'), { target: { value: 'retry.parent@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send Verification' }));

    await waitFor(() => {
      expect(signInWithOtpMock).toHaveBeenCalled();
    });

    expect(navigateMock).toHaveBeenCalledWith(
      '/login?email=retry.parent%40example.com&from=ftue-rate-limit-fallback',
      { replace: true },
    );
    expect(toastMock).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Let’s sign in instead',
    }));
  });
});



