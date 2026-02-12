import { getCurrentProfileId } from '@/services/game/UnifiedSessionService';
import type { IdentityContext, ProfileId } from './identityTypes';

/**
 * Single source of truth for identifying:
 * - current profileId (child)
 * - optional user identity (for analytics / sync)
 *
 * Design goals:
 * - No mixing: userId != profileId
 * - Works for guest/local flows
 * - Stable debug label for analytics
 */
export const IdentityResolver = {
  resolve(input?: { userId?: string; emailOrPhone?: string; displayName?: string; passedProfileId?: string }): IdentityContext {
    const profileId: ProfileId = String(getCurrentProfileId(input?.passedProfileId || input?.userId));

    return {
      userId: input?.userId,
      emailOrPhone: input?.emailOrPhone,
      displayName: input?.displayName,
      profileId,
    };
  },

  /**
   * Prefer human-readable labels for devtools logs.
   */
  getAnalyticsLabel(ctx: IdentityContext): string {
    return ctx.displayName || ctx.emailOrPhone || ctx.profileId;
  },
};
