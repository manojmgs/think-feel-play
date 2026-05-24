import { AUTH_ERROR_MESSAGES } from './auth-modal.constants';

interface AuthErrorLike {
  code?: unknown;
  message?: unknown;
  status?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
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
  const errorCode = extractAuthErrorCode(error);
  return AUTH_ERROR_MESSAGES[errorCode] ?? 'An error occurred. Please try again.';
}

/**
 * Ensures phone auth always uses a + prefixed value.
 */
export function formatPhoneNumber(phone: string): string {
  return phone.startsWith('+') ? phone : `+${phone}`;
}

