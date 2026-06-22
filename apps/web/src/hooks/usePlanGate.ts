/**
 * usePlanGate — checks the current user's plan and returns gate results.
 *
 * NEVER use `role` for plan gating — always check `subscriptionStatus` + `subscriptionPlan`.
 */

import { useMemo } from 'react';
import { useAuth } from '@/contexts/useAuth';
import { AuthSubscriptionPlan, AuthSubscriptionStatus } from '@/contexts/AuthCore';
import { PLAN_LIMITS, type PlanLimits } from '@/services/billing/planLimits';

export interface PlanGateResult {
  /** Resolved limits for the active plan. */
  limits: PlanLimits;
  /** Plan is paid and currently active. */
  isPremium: boolean;
  /** Whether the free child limit would be exceeded by adding one more child. */
  isChildLimitReached: (currentChildCount: number) => boolean;
  /** Whether the daily session minutes limit has been reached. */
  isDailyLimitReached: (todayMinutes: number) => boolean;
  /** Whether history older than plan limit is inaccessible. */
  isHistoryCapped: (daysAgo: number) => boolean;
  /** Feature flags. */
  canAccessAiInsights: boolean;
  canAccessWeeklyReports: boolean;
  canExportData: boolean;
  /** Current plan key. */
  plan: `${AuthSubscriptionPlan}`;
}

/**
 * Returns plan gate decisions for the authenticated user.
 * Falls back to `Free` limits when plan is not set or subscription is inactive.
 */
export function usePlanGate(): PlanGateResult {
  const { user } = useAuth();

  return useMemo<PlanGateResult>(() => {
    const isActive =
      user.subscriptionStatus === AuthSubscriptionStatus.Active ||
      user.subscriptionStatus === AuthSubscriptionStatus.Trial;

    const plan: `${AuthSubscriptionPlan}` =
      isActive && user.subscriptionPlan
        ? (user.subscriptionPlan as `${AuthSubscriptionPlan}`)
        : AuthSubscriptionPlan.Free;

    const limits = PLAN_LIMITS[plan] ?? PLAN_LIMITS[AuthSubscriptionPlan.Free];

    return {
      limits,
      isPremium: isActive,
      plan,
      isChildLimitReached: (count) => count >= limits.maxChildren,
      isDailyLimitReached: (minutes) => limits.dailyMinutes !== Infinity && minutes >= limits.dailyMinutes,
      isHistoryCapped: (daysAgo) => daysAgo > limits.historyDays,
      canAccessAiInsights: limits.aiInsights,
      canAccessWeeklyReports: limits.weeklyReports,
      canExportData: limits.exportData,
    };
  }, [user.subscriptionStatus, user.subscriptionPlan]);
}

