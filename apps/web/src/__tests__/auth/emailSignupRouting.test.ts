import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  signUpMock: vi.fn(),
  getStatusMock: vi.fn(),
  selectMock: vi.fn(),
  eqMock: vi.fn(),
  maybeSingleMock: vi.fn(),
  getSessionMock: vi.fn(),
  readFtueResumeIntentMock: vi.fn(),
  loadFtueStateMock: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: mocks.signUpMock,
      getSession: mocks.getSessionMock,
    },
    from: vi.fn(() => ({
      select: mocks.selectMock,
    })),
  },
}));

vi.mock('@/services/auth/authNavigation', () => ({
  markExistingAuthenticatedSession: vi.fn(),
  resolvePostAuthDestination: vi.fn(),
  readFtueAuthResumeIntent: mocks.readFtueResumeIntentMock,
  clearFtueAuthResumeIntent: vi.fn(),
}));

vi.mock('@/services/ftue/FTUECloudSync', () => ({
  FTUECloudSync: {
    loadFTUEState: mocks.loadFtueStateMock,
  },
}));

vi.mock('@/services/api/ApiClient', () => ({
  default: {
    ftue: {
      getStatus: mocks.getStatusMock,
    },
  },
}));

import { signUpWithEmail } from '../../contexts/auth/SupabaseAuthService';
import { routeAuthenticatedSession } from '../../pages/authCallback.helpers';


describe('Email signup routing', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true }));
    mocks.signUpMock.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    mocks.getSessionMock.mockResolvedValue({ data: { session: { access_token: 'access-token' } } });
    mocks.getStatusMock.mockResolvedValue({ data: { completed: false, userExists: false }, error: null, status: 200 });
    mocks.selectMock.mockReturnValue({
      eq: mocks.eqMock,
    });
    mocks.eqMock.mockReturnValue({
      maybeSingle: mocks.maybeSingleMock,
    });
    mocks.maybeSingleMock.mockResolvedValue({ data: null, error: null });
    mocks.readFtueResumeIntentMock.mockReturnValue(null);
    mocks.loadFtueStateMock.mockResolvedValue(null);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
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
    expect(mocks.getStatusMock).toHaveBeenCalled();
    expect(mocks.selectMock).not.toHaveBeenCalled();
    expect(mocks.eqMock).not.toHaveBeenCalled();
    expect(mocks.maybeSingleMock).not.toHaveBeenCalled();
  });

  it('routes a teacher OAuth callback back to /ftue when the teacher draft is incomplete', async () => {
    mocks.maybeSingleMock.mockResolvedValue({ data: { id: 'profile-1', roles: ['teacher'], subscription_status: 'free' }, error: null });
    mocks.readFtueResumeIntentMock.mockReturnValue({
      role: 'teacher',
      currentStep: 'teacher-account',
      intendedNextStep: 'consent',
      accountAuthMethod: 'google',
      entryIntent: 'teacher',
    });
    mocks.loadFtueStateMock.mockResolvedValue({ currentStep: 'teacher-account', role: 'teacher' });

    const route = await routeAuthenticatedSession({ id: 'user-1' } as never, null);

    expect(route).toBe('/ftue');
  });

  it('routes a parent OAuth callback back to /ftue when the parent draft is incomplete', async () => {
    mocks.maybeSingleMock.mockResolvedValue({ data: { id: 'profile-1', roles: ['parent'], subscription_status: 'free' }, error: null });
    mocks.readFtueResumeIntentMock.mockReturnValue({
      role: 'parent',
      currentStep: 'parent-verification',
      intendedNextStep: 'consent',
      accountAuthMethod: 'magic-link',
      entryIntent: 'parent',
    });
    mocks.loadFtueStateMock.mockResolvedValue({ currentStep: 'parent-verification', role: 'parent' });

    const route = await routeAuthenticatedSession({ id: 'user-1' } as never, null);

    expect(route).toBe('/ftue');
  });

  it('routes a completed parent account to the parent landing', async () => {
    mocks.getStatusMock.mockResolvedValue({ data: { completed: true, userExists: true }, error: null, status: 200 });
    mocks.maybeSingleMock.mockResolvedValue({ data: { id: 'profile-1', roles: ['parent'], subscription_status: 'free' }, error: null });

    const route = await routeAuthenticatedSession({ id: 'user-1' } as never, null);

    expect(route).toBe('/parent');
  });
});

