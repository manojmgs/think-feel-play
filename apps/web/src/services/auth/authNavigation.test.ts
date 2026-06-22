import { describe, expect, it } from 'vitest';
import { FtueRoute } from '../../components/ftue/ftue.constants';
import {
  isNewlyAuthenticatedUser,
  resolveAuthenticatedLandingRoute,
  resolvePostAuthDestination,
  clearFtueAuthResumeIntent,
  consumeFtueAuthResumeIntent,
  readFtueAuthResumeIntent,
  rememberFtueAuthResumeIntent,
} from './authNavigation';

describe('authNavigation', () => {
  it('treats a just-created Supabase user as new', () => {
    expect(isNewlyAuthenticatedUser({
      created_at: '2026-05-18T10:00:00.000Z',
      last_sign_in_at: '2026-05-18T10:00:00.000Z',
    })).toBe(true);
  });

  it('routes new users into FTUE even if they started from a generic route', () => {
    expect(resolvePostAuthDestination({
      currentPath: '/',
      rememberedPath: '/billing',
      isNewUser: true,
      profile: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    })).toBe(FtueRoute.Ftue);
  });

  it('routes returning parents from generic entry points to the parent dashboard', () => {
    expect(resolvePostAuthDestination({
      currentPath: '/login',
      isNewUser: false,
      profile: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    })).toBe(FtueRoute.ParentDashboard);
  });

  it('routes returning teachers from FTUE to the teacher dashboard', () => {
    expect(resolvePostAuthDestination({
      currentPath: FtueRoute.Ftue,
      isNewUser: false,
      profile: { role: 'teacher', activeRole: 'teacher', roles: ['teacher'] },
    })).toBe(FtueRoute.TeacherDashboard);
  });

  it('preserves deep links for returning users', () => {
    expect(resolvePostAuthDestination({
      rememberedPath: '/billing',
      isNewUser: false,
      profile: { role: 'parent', activeRole: 'parent', roles: ['parent'] },
    })).toBe('/billing');
  });

  it('routes school admins to the school workspace', () => {
    expect(resolveAuthenticatedLandingRoute({
      role: 'schoolAdmin',
      activeRole: 'schoolAdmin',
      roles: ['schoolAdmin'],
    })).toBe('/school');
  });
});

describe('FTUE auth resume intent', () => {
  it('stores, reads, and consumes a pending FTUE resume intent', () => {
    clearFtueAuthResumeIntent();

    const intent = {
      role: 'teacher' as const,
      currentStep: 'teacher-account' as const,
      intendedNextStep: 'consent' as const,
      accountAuthMethod: 'google' as const,
      entryIntent: 'teacher' as const,
    };

    rememberFtueAuthResumeIntent(intent);
    expect(readFtueAuthResumeIntent()).toEqual(expect.objectContaining(intent));
    expect(consumeFtueAuthResumeIntent()).toEqual(expect.objectContaining(intent));
    expect(readFtueAuthResumeIntent()).toBeNull();
  });
});

