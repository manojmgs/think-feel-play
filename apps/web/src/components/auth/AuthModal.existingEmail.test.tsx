// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => ({
    signInWithEmail: vi.fn(),
    signInWithEmailAndPin: vi.fn(),
    signUpWithEmail: vi.fn(),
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

describe('AuthModal sign-in email hydration', () => {
  it('shows the sign-in screen with the email preserved', () => {
    render(
      <MemoryRouter>
        <AuthModal isOpen onClose={vi.fn()} initialTab="signin" initialEmail="parent@example.com" />
      </MemoryRouter>,
    );

    expect(screen.getByRole('button', { name: 'Sign In' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Sign Up' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Email + PIN' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Phone' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Email' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Magic Link' })).toBeTruthy();
    expect((screen.getByTestId('email-input') as HTMLInputElement).value).toBe('parent@example.com');
  });
});

