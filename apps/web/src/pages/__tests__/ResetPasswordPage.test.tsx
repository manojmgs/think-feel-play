// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AUTH_ROUTE_STORAGE } from '@/constants/authRoutes';

const mocks = vi.hoisted(() => ({
  navigateMock: vi.fn(),
  useAuthMock: vi.fn(),
  updatePasswordMock: vi.fn(),
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mocks.navigateMock,
  };
});

vi.mock('@/contexts/useAuth', () => ({
  useAuth: () => mocks.useAuthMock(),
}));

vi.mock('@/contexts/auth/SupabaseAuthService', () => ({
  updatePassword: mocks.updatePasswordMock,
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

import ResetPasswordPage from '../ResetPasswordPage';

describe('ResetPasswordPage', () => {
  beforeEach(() => {
    mocks.navigateMock.mockReset();
    mocks.updatePasswordMock.mockReset();
    mocks.useAuthMock.mockReturnValue({ isAuthenticated: true, isLoading: false });
    window.sessionStorage.clear();
    window.sessionStorage.setItem(AUTH_ROUTE_STORAGE.PASSWORD_RECOVERY_SESSION_STORAGE_KEY, 'true');
  });

  it('updates the password and offers a return-to-login action', async () => {
    mocks.updatePasswordMock.mockResolvedValue(undefined);

    render(
      <MemoryRouter initialEntries={['/auth/reset-password']}>
        <ResetPasswordPage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NewPassword123!' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'NewPassword123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    await waitFor(() => {
      expect(mocks.updatePasswordMock).toHaveBeenCalledWith('NewPassword123!');
    });

    expect(screen.getByText('Password updated')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue to sign in' }));
    expect(mocks.navigateMock).toHaveBeenCalledWith('/login', { replace: true });
  });

  it('rejects mismatched passwords before calling updatePassword', async () => {
    render(
      <MemoryRouter initialEntries={['/auth/reset-password']}>
        <ResetPasswordPage />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByLabelText('New password'), { target: { value: 'NewPassword123!' } });
    fireEvent.change(screen.getByLabelText('Confirm password'), { target: { value: 'Different123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update password' }));

    await waitFor(() => {
      expect(screen.getByText('Passwords do not match.')).toBeTruthy();
    });

    expect(screen.getByLabelText('Confirm password')).toHaveFocus();
    expect(mocks.updatePasswordMock).not.toHaveBeenCalled();
  });

  it('redirects to login when the recovery flag is missing', async () => {
    window.sessionStorage.clear();

    render(
      <MemoryRouter initialEntries={['/auth/reset-password']}>
        <ResetPasswordPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(mocks.navigateMock).toHaveBeenCalledWith('/login', { replace: true });
    });

    expect(mocks.updatePasswordMock).not.toHaveBeenCalled();
  });
});
