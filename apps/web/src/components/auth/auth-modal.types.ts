import type { ReactNode } from 'react';

export type AuthBannerTone = 'info' | 'success' | 'warning' | 'error';

export type AuthBannerKind = 'invalid-credentials' | 'no-account' | 'password-reset-sent';

export interface AuthBannerState {
  tone: AuthBannerTone;
  kind: AuthBannerKind;
  message: string;
}

export type AuthTab = 'signin';

export type SignInMethod = 'google' | 'email' | 'phone' | 'pin' | 'magic';

export interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: AuthTab;
  /** Pre-fill the email field (e.g., when redirected from FTUE with an existing email). */
  initialEmail?: string;
}

export interface EmailSignInPayload {
  email: string;
  password: string;
}

export interface EmailPinSignInPayload {
  email: string;
  pin: string;
}

export interface MagicLinkPayload {
  email: string;
}

export interface PhoneCodePayload {
  phone: string;
}

export interface PhoneVerifyPayload {
  verificationCode: string;
}

export interface EmailSignUpPayload {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthControllerState {
  tab: AuthTab;
  authMethod: SignInMethod;
  isSubmitting: boolean;
  magicLinkSent: boolean;
  verificationId: string | null;
  duplicateEmailError: boolean;
  authBanner: AuthBannerState | null;
}

export interface AuthControllerActions {
  setTab: (tab: AuthTab) => void;
  setAuthMethod: (method: SignInMethod) => void;
  resetFlowFlags: () => void;
  switchToSignInForExistingAccount: () => void;
  handleForgotPassword: (email: string) => Promise<void>;
  handleStartOnboarding: () => void;
  handleGoogleSignIn: () => Promise<void>;
  handleEmailSignIn: (payload: EmailSignInPayload) => Promise<void>;
  handleEmailPinSignIn: (payload: EmailPinSignInPayload) => Promise<void>;
  handleSendMagicLink: (payload: MagicLinkPayload | string) => Promise<void>;
  handleSendPhoneCode: (payload: PhoneCodePayload) => Promise<void>;
  handleVerifyPhoneCode: (payload: PhoneVerifyPayload) => Promise<void>;
  handleEmailSignUp: (payload: EmailSignUpPayload) => Promise<void>;
}

export interface UseAuthModalControllerResult extends AuthControllerState, AuthControllerActions {
  title: string;
  description: string;
  initialEmail: string;
}

export interface AuthDialogShellProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children: ReactNode;
}

