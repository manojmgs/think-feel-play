/**
 * Central subscription plan identifiers used by billing UI and plan gates.
 * Keeping this separate avoids coupling billing pages to the broader auth context.
 */

export const SubscriptionPlan = {
  Free: 'free',
  Parent: 'parent',
  FamilyPlus: 'familyPlus',
  Teacher: 'teacher',
  EducatorPlus: 'educatorPlus',
  School: 'school',
  Org: 'org',
} as const;


