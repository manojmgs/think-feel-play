/**
 * UATComplianceService — Sprint 10
 *
 * Pure-function compliance checks for UAT, GDPR, COPPA, and performance gates.
 * All functions are side-effect free — testable with Vitest, no DOM required.
 *
 * @module services/uat/UATComplianceService
 */

// ── COPPA ─────────────────────────────────────────────────────────────────────

export interface CoppaCheckResult {
  compliant: boolean;
  reason?: string;
}

/**
 * COPPA compliance check:
 *   - Child under 13 MUST NOT have email collected.
 *   - Child must not receive targeted advertising.
 */
export function validateCoppaCompliance(
  childAge: number,
  childEmailProvided: boolean,
): CoppaCheckResult {
  if (childAge < 13 && childEmailProvided) {
    return {
      compliant: false,
      reason: 'Child email must not be collected for users under 13 (COPPA)',
    };
  }
  if (childAge < 3 || childAge > 17) {
    return {
      compliant: false,
      reason: `Child age ${childAge} is outside the supported range 3–17`,
    };
  }
  return { compliant: true };
}

// ── GDPR ──────────────────────────────────────────────────────────────────────

export interface GdprConsentRecord {
  essential: true;           // Always required
  analytics: boolean;
  aiInsights: boolean;
  consentVersion: string;
  locale: string;
  acceptedAt: string;        // ISO timestamp
}

export interface GdprCheckResult {
  compliant: boolean;
  missingFields: string[];
}

/**
 * Verify a GDPR consent record has all mandatory fields.
 * Essential consent must be true. Analytics/AI may be false.
 */
export function validateGdprConsent(record: Partial<GdprConsentRecord>): GdprCheckResult {
  const missing: string[] = [];

  if (record.essential !== true) missing.push('essential');
  if (!record.consentVersion) missing.push('consentVersion');
  if (!record.locale) missing.push('locale');
  if (!record.acceptedAt) missing.push('acceptedAt');

  // Validate ISO date
  if (record.acceptedAt) {
    try {
      new Date(record.acceptedAt).toISOString();
    } catch {
      missing.push('acceptedAt (invalid ISO format)');
    }
  }

  return { compliant: missing.length === 0, missingFields: missing };
}

/**
 * Analytics must not be sent if analytics consent is false.
 */
export function canSendAnalytics(consent: Pick<GdprConsentRecord, 'analytics'>): boolean {
  return consent.analytics === true;
}

/**
 * AI insights must be hidden if aiInsights consent is false.
 */
export function canShowAiInsights(consent: Pick<GdprConsentRecord, 'aiInsights'>): boolean {
  return consent.aiInsights === true;
}

// ── Performance baseline ──────────────────────────────────────────────────────

export interface PerformanceBaseline {
  /** First Contentful Paint in milliseconds */
  fcpMs: number;
  /** Time to Interactive in milliseconds */
  ttiMs?: number;
  /** Bundle size in bytes */
  bundleSizeBytes?: number;
}

export interface PerformanceCheckResult {
  passes: boolean;
  fcpOk: boolean;
  ttiOk: boolean;
  details: string;
}

const FCP_BUDGET_MS = 1500;   // Sprint 10 UAC-5: FCP < 1.5s on 4G
const TTI_BUDGET_MS = 5000;   // Reasonable TTI budget

/**
 * Check performance against UAT budgets.
 */
export function checkPerformanceBudget(baseline: PerformanceBaseline): PerformanceCheckResult {
  const fcpOk = baseline.fcpMs < FCP_BUDGET_MS;
  const ttiOk = baseline.ttiMs == null || baseline.ttiMs < TTI_BUDGET_MS;
  const passes = fcpOk && ttiOk;
  const details = [
    `FCP: ${baseline.fcpMs}ms (budget: ${FCP_BUDGET_MS}ms) — ${fcpOk ? '✅' : '❌'}`,
    baseline.ttiMs != null
      ? `TTI: ${baseline.ttiMs}ms (budget: ${TTI_BUDGET_MS}ms) — ${ttiOk ? '✅' : '❌'}`
      : 'TTI: not measured',
  ].join(' | ');
  return { passes, fcpOk, ttiOk, details };
}

// ── TTS rules ─────────────────────────────────────────────────────────────────

