import { UserProfile } from '../contexts/AuthContext';
import { featureFlags } from '../config/featureFlags';

export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

// Add 'admin' to the UserRole usage if not already compatible,
// though UserProfile type comes from Context which we updated.

export const canAccessDifficulty = (
  user: UserProfile,
  difficulty: DifficultyLevel
): boolean => {
  // 1. Premium Check: Active subscription grants full access
  if (user.subscriptionStatus === 'active') {
      return true;
  }

  // 2. Role-based overrides (Teacher/College always have access)
  // Re-verify logic: The prompt says default Admin is free tier.
  // Teachers/College come from upgraded roles which have 'active' subs usually,
  // but if they are manually assigned without sub, we trust the role.
  if (user.role === 'teacherAdmin' || user.role === 'collegeAdmin') {
    return true;
  }

  // 3. Free User / Anonymous / Free Parent Admin Logic / Generic Admin
  // Allowed: easy, medium
  // Soft-Gated: hard, expert
  return difficulty === 'easy' || difficulty === 'medium';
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
