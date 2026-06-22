import { describe, expect, it } from 'vitest';
import { classifyEmailSignInError, extractAuthErrorCode, getAuthErrorMessage, isAuthPopupClosedByUser, isAuthRateLimitError, isInvalidCredentialError, isNoAccountError } from './auth-modal.utils';

describe('auth-modal utilities', () => {
  it('extracts auth error codes safely from unknown inputs', () => {
    expect(extractAuthErrorCode({ code: 'auth/invalid-email' })).toBe('auth/invalid-email');
    expect(extractAuthErrorCode('auth/invalid-credential')).toBe('auth/invalid-credential');
    expect(extractAuthErrorCode(null)).toBe('');
  });

  it('maps auth errors to user-safe messages', () => {
    expect(getAuthErrorMessage({ code: 'auth/invalid-email' })).toBe('Please enter a valid email address.');
    expect(getAuthErrorMessage({ code: 'auth/wrong-password' })).toBe('This email/password did not work. If this account was created with Google or Magic Link, use that method instead.');
    expect(getAuthErrorMessage({ code: 'auth/user-not-found' })).toBe('No account found. Start onboarding.');
    expect(getAuthErrorMessage({ code: 'unknown' })).toBe('An error occurred. Please try again.');
  });

  it('classifies sign-in errors for the login guidance UI', () => {
    expect(isInvalidCredentialError({ code: 'auth/invalid-credential' })).toBe(true);
    expect(isInvalidCredentialError({ message: 'Invalid login credentials' })).toBe(true);
    expect(isNoAccountError({ code: 'auth/user-not-found' })).toBe(true);
    expect(classifyEmailSignInError({ code: 'auth/wrong-password' })).toBe('invalid-credentials');
    expect(classifyEmailSignInError({ code: 'auth/user-not-found' })).toBe('no-account');
  });

  it('detects popup close and rate-limit auth errors', () => {
    expect(isAuthPopupClosedByUser({ code: 'auth/popup-closed-by-user' })).toBe(true);
    expect(isAuthPopupClosedByUser({ code: 'auth/invalid-email' })).toBe(false);

    expect(isAuthRateLimitError({ code: 'auth/too-many-requests' })).toBe(true);
    expect(isAuthRateLimitError({ status: 429 })).toBe(true);
    expect(isAuthRateLimitError({ message: 'Rate limit exceeded' })).toBe(true);
  });
});

