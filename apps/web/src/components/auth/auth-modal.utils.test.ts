import { describe, expect, it } from 'vitest';
import { extractAuthErrorCode, getAuthErrorMessage, isAuthPopupClosedByUser, isAuthRateLimitError } from './auth-modal.utils';

describe('auth-modal utilities', () => {
  it('extracts auth error codes safely from unknown inputs', () => {
    expect(extractAuthErrorCode({ code: 'auth/invalid-email' })).toBe('auth/invalid-email');
    expect(extractAuthErrorCode('auth/invalid-credential')).toBe('auth/invalid-credential');
    expect(extractAuthErrorCode(null)).toBe('');
  });

  it('maps auth errors to user-safe messages', () => {
    expect(getAuthErrorMessage({ code: 'auth/invalid-email' })).toBe('Please enter a valid email address.');
    expect(getAuthErrorMessage({ code: 'unknown' })).toBe('An error occurred. Please try again.');
  });

  it('detects popup close and rate-limit auth errors', () => {
    expect(isAuthPopupClosedByUser({ code: 'auth/popup-closed-by-user' })).toBe(true);
    expect(isAuthPopupClosedByUser({ code: 'auth/invalid-email' })).toBe(false);

    expect(isAuthRateLimitError({ code: 'auth/too-many-requests' })).toBe(true);
    expect(isAuthRateLimitError({ status: 429 })).toBe(true);
    expect(isAuthRateLimitError({ message: 'Rate limit exceeded' })).toBe(true);
  });
});

