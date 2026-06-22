import type { AuthTab, SignInMethod } from './auth-modal.types';

export const INVALID_CREDENTIALS_MESSAGE = 'This email/password did not work. If this account was created with Google or Magic Link, use that method instead.';
export const NO_ACCOUNT_FOUND_MESSAGE = 'No account found. Start onboarding.';
export const PASSWORD_RESET_SENT_MESSAGE = 'Check your email for a password reset link.';

export interface AuthModalText {
  title: string;
  description: string;
  dividerLabel: string;
  googleLabel: string;
}

export const AUTH_MODAL_TEXT: Record<AuthTab, AuthModalText> = {
  signin: {
    title: '👋 Welcome Back!',
    description: 'Sign in to continue your learning journey',
    dividerLabel: 'or sign in with',
    googleLabel: 'Continue with Google',
  },
};

export const AUTH_METHOD_LABELS: Record<'email' | 'magic', string> = {
  email: 'Email',
  magic: 'Magic Link',
};

export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/email-already-in-use': 'This email is already registered. Try signing in instead.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/operation-not-allowed': 'This sign-in method is not enabled.',
  'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/user-not-found': NO_ACCOUNT_FOUND_MESSAGE,
  'auth/wrong-password': INVALID_CREDENTIALS_MESSAGE,
  'auth/invalid-credential': INVALID_CREDENTIALS_MESSAGE,
  'auth/invalid_login_credentials': INVALID_CREDENTIALS_MESSAGE,
  'auth/invalid_credentials': INVALID_CREDENTIALS_MESSAGE,
  'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
  'auth/network-request-failed': 'Network error. Please check your connection.',
};

export const DEFAULT_SIGN_IN_METHOD: SignInMethod = 'google';
export const EMAIL_FIRST_SIGN_IN_METHOD: SignInMethod = 'email';
export const PIN_REGEX = /^\d{4}$/;
export const MIN_PASSWORD_LENGTH = 6;

