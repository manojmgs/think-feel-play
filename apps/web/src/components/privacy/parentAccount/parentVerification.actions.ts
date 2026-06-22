/**
 * Auth workflow strategies for the parent-account FTUE step.
 *
 * Each exported function owns one path: Google, magic link, password reset,
 * create-account, or sign-in. The hook layer only wires these strategies up to
 * React state.
 */

import { buildAuthCallbackUrl, rememberPreAuthRoute } from '@/constants/authRoutes';
import { clearFtueAuthResumeIntent, rememberFtueAuthResumeIntent } from '@/services/auth/authNavigation';
import { checkAccountExistsByEmail, normalizeAccountLookupEmail } from '@/services/auth/accountExistenceService';
import { requestPasswordReset } from '@/contexts/auth/SupabaseAuthService';
import { supabase } from '@/lib/supabase';
import { formatFtueComplianceText, type ParentAccountCopy } from '@/components/ftue/ftueComplianceCopy';
import {
  clearParentAccountDraft,
} from './parentAccount.draft';
import {
  hasErrors,
  isDuplicateEmailError,
  validateEmailField,
  validateParentForm,
  type AccountMode,
  type BannerState,
  type BusyAction,
  type ParentFieldErrors,
  type ParentFieldKey,
  type ParentFormValues,
} from './parentAccount.domain';
import type { FtueRoleValue } from '@/components/ftue/ftue.constants';

export interface ParentVerificationActionContext {
  copy: ParentAccountCopy;
  role: 'parent' | 'teacher';
  flowRole: FtueRoleValue;
  values: ParentFormValues;
  mode: AccountMode;
  setMode: (mode: AccountMode | ((current: AccountMode) => AccountMode)) => void;
  setBanner: (banner: BannerState | null) => void;
  setBusyAction: (action: BusyAction | ((current: BusyAction) => BusyAction)) => void;
  clearFieldErrors: () => void;
  clearSensitiveFields: () => void;
  setValidationErrors: (errors: ParentFieldErrors, focusOrder: ParentFieldKey[]) => void;
  queueFocusField: (field: ParentFieldKey | null) => void;
  feedbackClick: () => void;
  feedbackSuccess: () => void;
  feedbackError: () => void;
  onVerified: (contact: string, fullName?: string) => void;
}

export interface ParentVerificationActionsApi {
  handleGoogleContinue: () => Promise<void>;
  handleSendMagicLink: () => Promise<void>;
  handleForgotPassword: () => Promise<void>;
  handlePrimarySubmit: () => Promise<void>;
}

function completeLocally(context: ParentVerificationActionContext, contact: string, fullName?: string): void {
  clearFtueAuthResumeIntent();
  clearParentAccountDraft(context.role === 'teacher' ? 'teacher' : 'parent');
  context.clearSensitiveFields();
  context.clearFieldErrors();
  context.setBanner(null);
  context.feedbackSuccess();
  context.onVerified(contact, fullName?.trim() || undefined);
}

function rememberFtueResumeIntent(context: ParentVerificationActionContext, accountAuthMethod: 'google' | 'magic-link' | 'email-password'): void {
  rememberFtueAuthResumeIntent({
    role: context.flowRole,
    currentStep: context.role === 'teacher' ? 'teacher-account' : 'parent-verification',
    intendedNextStep: 'consent',
    accountAuthMethod,
    entryIntent: context.flowRole,
  });
}

function switchToSigninMode(context: ParentVerificationActionContext): void {
  context.queueFocusField('password');
  context.setMode('signin');
  context.clearFieldErrors();
  context.clearSensitiveFields();
  context.setBanner({ tone: 'warning', message: context.copy.accountExistsMessage });
  context.feedbackError();
}

export async function runGoogleContinue(context: ParentVerificationActionContext): Promise<void> {
  context.clearFieldErrors();
  context.setBanner(null);
  context.feedbackClick();
  context.setBusyAction('google');

  try {
    rememberFtueResumeIntent(context, 'google');
    rememberPreAuthRoute();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: buildAuthCallbackUrl(),
        queryParams: { access_type: 'offline', prompt: 'consent' },
      },
    });

    if (error) {
        clearFtueAuthResumeIntent();
      context.setBanner({ tone: 'error', message: context.copy.googleFailureMessage });
      context.feedbackError();
    }
  } catch (error) {
      clearFtueAuthResumeIntent();
    console.error('[ParentVerification] Google auth failed', error);
    context.setBanner({ tone: 'error', message: context.copy.googleFailureMessage });
    context.feedbackError();
  } finally {
    context.setBusyAction(null);
  }
}

