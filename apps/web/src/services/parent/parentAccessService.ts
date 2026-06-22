/**
 * parentAccessService.ts — Pure-logic service for parent access checks.
 * ─────────────────────────────────────────────────────────────────────────────
 * No React dependency — fully unit-testable in isolation.
 * Replaces 6+ scattered inline IIFE blocks in the original PlayerProfile.
 *
 * SOLID  — Single Responsibility: only answers parent-access questions.
 * DRY    — Called once from useParentAccess; never duplicated in UI.
 * KISS   — Each function answers exactly one question.
 *
 * Cyclomatic Complexity : ≤3 per function
 * Cognitive  Complexity : ≤2 per function
 */

import { safeReadJson, safeReadString } from '@/lib/safeStorage';
import { isParentPinSet } from '@/services/parent/parentPinService';

/* ─── Storage key registry ───────────────────────────────────────────────────*/

const KEYS = {
  parentConsent:       'pequemente_parent_consent',
  parentPortalEnabled: 'pequemente_parent_portal_enabled',
  ftueState:           'pequemente_ftue_state',
} as const;

/* ─── Private types ──────────────────────────────────────────────────────────*/

interface ParentConsentData {
  consent?: { isParentGuardian?: boolean };
}

interface FtueState {
  role?: string;
  age?: number;
}

/* ─── Public API ─────────────────────────────────────────────────────────────*/

export function hasParentGuardianConsent(): boolean {
  const data = safeReadJson<ParentConsentData>(KEYS.parentConsent, {});
  return data.consent?.isParentGuardian === true;
}

/**
 * Local-first parent portal enablement.
 * PIN must be set AND either the user is anonymous or has explicit
 * parent/guardian consent recorded from FTUE.
 */
export function isLocalParentPortalEnabled(
  isAuthenticated: boolean,
  userRole: string | undefined,
): boolean {
  if (!isParentPinSet()) return false;

  // Authenticated, non-anonymous users need explicit consent.
  if (isAuthenticated && userRole !== 'anonymous' && !hasParentGuardianConsent()) {
    return false;
  }

  return safeReadString(KEYS.parentPortalEnabled) === 'true';
}

/**
 * Back-compat check for older FTUE-based parent records.
 * Kept to avoid regressions for existing users.
 */
export function isFtueParentWithPin(): boolean {
  if (!isParentPinSet()) return false;
  const ftue = safeReadJson<FtueState>(KEYS.ftueState, {});
  return ftue.role === 'parent';
}

/**
 * Combined check — either the durable marker or the FTUE-based check passes.
 * This is the single function components should call for local-first access.
 */
export function hasLocalFirstParentAccess(
  isAuthenticated: boolean,
  userRole: string | undefined,
): boolean {
  return (
    isLocalParentPortalEnabled(isAuthenticated, userRole) ||
    isFtueParentWithPin()
  );
}

/**
 * Returns the age recorded in FTUE state, or 6 as a safe default.
 */
export function getFtueAge(): number {
  const ftue = safeReadJson<FtueState>(KEYS.ftueState, {});
  return typeof ftue.age === 'number' ? ftue.age : 6;
}

