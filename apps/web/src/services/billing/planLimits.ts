/**
 * Plan Limits — named constants for free/premium/school tier feature gates.
 * NEVER use raw numbers — always import from here.
 *
 * Pricing (annual):
 *   Free:         €0   — 1 child, 30 min/day, 7-day history
 *   Parent:       €25  — 3 children, unlimited time, 90-day history
 *   FamilyPlus:   €40  — 5 children, unlimited time, 1-year history
 *   Teacher:      €60  — 30 students, unlimited sessions, 1-year history
 *   EducatorPlus: €70  — Teacher + Parent bundle (3 child slots)
 *   School:       €5/student/year — unlimited teachers, full data
 *   Org:          custom
 */

import { AuthSubscriptionPlan } from '@/contexts/AuthCore';

export const PLAN_LIMITS = {
  [AuthSubscriptionPlan.Free]: {
    maxChildren: 1,
    dailyMinutes: 30,
    historyDays: 7,
    aiInsights: false,
    weeklyReports: false,
    exportData: false,
    customThemes: false,
    prioritySupport: false,
    maxStudents: 0, // not a teacher plan
  },
  [AuthSubscriptionPlan.Parent]: {
    maxChildren: 3,
    dailyMinutes: Infinity,
    historyDays: 90,
    aiInsights: true,
    weeklyReports: true,
    exportData: true,
    customThemes: false,
    prioritySupport: false,
    maxStudents: 0,
  },
  [AuthSubscriptionPlan.FamilyPlus]: {
    maxChildren: 5,
    dailyMinutes: Infinity,
    historyDays: 365,
    aiInsights: true,
    weeklyReports: true,
    exportData: true,
    customThemes: true,
    prioritySupport: true,
    maxStudents: 0,
  },
  [AuthSubscriptionPlan.Teacher]: {
    maxChildren: 0, // not a parent plan
    dailyMinutes: Infinity,
    historyDays: 365,
    aiInsights: true,
    weeklyReports: true,
    exportData: true,
    customThemes: false,
    prioritySupport: false,
    maxStudents: 30,
  },
  [AuthSubscriptionPlan.EducatorPlus]: {
    maxChildren: 3,
    dailyMinutes: Infinity,
    historyDays: 365,
    aiInsights: true,
    weeklyReports: true,
    exportData: true,
    customThemes: true,
    prioritySupport: true,
    maxStudents: 30,
  },
  [AuthSubscriptionPlan.School]: {
    maxChildren: 0,
    dailyMinutes: Infinity,
    historyDays: 365,
    aiInsights: true,
    weeklyReports: true,
    exportData: true,
    customThemes: true,
    prioritySupport: true,
    maxStudents: Infinity,
  },
  [AuthSubscriptionPlan.Org]: {
    maxChildren: 0,
    dailyMinutes: Infinity,
    historyDays: 365,
    aiInsights: true,
    weeklyReports: true,
    exportData: true,
    customThemes: true,
    prioritySupport: true,
    maxStudents: Infinity,
  },
} as const satisfies Record<`${AuthSubscriptionPlan}`, {
  maxChildren: number;
  dailyMinutes: number;
  historyDays: number;
  aiInsights: boolean;
  weeklyReports: boolean;
  exportData: boolean;
  customThemes: boolean;
  prioritySupport: boolean;
  maxStudents: number;
}>;

export type PlanLimits = typeof PLAN_LIMITS[keyof typeof PLAN_LIMITS];

/** Annual pricing in EUR cents (Stripe uses cents). */
export const PLAN_PRICES_EUR_CENTS = {
  [AuthSubscriptionPlan.Parent]:       2500,
  [AuthSubscriptionPlan.FamilyPlus]:   4000,
  [AuthSubscriptionPlan.Teacher]:      6000,
  [AuthSubscriptionPlan.EducatorPlus]: 7000,
  // School + Org are invoiced separately
} as const;

/** Stripe price IDs set in env. Fall back to test IDs in development. */
export const STRIPE_PRICE_IDS = {
  [AuthSubscriptionPlan.Parent]:       import.meta.env.VITE_STRIPE_PRICE_PARENT       ?? 'price_test_parent',
  [AuthSubscriptionPlan.FamilyPlus]:   import.meta.env.VITE_STRIPE_PRICE_FAMILY_PLUS  ?? 'price_test_family_plus',
  [AuthSubscriptionPlan.Teacher]:      import.meta.env.VITE_STRIPE_PRICE_TEACHER       ?? 'price_test_teacher',
  [AuthSubscriptionPlan.EducatorPlus]: import.meta.env.VITE_STRIPE_PRICE_EDUCATOR_PLUS ?? 'price_test_educator_plus',
} as const;

