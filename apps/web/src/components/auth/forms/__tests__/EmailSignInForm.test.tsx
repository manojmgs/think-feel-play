// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { EmailSignInForm } from '../EmailSignInForm';

describe('EmailSignInForm', () => {
  it('shows a forgot-password action when email/password sign-in is visible', () => {
    const onForgotPassword = vi.fn();

    render(
      <EmailSignInForm
        initialEmail="parent@example.com"
        loading={false}
        banner={null}
        onSubmit={vi.fn()}
        onContinueWithGoogle={vi.fn()}
        onSendMagicLink={vi.fn()}
        onForgotPassword={onForgotPassword}
        onStartOnboarding={vi.fn()}
        onClearStatus={vi.fn()}
      />,
    );

    const forgotButton = screen.getByRole('button', { name: 'Forgot password?' });
    expect(forgotButton).toBeTruthy();

    fireEvent.click(forgotButton);
    expect(onForgotPassword).toHaveBeenCalledWith('parent@example.com');
  });
});
