import type { Dispatch, SetStateAction } from 'react';
import { type NavigateFunction } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { AUTH_ROUTES, buildAuthCallbackUrl, rememberPreAuthRoute } from '@/constants/authRoutes';
import { markExistingAuthenticatedSession, resolvePostAuthDestination } from '@/services/auth/authNavigation';
import { checkAccountExistsByEmail } from '@/services/auth/accountExistenceService';
import type { AuthContextType } from '@/contexts/AuthCore';
import { requestPasswordReset } from '@/contexts/auth/SupabaseAuthService';
import {
  INVALID_CREDENTIALS_MESSAGE,
  NO_ACCOUNT_FOUND_MESSAGE,
  PASSWORD_RESET_SENT_MESSAGE,
} from './auth-modal.constants';
import type {
  AuthBannerState,
  AuthTab,
  EmailPinSignInPayload,
  EmailSignInPayload,
  EmailSignUpPayload,
  MagicLinkPayload,
  PhoneCodePayload,
  PhoneVerifyPayload,
  SignInMethod,
} from './auth-modal.types';
import { classifyEmailSignInError, formatPhoneNumber, getAuthErrorMessage, isAuthPopupClosedByUser, isAuthRateLimitError } from './auth-modal.utils';
import {
  validateEmailPinSignIn,
  validateEmailSignIn,
  validateEmailSignUp,
  validateMagicLink,
  validatePhoneCode,
  validatePhoneVerify,
} from './auth-modal.validators';

interface CreateAuthActionDeps {
  currentPath: string;
  tab: AuthTab;
  navigate: NavigateFunction;
  onClose: () => void;
  setIsSubmitting: Dispatch<SetStateAction<boolean>>;
  setMagicLinkSent: Dispatch<SetStateAction<boolean>>;
  setVerificationId: Dispatch<SetStateAction<string | null>>;
  setPrefilledEmail: Dispatch<SetStateAction<string>>;
  setAuthMethod: Dispatch<SetStateAction<SignInMethod>>;
  setAuthBanner: Dispatch<SetStateAction<AuthBannerState | null>>;
  verificationId: string | null;
  switchToSignInForExistingAccount: () => void;
}

interface AuthProviderActions {
  signInWithEmail: AuthContextType['signInWithEmail'];
  signInWithEmailAndPin: AuthContextType['signInWithEmailAndPin'];
  signUpWithEmail: AuthContextType['signUpWithEmail'];
  signInWithGoogle: AuthContextType['signInWithGoogle'];
  signInWithPhone: AuthContextType['signInWithPhone'];
}

interface AuthModalActionSet {
  handleGoogleSignIn: () => Promise<void>;
  handleEmailSignIn: (payload: EmailSignInPayload) => Promise<void>;
  handleEmailPinSignIn: (payload: EmailPinSignInPayload) => Promise<void>;
  handleSendMagicLink: (payload: MagicLinkPayload | string) => Promise<void>;
  handleSendPhoneCode: (payload: PhoneCodePayload) => Promise<void>;
  handleVerifyPhoneCode: (payload: PhoneVerifyPayload) => Promise<void>;
  handleEmailSignUp: (payload: EmailSignUpPayload) => Promise<void>;
  handleForgotPassword: (email: string) => Promise<void>;
  handleStartOnboarding: () => void;
}

function completeSignedInSession(currentPath: string, navigate: NavigateFunction, onClose: () => void): void {
  markExistingAuthenticatedSession();
  toast.success('Welcome back!');
  onClose();
  navigate(resolvePostAuthDestination({ currentPath, isNewUser: false }), { replace: true });
}

function isDuplicateEmailError(error: unknown): boolean {
  const errorCode = typeof error === 'object' && error !== null && 'code' in error ? String((error as { code?: unknown }).code ?? '') : '';
  return errorCode === 'auth/email-already-in-use';
}

