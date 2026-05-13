/**
 * Central FTUE roles, routes, and storage/query constants.
 * Values remain unchanged to preserve persisted state and route contracts.
 */

export enum FtueRole {
  Kid = 'kid',
  Parent = 'parent',
  Teacher = 'teacher',
}

export type FtueRoleValue = `${FtueRole}`;

export enum FtueRoute {
  KidHome = '/',
  ParentDashboard = '/parent',
  TeacherDashboard = '/teacher',
  Ftue = '/ftue',
}

export enum FtueReentryMode {
  Demo = 'demo',
}

export const FTUE_STORAGE_KEYS = {
  completed: 'pequemente_ftue_completed',
  state: 'pequemente_ftue_state',
  parentRedirect: 'pequemente_parent_ftue_redirect',
  demoMetadata: 'pequemente_demo_metadata',
  /**
   * @deprecated Dead key — was written but never read. Removed in Sprint 0.
   * Kept here ONLY to support clearing any stale values left in users' browsers.
   * Do NOT write this key anywhere.
   */
  demoContinueToModes: 'pequemente_demo_continue_to_modes',
  demoVerified: 'pequemente_demo_verified',
  demoPolicyAccepted: 'pequemente_demo_policy_accepted',
  demoSessionActive: 'pequemente_demo_session_active',
  demoLocalOnly: 'pequemente_demo_local_only',
  demoInviteDismissed: 'pequemente_demo_progress_invite_dismissed',
  currentProfileId: 'pequemente_current_profile_id',
  parentPortalEnabled: 'pequemente_parent_portal_enabled',
  parentConsent: 'pequemente_parent_consent',
  ftueProfileCreated: 'pequemente_ftue_profile_created_v3',
  ftueRequired: 'pequemente_ftue_required',
  profiles: 'pequemente_profiles',
  sessions: 'pequemente_sessions',
} as const;

/**
 * Resolve the landing route for a completed FTUE/demo role.
 */
export function resolveFtueRoute(
  role?: FtueRoleValue | null,
): FtueRoute.KidHome | FtueRoute.ParentDashboard | FtueRoute.TeacherDashboard {
  if (role === FtueRole.Parent) {
    return FtueRoute.ParentDashboard;
  }
  if (role === FtueRole.Teacher) {
    return FtueRoute.TeacherDashboard;
  }
  return FtueRoute.KidHome;
}

/**
 * Narrow unknown values to FTUE roles.
 */
export function isFtueRole(value: unknown): value is FtueRoleValue {
  return value === FtueRole.Kid || value === FtueRole.Parent || value === FtueRole.Teacher;
}

