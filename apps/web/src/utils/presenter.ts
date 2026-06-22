// ...new file...
import type { UserProfile } from '@/contexts/AuthCore';

export interface RoomSettings {
  presenterEnabled?: boolean; // session/room level toggle
}

/**
 * hasPresenterFacility
 * - Returns true when the given user or environment allows the content presenter facility.
 * - Checks in this order: explicit room setting -> user role/userType -> dev feature-flag in localStorage.
 *
 * Notes: the project stores the current user in `AuthContext`. This helper accepts the user (or undefined)
 * and optional room settings. You can extend checks (remote feature flags, server-side permissions) as needed.
 */
export function hasPresenterFacility(user?: UserProfile | null, room?: RoomSettings): boolean {
  // Room/session override takes priority
  if (room?.presenterEnabled === true) return true;

  // No user -> no presenter
  if (!user) return false;

  // Teacher/admin users get presenter by default
  // Roles in this project include `teacherAdmin`, `parentAdmin`, `admin`, etc.
  if (user.role === 'admin' || user.role?.toLowerCase().includes('teacher') || user.userType?.toLowerCase().includes('teacher')) {
    return true;
  }

  // Dev/test feature flag (localStorage) - useful to enable presenter for a child during testing
  try {
    const raw = localStorage.getItem('featureFlags');
    if (raw) {
      const ff = JSON.parse(raw);
      if (ff && ff.presenter === true) return true;
    }
  } catch (e) {
    // ignore parse errors
  }

  // Default: children don't get presenter unless explicitly enabled
  return false;
}
