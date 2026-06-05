/**
 * Pure domain logic for the parent-account FTUE step.
 *
 * No React, no browser APIs. Validation is expressed as a Strategy keyed by
 * {@link AccountMode}, so callers never branch on the mode themselves.
 */

import type { ParentAccountCopy } from '@/components/ftue/ftueComplianceCopy';

export type AccountMode = 'create' | 'signin';
export type BusyAction = 'google' | 'password' | 'magic' | 'reset' | null;
export type BannerTone = 'info' | 'success' | 'warning' | 'error';

export interface BannerState {
  tone: BannerTone;
  message: string;
}

export type ParentFieldKey = 'fullName' | 'email' | 'password' | 'confirmPassword';

export type ParentFieldErrors = Partial<Record<ParentFieldKey, string>>;

export interface ParentFormValues {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PARENT_FIELD_ERROR_IDS: Record<ParentFieldKey, string> = {
  fullName: 'parent-full-name-error',
  email: 'parent-email-error',
  password: 'parent-password-error',
  confirmPassword: 'parent-password-confirm-error',
};

/** Focus order applied when surfacing validation errors, by mode. */
export const PARENT_FOCUS_ORDER: Record<AccountMode, ParentFieldKey[]> = {
  create: ['fullName', 'email', 'password', 'confirmPassword'],
  signin: ['email', 'password'],
};

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

function readErrorField(error: unknown, key: 'code' | 'message'): string {
  if (typeof error !== 'object' || error === null || !(key in error)) {
    return '';
  }
  const value = (error as Record<string, unknown>)[key];
  return typeof value === 'string' ? value : '';
}

export function isDuplicateEmailError(error: unknown): boolean {
  const code = readErrorField(error, 'code');
  const message = readErrorField(error, 'message').toLowerCase();

  return code === 'auth/email-already-in-use'
    || message.includes('already registered')
    || message.includes('already exists')
    || message.includes('user already exists');
}

function validateEmail(email: string, copy: ParentAccountCopy): string | undefined {
  if (!email.trim()) return copy.emailRequired;
  if (!isValidEmail(email)) return copy.invalidEmail;
  return undefined;
}

function validateCreate(values: ParentFormValues, copy: ParentAccountCopy): ParentFieldErrors {
  const { fullName, email, password, confirmPassword } = values;
  const errors: ParentFieldErrors = {};

  if (!fullName.trim()) errors.fullName = copy.fullNameRequired;

  const emailError = validateEmail(email, copy);
  if (emailError) errors.email = emailError;

  if (!password.trim()) errors.password = copy.passwordRequired;
  else if (password.length < MIN_PASSWORD_LENGTH) errors.password = copy.passwordTooShort;

  if (!confirmPassword.trim()) errors.confirmPassword = copy.confirmPasswordRequired;
  else if (password.trim() && password !== confirmPassword) errors.confirmPassword = copy.passwordMismatchMessage;

  return errors;
}

function validateSignIn(values: ParentFormValues, copy: ParentAccountCopy): ParentFieldErrors {
  const errors: ParentFieldErrors = {};

  const emailError = validateEmail(values.email, copy);
  if (emailError) errors.email = emailError;

  if (!values.password.trim()) errors.password = copy.passwordRequired;

  return errors;
}

const VALIDATION_STRATEGIES: Record<AccountMode, (values: ParentFormValues, copy: ParentAccountCopy) => ParentFieldErrors> = {
  create: validateCreate,
  signin: validateSignIn,
};

/** Strategy dispatch: validate the full form for the active mode. */
export function validateParentForm(mode: AccountMode, values: ParentFormValues, copy: ParentAccountCopy): ParentFieldErrors {
  return VALIDATION_STRATEGIES[mode](values, copy);
}

/** Validate the email field only (magic-link and password-reset flows). */
export function validateEmailField(email: string, copy: ParentAccountCopy): ParentFieldErrors {
  const emailError = validateEmail(email, copy);
  return emailError ? { email: emailError } : {};
}

export function hasErrors(errors: ParentFieldErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function firstInvalidField(errors: ParentFieldErrors, focusOrder: ParentFieldKey[]): ParentFieldKey | null {
  return focusOrder.find((field) => errors[field]) ?? null;
}
