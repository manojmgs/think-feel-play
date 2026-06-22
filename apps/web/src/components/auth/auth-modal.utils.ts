import { AUTH_ERROR_MESSAGES, INVALID_CREDENTIALS_MESSAGE, NO_ACCOUNT_FOUND_MESSAGE } from './auth-modal.constants';

interface AuthErrorLike {
  code?: unknown;
  message?: unknown;
  status?: unknown;
}

export type EmailSignInIssue = 'invalid-credentials' | 'no-account';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function normalizeErrorFingerprint(error: unknown): string {
  if (typeof error === 'string') {
    return error.toLowerCase();
  }

  if (!isRecord(error)) {
    return '';
  }

  const code = typeof (error as AuthErrorLike).code === 'string' ? String((error as AuthErrorLike).code) : '';
  const message = typeof (error as AuthErrorLike).message === 'string' ? String((error as AuthErrorLike).message) : '';
  return `${code} ${message}`.toLowerCase();
}

/**
 * Detects invalid-login-credential failures from common Supabase/Auth error variants.
 */
export function isInvalidCredentialError(error: unknown): boolean {
  const fingerprint = normalizeErrorFingerprint(error);
  return fingerprint.includes('invalid-credential')
    || fingerprint.includes('invalid_credentials')
    || fingerprint.includes('invalid login credentials')
    || fingerprint.includes('invalid login credential')
    || fingerprint.includes('wrong-password')
    || fingerprint.includes('wrong password');
}

/**
 * Detects the no-account case for sign-in flows.
 */
export function isNoAccountError(error: unknown): boolean {
  const fingerprint = normalizeErrorFingerprint(error);
  return fingerprint.includes('user-not-found')
    || fingerprint.includes('user not found')
    || fingerprint.includes('no account found');
}

/**
 * Classify the sign-in issue so the UI can render the right next step.
 */
export function classifyEmailSignInError(error: unknown): EmailSignInIssue | null {
  if (isNoAccountError(error)) {
    return 'no-account';
  }

  if (isInvalidCredentialError(error)) {
    return 'invalid-credentials';
  }

  return null;
}

/**
 * Extracts an auth provider error code from an unknown value.
 */
export function extractAuthErrorCode(error: unknown): string {
  if (typeof error === 'string') {
    return error;
  }

  if (!isRecord(error)) {
    return '';
  }

  const code = (error as AuthErrorLike).code;
  return typeof code === 'string' ? code : '';
}

/**
 * Detects the user closing the Google popup.
 */
export function isAuthPopupClosedByUser(error: unknown): boolean {
  return extractAuthErrorCode(error) === 'auth/popup-closed-by-user';
}

/**
 * Detects auth-provider rate limiting.
 */
export function isAuthRateLimitError(error: unknown): boolean {
  const code = extractAuthErrorCode(error);
  if (code === 'auth/too-many-requests') {
    return true;
  }

  if (!isRecord(error)) {
    return false;
  }

  const { message, status } = error as AuthErrorLike;
  if (typeof status === 'number' && status === 429) {
    return true;
  }

  return typeof message === 'string' && message.toLowerCase().includes('rate');
}

/**
 * Maps an auth provider error into a user-safe message.
 */
export function getAuthErrorMessage(error: unknown): string {
  const issue = classifyEmailSignInError(error);
  if (issue === 'no-account') {
    return NO_ACCOUNT_FOUND_MESSAGE;
  }

  if (issue === 'invalid-credentials') {
    return INVALID_CREDENTIALS_MESSAGE;
  }

  const errorCode = extractAuthErrorCode(error);
  return AUTH_ERROR_MESSAGES[errorCode] ?? 'An error occurred. Please try again.';
}

/**
 * Ensures phone auth always uses a + prefixed value.
 */
export function formatPhoneNumber(phone: string): string {
  return phone.startsWith('+') ? phone : `+${phone}`;
}

