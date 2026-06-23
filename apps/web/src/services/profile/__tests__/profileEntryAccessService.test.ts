import { describe, expect, it } from 'vitest';
import { FtueRoute } from '../../../components/ftue/ftue.constants';
import {
  ProfileEntryAction,
  resolveProfileEntry,
} from '../profileEntryAccessService';

const parentAccess = {
  pinSet: true,
  isParent: true,
  isTeacher: false,
  hasParentAccess: true,
} as const;

function resolve(action: ProfileEntryAction, overrides?: Partial<typeof parentAccess>) {
  return resolveProfileEntry({
    action,
    isAuthenticated: true,
    access: { ...parentAccess, ...overrides },
  });
}

describe('profileEntryAccessService', () => {
  it('routes authenticated parent users without a PIN to the parent dashboard for setup', () => {
    const resolution = resolve(ProfileEntryAction.OpenParentPortal, { pinSet: false });

    expect(resolution).toEqual({
      kind: 'navigate',
      route: FtueRoute.ParentDashboard,
      replace: true,
      toast: {
        title: 'Finish Parent PIN setup',
        description: 'Open the parent area to finish setting your Parent PIN.',
      },
    });
  });

  it('requires the PIN before opening the parent portal once setup is complete', () => {
    const resolution = resolve(ProfileEntryAction.OpenParentPortal);

    expect(resolution).toEqual({ kind: 'require-pin', pinAction: 'parent-portal' });
  });

  it('navigates profile creation requests to the parent dashboard when the PIN is missing', () => {
    const resolution = resolve(ProfileEntryAction.CreateProfile, { pinSet: false });

    expect(resolution).toEqual({
      kind: 'navigate',
      route: FtueRoute.ParentDashboard,
      replace: true,
      toast: {
        title: 'Add child from the parent dashboard',
        description: 'Open the parent area to add or manage child profiles.',
      },
    });
  });

  it('does not open the in-game creator for PIN-verified parent accounts', () => {
    const resolution = resolve(ProfileEntryAction.CreateProfile, { pinSet: true });

    expect(resolution).toEqual({
      kind: 'navigate',
      route: FtueRoute.ParentDashboard,
      replace: true,
      toast: {
        title: 'Add child from the parent dashboard',
        description: 'Open the parent area to add or manage child profiles.',
      },
    });
  });

  it('denies teacher portal access to non-teacher accounts', () => {
    const resolution = resolve(ProfileEntryAction.OpenTeacherPortal, { isTeacher: false });

    expect(resolution).toEqual({
      kind: 'deny',
      toast: {
        title: 'Teacher access required',
        description: 'Please subscribe as Teacher Admin to use the teacher portal.',
        variant: 'destructive',
      },
    });
  });

  it('opens the teacher dashboard for teacher accounts', () => {
    const resolution = resolve(ProfileEntryAction.OpenTeacherPortal, { isTeacher: true });

    expect(resolution).toEqual({ kind: 'navigate', route: FtueRoute.TeacherDashboard });
  });
});

