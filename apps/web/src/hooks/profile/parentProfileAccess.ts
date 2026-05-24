/**
 * Pure helpers for deciding whether a local-first parent session can manage child profiles.
 */

import { getMaxChildrenForSubscription } from '@/services/billing/childLimitService';

export interface ParentProfileAccessInput {
  isParentRole: boolean;
  isTeacherRole: boolean;
  isAuthenticated: boolean;
  hasExistingProfiles: boolean;
  hasParentPin: boolean;
  hasFtueParentWithPin: boolean;
  hasDemoParentOrTeacherAccess: boolean;
  hasDurableLocalParentAccess: boolean;
  // [NEW] Subscription-based limits
  subscriptionStatus?: string;
  childCount?: number;
  maxAllowedChildren?: number;
}

/**
 * Decide whether the current session may create or manage child profiles.
 * Now includes subscription-based child count limits.
 */
export function canManageChildProfiles(input: ParentProfileAccessInput): boolean {
  if (input.isParentRole || input.isTeacherRole) {
    // [NEW] Even if parent role, check subscription limit
    if (input.childCount !== undefined && input.maxAllowedChildren !== undefined) {
      if (input.childCount >= input.maxAllowedChildren) {
        return false; // Subscription limit exceeded
      }
    }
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