export async function runMagicLink(context: ParentVerificationActionContext): Promise<void> {
  context.clearFieldErrors();
  context.setBanner(null);

  const errors = validateEmailField(context.values.email, context.copy);
  if (hasErrors(errors)) {
    context.setValidationErrors(errors, ['email']);
    context.feedbackError();
    return;
  }

  context.feedbackClick();
  context.setBusyAction('magic');
  const normalizedEmail = normalizeAccountLookupEmail(context.values.email);

  try {
    rememberFtueResumeIntent(context, 'magic-link');
    rememberPreAuthRoute();
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
      options: {
        emailRedirectTo: buildAuthCallbackUrl(),
        shouldCreateUser: true,
        data: {
          display_name: context.values.fullName.trim() || undefined,
            role: context.role,
        },
      },
    });

    if (error) {
        clearFtueAuthResumeIntent();
      context.setBanner({ tone: 'error', message: context.copy.magicLinkFailureMessage });
      context.feedbackError();
      return;
    }

    context.setBanner({
      tone: 'success',
      message: formatFtueComplianceText(context.copy.magicLinkSentBody, { email: normalizedEmail }),
    });
    context.feedbackSuccess();
  } catch (error) {
      clearFtueAuthResumeIntent();
    console.error('[ParentVerification] Magic link request failed', error);
    context.setBanner({ tone: 'error', message: context.copy.magicLinkFailureMessage });
    context.feedbackError();
  } finally {
    context.setBusyAction(null);
  }
}

export async function runForgotPassword(context: ParentVerificationActionContext): Promise<void> {
  context.clearFieldErrors();
  context.setBanner(null);

  const errors = validateEmailField(context.values.email, context.copy);
  if (hasErrors(errors)) {
    context.setValidationErrors(errors, ['email']);
    context.feedbackError();
    return;
  }

  context.feedbackClick();
  context.setBusyAction('reset');

  try {
    await requestPasswordReset(normalizeAccountLookupEmail(context.values.email));
    context.clearFieldErrors();
    context.setBanner({ tone: 'success', message: context.copy.passwordResetSentBody });
    context.feedbackSuccess();
  } catch (error) {
    console.error('[ParentVerification] Password reset failed', error);
    context.setBanner({ tone: 'error', message: context.copy.passwordResetFailureMessage });
    context.feedbackError();
  } finally {
    context.setBusyAction(null);
  }
}

async function runCreateAccount(context: ParentVerificationActionContext, normalizedEmail: string): Promise<void> {
  const existsResult = await checkAccountExistsByEmail(normalizedEmail);
  if (existsResult.exists) {
    switchToSigninMode(context);
    return;
  }

  rememberFtueResumeIntent(context, 'email-password');
  rememberPreAuthRoute();
  const { data, error } = await supabase.auth.signUp({
    email: normalizedEmail,
    password: context.values.password,
    options: {
      data: {
        display_name: context.values.fullName.trim() || undefined,
        role: context.role,
      },
      emailRedirectTo: buildAuthCallbackUrl(),
    },
  });

  if (error) {
      clearFtueAuthResumeIntent();
    if (isDuplicateEmailError(error)) {
      switchToSigninMode(context);
      return;
    }

    context.setBanner({ tone: 'error', message: context.copy.passwordFailureMessage });
    context.feedbackError();
    return;
  }

  if (data.session) {
      clearFtueAuthResumeIntent();
    completeLocally(context, normalizedEmail, context.values.fullName.trim());
    return;
  }

  context.clearSensitiveFields();
  context.setBanner({
    tone: 'success',
    message: formatFtueComplianceText(context.copy.accountCreatedBody, { email: normalizedEmail }),
  });
  context.feedbackSuccess();
}

async function runSignIn(context: ParentVerificationActionContext, normalizedEmail: string): Promise<void> {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizedEmail,
    password: context.values.password,
  });

  if (error || !data.user) {
    context.setBanner({ tone: 'error', message: context.copy.passwordFailureMessage });
    context.feedbackError();
    return;
  }

  completeLocally(context, normalizedEmail, context.values.fullName.trim());
}

export async function runPrimarySubmit(context: ParentVerificationActionContext): Promise<void> {
  const errors = validateParentForm(context.mode, context.values, context.copy);
  if (hasErrors(errors)) {
    context.setValidationErrors(errors, context.mode === 'create' ? ['fullName', 'email', 'password', 'confirmPassword'] : ['email', 'password']);
    context.feedbackError();
    return;
  }

  context.feedbackClick();
  context.setBusyAction('password');

  try {
    const normalizedEmail = normalizeAccountLookupEmail(context.values.email);
    if (context.mode === 'create') {
      await runCreateAccount(context, normalizedEmail);
      return;
    }

    await runSignIn(context, normalizedEmail);
  } catch (error) {
    console.error('[ParentVerification] Email/password flow failed', error);
    context.setBanner({ tone: 'error', message: context.copy.passwordFailureMessage });
    context.feedbackError();
  } finally {
    context.setBusyAction(null);
  }
}

export function createParentVerificationActions(context: ParentVerificationActionContext): ParentVerificationActionsApi {
  return {
    handleGoogleContinue: () => runGoogleContinue(context),
    handleSendMagicLink: () => runMagicLink(context),
    handleForgotPassword: () => runForgotPassword(context),
    handlePrimarySubmit: () => runPrimarySubmit(context),
  };
}
