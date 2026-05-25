import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  signUpMock: vi.fn(),
  selectMock: vi.fn(),
  eqMock: vi.fn(),
  maybeSingleMock: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: mocks.signUpMock,
      getSession: vi.fn(),
    },
    from: vi.fn(() => ({
      select: mocks.selectMock,
    })),
  },
}));

vi.mock('@/services/auth/authNavigation', () => ({
  markExistingAuthenticatedSession: vi.fn(),
  resolvePostAuthDestination: vi.fn(),
}));

import { signUpWithEmail } from '../../contexts/auth/SupabaseAuthService';
import { routeAuthenticatedSession } from '../../pages/authCallback.helpers';


describe('Email signup routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.signUpMock.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    mocks.selectMock.mockReturnValue({
      eq: mocks.eqMock,
    });
    mocks.eqMock.mockReturnValue({
      maybeSingle: mocks.maybeSingleMock,
    });
    mocks.maybeSingleMock.mockResolvedValue({ data: null, error: null });
  });

  it('uses /auth/callback as the email signup redirect target', async () => {
    await signUpWithEmail('parent@example.com', 'password-123', 'Parent User');

    expect(mocks.signUpMock).toHaveBeenCalledWith({
      email: 'parent@example.com',
      password: 'password-123',
      options: {
        data: { display_name: 'Parent User' },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  });

  it('routes a newly signed-up user to /ftue when no profile exists yet', async () => {
    const route = await routeAuthenticatedSession({ id: 'user-1' } as never, null);

    expect(route).toBe('/ftue');
    expect(mocks.selectMock).toHaveBeenCalled();
    expect(mocks.eqMock).toHaveBeenCalledWith('auth_user_id', 'user-1');
    expect(mocks.maybeSingleMock).toHaveBeenCalled();
  });
});

