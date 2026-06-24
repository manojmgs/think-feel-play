/**
 * entitlements — single source of truth for server-side plan gating.
 *
 * Both register-session.ts (single-device rule) and session-heartbeat.ts
 * (daily minute limit) previously inlined `subscription_status === 'active'`
 * and their own copy of the 30-minute number. Centralise here so the premium
 * rule and the free-tier limit are defined exactly once on the server.
 *
 * Client mirror lives in apps/web/src/services/billing/planLimits.ts
 * (PLAN_LIMITS[Free].dailyMinutes). Keep these two in sync.
 */

/** Subscription status that grants premium entitlements. */
export const PREMIUM_SUBSCRIPTION_STATUS = 'active';

/** Free-tier daily play limit in minutes (cross-device, enforced server-side). */
export const FREE_TIER_LIMIT_MINUTES = 30;

/** True when the profile's subscription grants premium (multi-device, no limit). */
export function isPremium(
  profile: { subscription_status?: string | null } | null | undefined,
): boolean {
  return profile?.subscription_status === PREMIUM_SUBSCRIPTION_STATUS;
}
