/**
 * Pure helpers for deciding whether a local-first parent session can manage child profiles.
 */

export interface ParentProfileAccessInput {
  isParentRole: boolean;
  isTeacherRole: boolean;
  isAuthenticated: boolean;
  hasExistingProfiles: boolean;
  hasParentPin: boolean;
  hasFtueParentWithPin: boolean;
  hasDemoParentOrTeacherAccess: boolean;
  hasDurableLocalParentAccess: boolean;
}

/**
 * Decide whether the current session may create or manage child profiles.
 */
export function canManageChildProfiles(input: ParentProfileAccessInput): boolean {
  if (input.isParentRole || input.isTeacherRole) {
    return true;
  }

  if (input.hasDemoParentOrTeacherAccess || input.hasFtueParentWithPin || input.hasDurableLocalParentAccess) {
    return true;
  }

  if (!input.isAuthenticated) {
    return false;
  }

  return input.hasExistingProfiles || input.hasParentPin;
}