/**
 * Sprint 10 UAC-8: TTS auto-play rules.
 *   Ages 3–7 → auto-play (no tap required)
 *   Ages 8+  → tap-to-play only
 */
export function shouldAutoPlayTts(age: number): boolean {
  return age >= 3 && age <= 7;
}

// ── Overall UAT checklist ─────────────────────────────────────────────────────

export type UatCheckId =
  | 'S0_DEMO_ROUTING'
  | 'S1_ROLE_ENUM'
  | 'S2_DEMO_OFFLINE'
  | 'S3_PARENT_FTUE'
  | 'S4_TEACHER_FTUE'
  | 'S5_BILLING'
  | 'S6_SCHOOL_ADMIN'
  | 'S7_ORG_ADMIN'
  | 'S8_SYSTEM_ADMIN'
  | 'S9_DEMO_CONVERSION'
  | 'S10_GDPR_AUDIT'
  | 'S10_COPPA'
  | 'S10_PERFORMANCE'
  | 'S10_ACCESSIBILITY'
  | 'S10_OFFLINE_FTUE'
  | 'S10_TTS';

export interface UatCheckItem {
  id: UatCheckId;
  sprint: number;
  label: string;
  description: string;
  /** Set by test runner */
  passed: boolean | null;
}

export function buildUatChecklist(): UatCheckItem[] {
  return [
    { id: 'S0_DEMO_ROUTING',   sprint: 0,  label: 'Demo routing',           description: 'Demo kid → parent view → Complete → lands on /ftue not /parent', passed: null },
    { id: 'S1_ROLE_ENUM',      sprint: 1,  label: 'Role enum clean',         description: 'AuthRole enum, no AuthUserType, multi-role switcher works', passed: null },
    { id: 'S2_DEMO_OFFLINE',   sprint: 2,  label: 'Demo offline persistence', description: 'Demo kid sessions survive browser close, 7-day TTL', passed: null },
    { id: 'S3_PARENT_FTUE',    sprint: 3,  label: 'Parent real FTUE',        description: 'GDPR consent, child profile, offline capable', passed: null },
    { id: 'S4_TEACHER_FTUE',   sprint: 4,  label: 'Teacher real FTUE',       description: 'Independent + school-join paths, heatmap within 3min', passed: null },
    { id: 'S5_BILLING',        sprint: 5,  label: 'Billing & Stripe',         description: 'Free/Premium/Educator+ gates. Stripe webhook fires.', passed: null },
    { id: 'S6_SCHOOL_ADMIN',   sprint: 6,  label: 'School admin',            description: 'School plan, invite code, cross-class dashboard', passed: null },
    { id: 'S7_ORG_ADMIN',      sprint: 7,  label: 'Org admin',               description: 'Multi-school, cross-org 403, threshold alert', passed: null },
    { id: 'S8_SYSTEM_ADMIN',   sprint: 8,  label: 'SystemAdmin panel',       description: 'MFA, impersonation, audit log, feature flags', passed: null },
    { id: 'S9_DEMO_CONVERSION',sprint: 9,  label: 'Demo conversion',          description: 'Migration: demo sessions appear in real dashboard after conversion', passed: null },
    { id: 'S10_GDPR_AUDIT',    sprint: 10, label: 'GDPR audit',              description: 'consent record valid, analytics gated, deletion within 72h', passed: null },
    { id: 'S10_COPPA',         sprint: 10, label: 'COPPA',                   description: 'No child email collected under 13', passed: null },
    { id: 'S10_PERFORMANCE',   sprint: 10, label: 'Performance',             description: 'FCP < 1.5s on 4G, TTI < 5s', passed: null },
    { id: 'S10_ACCESSIBILITY', sprint: 10, label: 'Accessibility',           description: 'All interactive elements keyboard-navigable', passed: null },
    { id: 'S10_OFFLINE_FTUE',  sprint: 10, label: 'Offline FTUE',            description: 'Full FTUE without network. Sync on reconnect.', passed: null },
    { id: 'S10_TTS',           sprint: 10, label: 'TTS rules',               description: 'Auto-play ages 3-7. Tap-to-play ages 8+.', passed: null },
  ];
}

export const UATComplianceService = {
  validateCoppaCompliance,
  validateGdprConsent,
  canSendAnalytics,
  canShowAiInsights,
  checkPerformanceBudget,
  shouldAutoPlayTts,
  buildUatChecklist,
} as const;

