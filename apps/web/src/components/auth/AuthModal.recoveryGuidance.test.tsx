// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EmailSignInForm } from './forms/EmailSignInForm';
import type { AuthBannerState } from './auth-modal.types';

const invalidCredentialsBanner: AuthBannerState = {
  tone: 'warning',
  kind: 'invalid-credentials',
  message: 'This email/password did not work. If this account was created with Google or Magic Link, use that method instead.',
};

const noAccountBanner: AuthBannerState = {
  tone: 'warning',
  kind: 'no-account',
  message: 'No account found. Start onboarding.',
};

describe('AuthModal recovery guidance', () => {
  it('shows the invalid-credentials recovery actions in the sign-in form', () => {
    render(
      <EmailSignInForm
        initialEmail="parent@example.com"
        loading={false}
        banner={invalidCredentialsBanner}
        onSubmit={vi.fn()}
        onContinueWithGoogle={vi.fn()}
        onSendMagicLink={vi.fn()}
        onForgotPassword={vi.fn()}
        onStartOnboarding={vi.fn()}
        onClearStatus={vi.fn()}
      />,
    );

    expect(screen.getByText(/This email\/password did not work/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Send Magic Link' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Forgot password?' })).toBeTruthy();
  });

  it('shows the onboarding action for unknown accounts', () => {
    const onStartOnboarding = vi.fn();

    render(
      <EmailSignInForm
        initialEmail="new-parent@example.com"
        loading={false}
        banner={noAccountBanner}
        onSubmit={vi.fn()}
        onContinueWithGoogle={vi.fn()}
        onSendMagicLink={vi.fn()}
        onForgotPassword={vi.fn()}
        onStartOnboarding={onStartOnboarding}
        onClearStatus={vi.fn()}
      />,
    );

    expect(screen.getByText(/No account found/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Start onboarding' }));
    expect(onStartOnboarding).toHaveBeenCalledTimes(1);
  });
});
