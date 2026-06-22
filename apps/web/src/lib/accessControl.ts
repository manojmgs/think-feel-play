import type { UserProfile } from '../contexts/AuthCore';
import { featureFlags } from '../config/featureFlags';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

/**
 * Access control for difficulty levels.
 *
 * ARCHITECT ALIGNMENT (April 2026):
 * - Difficulty is NO LONGER gated by premium/subscription status.
 * - Difficulty is gated by AGE BAND via `isLevelAllowed()` in each module's engine.
 * - This function now always returns true — the age-band gate is the
 *   single source of truth for whether a child can access content.
 *
 * Retained for backward compat; callers should migrate to `isLevelAllowed()`.
 */
export const canAccessDifficulty = (
  _user: UserProfile,
  _difficulty: DifficultyLevel
): boolean => {
  // Age-band gating is handled by isLevelAllowed() per MODULE_BIBLE §4.
  // No premium gate on difficulty — all tiers see age-appropriate content.
  return true;
};

/**
 * Checks if a user has admin privileges to create content.
 * Returns true if allowed, false otherwise.
 *
 * Rules:
 * - Teacher/College admins: Always allowed (assuming institutional access handling)
 * - Premium Parent Admin: Allowed
 * - Free Parent Admin: Allowed but limited (handled by limits checkers usually, but here we grant access to the UI)
 */
export const canCreateContent = (user: UserProfile): boolean => {
  if (user.role === 'teacherAdmin' || user.role === 'teacher' || user.role === 'collegeAdmin') {
     return true;
  }

  // Generic admin can create content but with limits/warnings (Soft Gated)
  if (user.role === 'admin' || user.role === 'parentAdmin' || user.role === 'parent') {
     return true;
  }

  if (user.role === 'premiumPlayer') {
     // Players generally don't create content unless they are also admins?
     // Existing logic allowed it, but let's stick to admin roles.
     return true;
  }

  return false;
};

export const canHostCompetition = (user: UserProfile): boolean => {
    return user.role === 'teacherAdmin' || user.role === 'collegeAdmin';
};

/**
 * Helper to determine if an action requires an upsell
 */
export const shouldShowUpsell = (user: UserProfile, context: 'gameplay' | 'admin'): boolean => {
  if (!featureFlags.premiumUpsell) return false;

  const isPremium = user.role === 'premiumPlayer' || user.role === 'teacherAdmin' || user.role === 'collegeAdmin';
  // Check subscription status if relevant (optional enhancement)
  if (user.subscriptionStatus === 'active') return false;

  if (isPremium) return false;

  if (context === 'gameplay') {
    return user.role === 'anonymous' || user.role === 'freePlayer' || user.role === 'parentAdmin' || user.role === 'admin';
  }

  if (context === 'admin') {
    // Teacher/College naturally exempt from upsells (institutional accounts)
    // Parent admins see upsell if not premium
    // Generic 'admin' definitely sees upsell
    if (user.role === 'admin') return true;

    // Fixed TS2367: Type narrowing issue.
    // Typescript thinks subscriptionStatus is already narrowed or exclusive.
    // Casting to string avoids the overlap check error if the types are actually disjoint in definition but potentially overlapping in runtime data.
    const status = user.subscriptionStatus as string;
    if (user.role === 'parentAdmin' && status !== 'active') {
        return true;
    }
    // Updated check logic to be cleaner
    const noUpsellRoles = ['premiumPlayer', 'teacherAdmin', 'collegeAdmin', 'parentAdmin'];
    // For parentAdmin, we already checked the status above. If they reach here and ARE parentAdmin, it means subscriptionStatus IS active, so no upsell.
    // So we just need to check if they are NOT in the allowed list.

    // However, the original line was:
    // return user.role !== 'premiumPlayer' && user.role !== 'teacherAdmin' && user.role !== 'collegeAdmin' && user.role !== 'parentAdmin';
    // This returns TRUE if they are NOT in that list.
    // If they ARE parentAdmin (and active), this returns false (no upsell). Correct.

    return !noUpsellRoles.includes(user.role);
  }

  return false;
};