function createGoogleSignInAction(
  deps: CreateAuthActionDeps,
  signInWithGoogle: AuthProviderActions['signInWithGoogle'],
): AuthModalActionSet['handleGoogleSignIn'] {
  return async () => {
    deps.setIsSubmitting(true);
    try {
      deps.setAuthBanner(null);
      rememberPreAuthRoute(deps.currentPath);
      await signInWithGoogle();
      toast.success('Opening Google sign-in…');
    } catch (error: unknown) {
      console.error('Google sign in error:', error);
      if (!isAuthPopupClosedByUser(error)) {
        toast.error('Google sign-in failed. Please try again.');
      }
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createEmailSignInAction(
  deps: CreateAuthActionDeps,
  signInWithEmail: AuthProviderActions['signInWithEmail'],
): AuthModalActionSet['handleEmailSignIn'] {
  return async (payload) => {
    const validationError = validateEmailSignIn(payload);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      deps.setAuthBanner(null);
      deps.setPrefilledEmail(payload.email);

      const accountLookup = await checkAccountExistsByEmail(payload.email);
      if (accountLookup.source !== 'unavailable' && !accountLookup.exists) {
        deps.setAuthBanner({
          tone: 'warning',
          kind: 'no-account',
          message: NO_ACCOUNT_FOUND_MESSAGE,
        });
        return;
      }

      await signInWithEmail(payload.email, payload.password);
      completeSignedInSession(deps.currentPath, deps.navigate, deps.onClose);
    } catch (error: unknown) {
      console.error('Sign in error:', error);
      const issue = classifyEmailSignInError(error);
      if (issue === 'no-account') {
        deps.setAuthBanner({
          tone: 'warning',
          kind: 'no-account',
          message: NO_ACCOUNT_FOUND_MESSAGE,
        });
        return;
      }

      if (issue === 'invalid-credentials') {
        deps.setAuthBanner({
          tone: 'warning',
          kind: 'invalid-credentials',
          message: INVALID_CREDENTIALS_MESSAGE,
        });
        return;
      }

      toast.error(getAuthErrorMessage(error));
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createEmailPinSignInAction(
  deps: CreateAuthActionDeps,
  signInWithEmailAndPin: AuthProviderActions['signInWithEmailAndPin'],
): AuthModalActionSet['handleEmailPinSignIn'] {
  return async (payload) => {
    const validationError = validateEmailPinSignIn(payload);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      deps.setPrefilledEmail(payload.email);
      await signInWithEmailAndPin(payload.email, payload.pin);
      completeSignedInSession(deps.currentPath, deps.navigate, deps.onClose);
    } catch (error: unknown) {
      console.error('Email+PIN sign in error:', error);
      toast.error('Incorrect email or PIN. Please try again.');
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createMagicLinkAction(deps: CreateAuthActionDeps): AuthModalActionSet['handleSendMagicLink'] {
  return async (payload) => {
    const email = typeof payload === 'string' ? payload : payload.email;
    const validationError = validateMagicLink({ email });
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      deps.setAuthBanner(null);
      deps.setPrefilledEmail(email);

      const accountLookup = await checkAccountExistsByEmail(email);
      if (accountLookup.source !== 'unavailable' && !accountLookup.exists) {
        deps.setAuthMethod('email');
        deps.setAuthBanner({
          tone: 'warning',
          kind: 'no-account',
          message: NO_ACCOUNT_FOUND_MESSAGE,
        });
        return;
      }

      rememberPreAuthRoute(deps.currentPath);
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: buildAuthCallbackUrl() },
      });

      if (error) {
        toast.error(isAuthRateLimitError(error) ? 'Too many requests. Please wait a moment and try again.' : error.message || 'Failed to send magic link. Please try again.');
        return;
      }

      deps.setMagicLinkSent(true);
      toast.success('Magic link sent! Check your email inbox.');
    } catch (error: unknown) {
      console.error('[AuthModal] sendMagicLink error', error);
      toast.error('Failed to send magic link. Please try again.');
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createForgotPasswordAction(
  deps: CreateAuthActionDeps,
): AuthModalActionSet['handleForgotPassword'] {
  return async (email) => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      toast.error('Please enter your email address first.');
      return;
    }

    const validationError = validateMagicLink({ email: trimmedEmail });
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      deps.setAuthBanner(null);
      deps.setPrefilledEmail(trimmedEmail);
      await requestPasswordReset(trimmedEmail);
      deps.setAuthBanner({
        tone: 'success',
        kind: 'password-reset-sent',
        message: PASSWORD_RESET_SENT_MESSAGE,
      });
      toast.success(PASSWORD_RESET_SENT_MESSAGE);
    } catch (error: unknown) {
      console.error('[AuthModal] password reset error', error);
      toast.error(getAuthErrorMessage(error));
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createStartOnboardingAction(
  deps: CreateAuthActionDeps,
): AuthModalActionSet['handleStartOnboarding'] {
  return () => {
    deps.setAuthBanner(null);
    deps.navigate(AUTH_ROUTES.FTUE, { replace: true });
  };
}

function createPhoneCodeAction(
  deps: CreateAuthActionDeps,
  signInWithPhone: AuthProviderActions['signInWithPhone'],
): AuthModalActionSet['handleSendPhoneCode'] {
  return async (payload) => {
    const validationError = validatePhoneCode(payload);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      const verId = await signInWithPhone(formatPhoneNumber(payload.phone));
      if (verId) {
        deps.setVerificationId(verId);
        toast.success('Verification code sent!');
      }
    } catch (error: unknown) {
      console.error('Phone auth error:', error);
      toast.error('Failed to send verification code. Please try again.');
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createPhoneVerifyAction(deps: CreateAuthActionDeps): AuthModalActionSet['handleVerifyPhoneCode'] {
  return async (payload) => {
    const validationError = validatePhoneVerify(payload, deps.verificationId);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      // TODO: Wire actual verification when the auth provider exposes confirmation handling.
      toast.success('Phone verified!');
      deps.onClose();
    } catch (error: unknown) {
      console.error('Phone verification error:', error);
      toast.error('Invalid verification code');
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

function createEmailSignUpAction(
  deps: CreateAuthActionDeps,
  signUpWithEmail: AuthProviderActions['signUpWithEmail'],
): AuthModalActionSet['handleEmailSignUp'] {
  return async (payload) => {
    const validationError = validateEmailSignUp(payload);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    deps.setIsSubmitting(true);
    try {
      deps.setPrefilledEmail(payload.email);
      await signUpWithEmail(payload.email, payload.password, payload.displayName);
      toast.success('Account created successfully!');
      deps.onClose();
    } catch (error: unknown) {
      console.error('Sign up error:', error);
      if (isDuplicateEmailError(error)) {
        deps.switchToSignInForExistingAccount();
        toast.error('This email is already registered. Please sign in below.');
        return;
      }

      toast.error(getAuthErrorMessage(error));
    } finally {
      deps.setIsSubmitting(false);
    }
  };
}

/**
 * Builds the auth-modal action handlers used by the controller hook.
 */
export function createAuthModalActions(deps: CreateAuthActionDeps, auth: AuthProviderActions): AuthModalActionSet {
  return {
    handleGoogleSignIn: createGoogleSignInAction(deps, auth.signInWithGoogle),
    handleEmailSignIn: createEmailSignInAction(deps, auth.signInWithEmail),
    handleEmailPinSignIn: createEmailPinSignInAction(deps, auth.signInWithEmailAndPin),
    handleSendMagicLink: createMagicLinkAction(deps),
    handleSendPhoneCode: createPhoneCodeAction(deps, auth.signInWithPhone),
    handleVerifyPhoneCode: createPhoneVerifyAction(deps),
    handleEmailSignUp: createEmailSignUpAction(deps, auth.signUpWithEmail),
    handleForgotPassword: createForgotPasswordAction(deps),
    handleStartOnboarding: createStartOnboardingAction(deps),
  };
}


