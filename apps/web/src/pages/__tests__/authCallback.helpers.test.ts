import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getSessionMock: vi.fn(),
  getStatusMock: vi.fn(),
  fromMock: vi.fn(),
  markExistingAuthenticatedSessionMock: vi.fn(),
  readFtueAuthResumeIntentMock: vi.fn(),
  clearFtueAuthResumeIntentMock: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: { getSession: mocks.getSessionMock },
    from: mocks.fromMock,
  },
}));

vi.mock('@/services/api/ApiClient', () => ({
  default: {
    ftue: { getStatus: mocks.getStatusMock },
  },
}));

vi.mock('@/services/auth/authNavigation', () => ({
  markExistingAuthenticatedSession: mocks.markExistingAuthenticatedSessionMock,
  readFtueAuthResumeIntent: mocks.readFtueAuthResumeIntentMock,
  clearFtueAuthResumeIntent: mocks.clearFtueAuthResumeIntentMock,
}));

vi.mock('@/services/ftue/FTUECloudSync', () => ({
  FTUECloudSync: { loadFTUEState: vi.fn() },
}));

import { AUTH_ROUTES } from '@/constants/authRoutes';
import { routeAuthenticatedSession } from '../authCallback.helpers';

describe('routeAuthenticatedSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionMock.mockResolvedValue({ data: { session: { access_token: 'token-1' } } });
    mocks.readFtueAuthResumeIntentMock.mockReturnValue(null);
  });

  it('routes email-confirmed parents back to FTUE when cloud FTUE is incomplete', async () => {
    mocks.getStatusMock.mockResolvedValue({ data: { completed: false, userExists: false }, error: null });

    const route = await routeAuthenticatedSession({ id: 'auth-user-1' } as never, '/remembered-game-path');

    expect(route).toBe(AUTH_ROUTES.FTUE);
    expect(mocks.fromMock).not.toHaveBeenCalled();
    expect(mocks.markExistingAuthenticatedSessionMock).not.toHaveBeenCalled();
  });
});
