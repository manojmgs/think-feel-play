import { describe, it, expect } from 'vitest';
import { validateCoppaCompliance } from '../index';

describe('validateCoppaCompliance', () => {
  it('rejects email collection for a child under 13', () => {
    const result = validateCoppaCompliance(9, true);
    expect(result.compliant).toBe(false);
    expect(result.reason).toMatch(/under 13/i);
  });

  it('allows a child under 13 with no email', () => {
    expect(validateCoppaCompliance(9, false)).toEqual({ compliant: true });
  });

  it('rejects ages outside the supported 3–17 range', () => {
    expect(validateCoppaCompliance(2, false).compliant).toBe(false);
    expect(validateCoppaCompliance(18, false).compliant).toBe(false);
  });

  it('allows a 13+ child even with email', () => {
    expect(validateCoppaCompliance(15, true)).toEqual({ compliant: true });
  });
});
