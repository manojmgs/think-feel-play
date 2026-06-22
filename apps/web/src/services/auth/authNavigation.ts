import { FtueRoute } from '@/components/ftue/ftue.constants';
import { AuthRole, type UserProfile } from '@/contexts/AuthCore';
import { safeReadJson, safeStorage, safeWriteJson } from '@/lib/safeStorage';

export type FtueAuthResumeRole = 'kid' | 'parent' | 'teacher';
export type FtueAuthMethod = 'google' | 'magic-link' | 'email-password';

export interface FtueAuthResumeIntent {
  role: FtueAuthResumeRole;
  currentStep: 'parent-verification' | 'teacher-account';
  intendedNextStep: 'consent';
  accountAuthMethod: FtueAuthMethod;
  entryIntent: FtueAuthResumeRole;
  createdAtIso: string;
}

/** Returning-user marker that survives reloads until logout clears it. */
export const EXISTING_AUTH_SESSION_KEY = 'pequemente_existing_auth_session';
const FTUE_AUTH_RESUME_INTENT_KEY = 'pequemente_ftue_auth_resume_intent_v1';

const LOGIN_ROUTE = '/login';
const AUTH_CALLBACK_ROUTE = '/auth/callback';
const SCHOOL_ROUTE = '/school';
const ORG_ADMIN_ROUTE = '/org-admin';
const SYSTEM_ADMIN_ROUTE = '/system-admin';

const GENERIC_AUTH_ENTRY_ROUTES = new Set<string>([
  FtueRoute.KidHome,
  FtueRoute.Ftue,
  LOGIN_ROUTE,
  AUTH_CALLBACK_ROUTE,
]);

/**
 * Detect whether the current Supabase user was created during the active auth flow.
 */
export function isNewlyAuthenticatedUser(
  user: { created_at?: string | null; last_sign_in_at?: string | null } | null | undefined,
): boolean {
  return Boolean(user?.created_at && user?.last_sign_in_at && user.created_at === user.last_sign_in_at);
}

/**
 * Persist a marker that the current auth session belongs to a returning user.
 */
export function markExistingAuthenticatedSession(): void {
  setStorageFlag(EXISTING_AUTH_SESSION_KEY, 'true');
}

/**
 * Clear the returning-user marker.
 */
export function clearExistingAuthenticatedSession(): void {
  clearStorageFlag(EXISTING_AUTH_SESSION_KEY);
}

/**
 * Whether the current browser state belongs to a returning authenticated user.
 */
export function hasExistingAuthenticatedSession(): boolean {
  return readStorageFlag(EXISTING_AUTH_SESSION_KEY) === 'true';
}

/** Persist the FTUE resume intent before redirecting to an external auth flow. */
export function rememberFtueAuthResumeIntent(intent: Omit<FtueAuthResumeIntent, 'createdAtIso'> & { createdAtIso?: string }): void {
  safeWriteJson(FTUE_AUTH_RESUME_INTENT_KEY, {
    ...intent,
    createdAtIso: intent.createdAtIso ?? new Date().toISOString(),
  });
}

/** Read the pending FTUE resume intent without clearing it. */
export function readFtueAuthResumeIntent(): FtueAuthResumeIntent | null {
  return safeReadJson<FtueAuthResumeIntent | null>(FTUE_AUTH_RESUME_INTENT_KEY, null);
}

/** Clear any pending FTUE resume intent. */
export function clearFtueAuthResumeIntent(): void {
  safeStorage.remove(FTUE_AUTH_RESUME_INTENT_KEY);
}

/** Read and clear the pending FTUE resume intent in one step. */
export function consumeFtueAuthResumeIntent(): FtueAuthResumeIntent | null {
  const intent = readFtueAuthResumeIntent();
  clearFtueAuthResumeIntent();
  return intent;
}

/** Priority-ordered role-to-route mapping (first match wins). */
const ROLE_ROUTE_MAP: Array<{ roles: string[]; route: string }> = [
  { roles: [AuthRole.SystemAdmin, AuthRole.Admin], route: SYSTEM_ADMIN_ROUTE },
  { roles: [AuthRole.OrgAdmin],                    route: ORG_ADMIN_ROUTE },
  { roles: [AuthRole.SchoolAdmin],                 route: SCHOOL_ROUTE },
  { roles: [AuthRole.Teacher, AuthRole.TeacherAdmin, AuthRole.CollegeAdmin], route: FtueRoute.TeacherDashboard },
  { roles: [AuthRole.Parent, AuthRole.ParentAdmin], route: FtueRoute.ParentDashboard },
];

/**
 * Resolve the best landing route for an authenticated user.
 */
export function resolveAuthenticatedLandingRoute(profile?: Partial<UserProfile> | null): string {
  const activeRole = profile?.activeRole ?? profile?.role;
  const rolesSet = new Set<string>([
    ...(profile?.roles ?? []),
    ...(activeRole ? [activeRole] : []),
  ]);

  for (const { roles, route } of ROLE_ROUTE_MAP) {
    if (roles.some((r) => rolesSet.has(r))) return route;
  }

  return FtueRoute.KidHome;
}

/**
 * Decide where the app should send the user after a successful login/callback.
 */
export function resolvePostAuthDestination(input: {
  currentPath?: string | null;
  rememberedPath?: string | null;
  isNewUser: boolean;
  profile?: Partial<UserProfile> | null;
}): string {
  if (input.isNewUser) {
    return FtueRoute.Ftue;
  }

  const preferredPath = sanitizePreferredPath(input.rememberedPath ?? input.currentPath ?? null);
  if (preferredPath) {
    return preferredPath;
  }

  return resolveAuthenticatedLandingRoute(input.profile);
}

function sanitizePreferredPath(path: string | null): string | null {
  if (!isSafeAppPath(path)) {
    return null;
  }

  // Strip query strings before checking against the blocked-routes set.
  // e.g. /login?email=foo&from=ftue → /login → blocked ✓
  const pathWithoutQuery = path.split('?')[0].split('#')[0];
  if (GENERIC_AUTH_ENTRY_ROUTES.has(path) || GENERIC_AUTH_ENTRY_ROUTES.has(pathWithoutQuery)) {
    return null;
  }

  return path;
}

function isSafeAppPath(path: string | null | undefined): path is string {
  return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');
}

function setStorageFlag(key: string, value: string): void {
  safeStorage.set(key, value);
}

function clearStorageFlag(key: string): void {
  safeStorage.remove(key);
}

function readStorageFlag(key: string): string | null {
  return safeStorage.get(key);
}

