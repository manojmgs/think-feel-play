/**
 * Pure COPPA compliance helpers.
 *
 * Moved here from apps/web UATComplianceService so the compliance package is the
 * single canonical home (DRY). The app re-exports these for back-compat.
 *
 * @module consent/coppa
 */

import type { CoppaCheckResult } from './types';

const MIN_SUPPORTED_AGE = 3;
const MAX_SUPPORTED_AGE = 17;
const COPPA_EMAIL_AGE_LIMIT = 13;

/**
 * COPPA compliance check:
 *   - Child under 13 MUST NOT have email collected.
 *   - Child age must be within the supported 3–17 range.
 */
export function validateCoppaCompliance(
  childAge: number,
  childEmailProvided: boolean,
): CoppaCheckResult {
  if (childAge < COPPA_EMAIL_AGE_LIMIT && childEmailProvided) {
    return {
      compliant: false,
      reason: 'Child email must not be collected for users under 13 (COPPA)',
    };
  }
  if (childAge < MIN_SUPPORTED_AGE || childAge > MAX_SUPPORTED_AGE) {
    return {
      compliant: false,
      reason: `Child age ${childAge} is outside the supported range 3–17`,
    };
  }
  return { compliant: true };
}
