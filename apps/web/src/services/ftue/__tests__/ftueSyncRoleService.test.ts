import { afterEach, describe, expect, it } from 'vitest';
import { FtueRole } from '../../../components/ftue/ftue.constants';
import { clearFtueAuthResumeIntent, rememberFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import {
  resolveFtueSyncRole,
  resolveInitialFtueSyncRole,
} from '../ftueSyncRoleService';

describe('ftueSyncRoleService', () => {
  afterEach(() => {
    clearFtueAuthResumeIntent();
  });

  it('maps FTUE personas to the correct sync buckets', () => {
    expect(resolveFtueSyncRole(FtueRole.Parent)).toBe('parent');
    expect(resolveFtueSyncRole(FtueRole.Kid)).toBe('kid');
    expect(resolveFtueSyncRole(FtueRole.Teacher)).toBe('teacher');
  });

  it('defaults the initial sync role to parent without a resume intent', () => {
    const storage = {
      getItem: () => JSON.stringify({ role: FtueRole.Teacher }),
    };

    expect(resolveInitialFtueSyncRole(storage)).toBe('parent');
  });

  it('prefers the pending auth resume intent role over stale stored FTUE state', () => {
    rememberFtueAuthResumeIntent({
      role: 'teacher',
      currentStep: 'teacher-account',
      intendedNextStep: 'consent',
      accountAuthMethod: 'google',
      entryIntent: 'teacher',
    });

    const storage = {
      getItem: () => JSON.stringify({ role: FtueRole.Parent }),
    };

    expect(resolveInitialFtueSyncRole(storage)).toBe('teacher');
  });
});

