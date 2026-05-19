// @vitest-environment jsdom

import { describe, expect, it, vi, beforeEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const signUpWithEmailMock = vi.fn();

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    signInWithEmail: vi.fn(),
    signInWithEmailAndPin: vi.fn(),
    signUpWithEmail: signUpWithEmailMock,
    signInWithGoogle: vi.fn(),
    signInWithPhone: vi.fn(),
  }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import { AuthModal } from './AuthModal';

describe('AuthModal duplicate email recovery', () => {
  beforeEach(() => {
    signUpWithEmailMock.mockReset();
  });

  it('switches duplicate sign-up attempts to the sign-in screen with the email preserved', async () => {
    signUpWithEmailMock.mockRejectedValueOnce({ code: 'auth/email-already-in-use' });

    render(
      <MemoryRouter>
        <AuthModal isOpen onClose={vi.fn()} initialTab="signup" />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('Your Name'), { target: { value: 'Parent User' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'parent@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } });
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'secret123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => {
      expect(signUpWithEmailMock).toHaveBeenCalledWith('parent@example.com', 'secret123', 'Parent User');
    });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy();
      expect(screen.getByTestId('login-button')).toBeTruthy();
    });

    expect((screen.getByTestId('email-input') as HTMLInputElement).value).toBe('parent@example.com');
  });
});

