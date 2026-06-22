// @vitest-environment jsdom

import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  resetPasswordForEmailMock: vi.fn(),
  updateUserMock: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: mocks.resetPasswordForEmailMock,
      updateUser: mocks.updateUserMock,
    },
  },
}));

import { requestPasswordReset, updatePassword } from '../SupabaseAuthService';

describe('SupabaseAuthService recovery helpers', () => {
  beforeEach(() => {
    mocks.resetPasswordForEmailMock.mockReset();
    mocks.updateUserMock.mockReset();
  });

  it('requests a password reset with the current-origin recovery callback', async () => {
    mocks.resetPasswordForEmailMock.mockResolvedValue({ data: {}, error: null });

    await requestPasswordReset('parent@example.com');

    expect(mocks.resetPasswordForEmailMock).toHaveBeenCalledWith('parent@example.com', {
      redirectTo: `${window.location.origin}/auth/callback?type=recovery`,
    });
  });

  it('updates the current session password', async () => {
    mocks.updateUserMock.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });

    await updatePassword('NewPassword123!');

    expect(mocks.updateUserMock).toHaveBeenCalledWith({ password: 'NewPassword123!' });
  });
});
