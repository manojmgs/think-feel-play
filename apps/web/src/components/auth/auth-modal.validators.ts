import { MIN_PASSWORD_LENGTH, PIN_REGEX } from './auth-modal.constants';
import type {
  EmailPinSignInPayload,
  EmailSignInPayload,
  EmailSignUpPayload,
  MagicLinkPayload,
  PhoneCodePayload,
  PhoneVerifyPayload,
} from './auth-modal.types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

/**
 * Validates the email/password sign-in payload.
 */
export function validateEmailSignIn(payload: EmailSignInPayload): string | null {
  if (!payload.email || !payload.password) {
    return 'Please fill in all fields';
  }

  if (!isValidEmail(payload.email)) {
    return 'Please enter a valid email address';
  }

  return null;
}

/**
 * Validates the email + PIN sign-in payload.
 */
export function validateEmailPinSignIn(payload: EmailPinSignInPayload): string | null {
  if (!payload.email || !payload.pin) {
    return 'Please enter your email and PIN';
  }

  if (!PIN_REGEX.test(payload.pin)) {
    return 'PIN must be exactly 4 digits';
  }

  return null;
}

/**
 * Validates the magic-link payload.
 */
export function validateMagicLink(payload: MagicLinkPayload): string | null {
  if (!payload.email) {
    return 'Please enter your email address';
  }

  if (!isValidEmail(payload.email)) {
    return 'Please enter a valid email address';
  }

  return null;
}

/**
 * Validates the phone code request payload.
 */
export function validatePhoneCode(payload: PhoneCodePayload): string | null {
  if (!payload.phone || payload.phone.length < 10) {
    return 'Please enter a valid phone number';
  }

  return null;
}

/**
 * Validates the phone verification payload.
 */
export function validatePhoneVerify(payload: PhoneVerifyPayload, verificationId: string | null): string | null {
  if (!verificationId || !payload.verificationCode) {
    return 'Please enter the verification code';
  }

  return null;
}

/**
 * Validates the email sign-up payload.
 */
export function validateEmailSignUp(payload: EmailSignUpPayload): string | null {
  if (!payload.email || !payload.password || !payload.displayName) {
    return 'Please fill in all fields';
  }

  if (!isValidEmail(payload.email)) {
    return 'Please enter a valid email address';
  }

  if (payload.password !== payload.confirmPassword) {
    return 'Passwords do not match';
  }

  if (payload.password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }

  return null;
}

