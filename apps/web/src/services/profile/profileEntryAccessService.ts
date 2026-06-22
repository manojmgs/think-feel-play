import { FtueRoute } from '@/components/ftue/ftue.constants';
import type { PinAction } from '@/hooks/usePinGatedAction';
import type { ParentAccessState } from '@/hooks/useParentAccess';

/** Profile-screen actions that may require access checks. */
export enum ProfileEntryAction {
  OpenParentPortal = 'open-parent-portal',
  OpenTeacherPortal = 'open-teacher-portal',
  CreateProfile = 'create-profile',
}

/** Toast payload returned by access resolution. */
export interface ProfileEntryToast {
  readonly title: string;
  readonly description: string;
  readonly variant?: 'destructive';
}

/** Access input assembled by the UI layer. */
export interface ResolveProfileEntryInput {
  readonly action: ProfileEntryAction;
  readonly isAuthenticated: boolean;
  readonly access: ParentAccessState;
}

/** Resolved UI instruction — keeps components thin and branch-free. */
export type ProfileEntryResolution =
  | {
      readonly kind: 'navigate';
      readonly route: FtueRoute.ParentDashboard | FtueRoute.TeacherDashboard;
      readonly replace?: boolean;
      readonly toast?: ProfileEntryToast;
    }
  | {
      readonly kind: 'require-pin';
      readonly pinAction: PinAction;
    }
  | {
      readonly kind: 'deny';
      readonly toast: ProfileEntryToast;
    };

const TOASTS = {
  parentAccessRequired: {
    title: 'Parent access required',
    description: 'Please upgrade to Parent Admin to use the parent portal.',
    variant: 'destructive' as const,
  },
  teacherAccessRequired: {
    title: 'Teacher access required',
    description: 'Please subscribe as Teacher Admin to use the teacher portal.',
    variant: 'destructive' as const,
  },
  parentPinSetup: {
    title: 'Finish Parent PIN setup',
    description: 'Open the parent area to finish setting your Parent PIN.',
  },
  createProfileNeedsPin: {
    title: 'Parent PIN needed',
    description: 'Open the parent area to set your Parent PIN before creating a profile.',
  },
} as const;

/**
 * Resolve what the profile screen should do for parent, teacher, and profile-creation entry points.
 */
export function resolveProfileEntry(input: ResolveProfileEntryInput): ProfileEntryResolution {
  if (input.action === ProfileEntryAction.OpenTeacherPortal) {
    return resolveTeacherPortalEntry(input);
  }

  if (input.action === ProfileEntryAction.CreateProfile) {
    return resolveCreateProfileEntry(input.access.pinSet);
  }

  return resolveParentPortalEntry(input);
}

function resolveTeacherPortalEntry(
  input: ResolveProfileEntryInput,
): ProfileEntryResolution {
  if (input.isAuthenticated && !input.access.isTeacher) {
    return { kind: 'deny', toast: TOASTS.teacherAccessRequired };
  }

  return { kind: 'navigate', route: FtueRoute.TeacherDashboard };
}

function resolveCreateProfileEntry(pinSet: boolean): ProfileEntryResolution {
  if (!pinSet) {
    return {
      kind: 'navigate',
      route: FtueRoute.ParentDashboard,
      toast: TOASTS.createProfileNeedsPin,
    };
  }

  return { kind: 'require-pin', pinAction: 'create-profile' };
}

function resolveParentPortalEntry(
  input: ResolveProfileEntryInput,
): ProfileEntryResolution {
  if (input.isAuthenticated && !input.access.hasParentAccess) {
    return { kind: 'deny', toast: TOASTS.parentAccessRequired };
  }

  if (!input.access.pinSet) {
    return {
      kind: 'navigate',
      route: FtueRoute.ParentDashboard,
      replace: true,
      toast: TOASTS.parentPinSetup,
    };
  }

  return { kind: 'require-pin', pinAction: 'parent-portal' };
}

