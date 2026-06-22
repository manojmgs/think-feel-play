import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { DEFAULT_SIGN_IN_METHOD, EMAIL_FIRST_SIGN_IN_METHOD } from './auth-modal.constants';
import type { AuthBannerState, AuthTab, SignInMethod } from './auth-modal.types';

interface UseAuthModalStateParams {
  initialTab?: AuthTab;
  initialEmail?: string;
}

interface UseAuthModalStateResult {
  prefilledEmail: string;
  tab: AuthTab;
  authMethod: SignInMethod;
  isSubmitting: boolean;
  magicLinkSent: boolean;
  verificationId: string | null;
  duplicateEmailError: boolean;
  authBanner: AuthBannerState | null;
  setTab: (tab: AuthTab) => void;
  setAuthMethod: (method: SignInMethod) => void;
  resetFlowFlags: () => void;
  switchToSignInForExistingAccount: () => void;
  setPrefilledEmail: Dispatch<SetStateAction<string>>;
  setIsSubmitting: Dispatch<SetStateAction<boolean>>;
  setMagicLinkSent: Dispatch<SetStateAction<boolean>>;
  setVerificationId: Dispatch<SetStateAction<string | null>>;
  setDuplicateEmailError: Dispatch<SetStateAction<boolean>>;
  setAuthBanner: Dispatch<SetStateAction<AuthBannerState | null>>;
}

/**
 * Owns the modal's local UI state and small state transitions.
 */
export function useAuthModalState({ initialTab = 'signin', initialEmail = '' }: UseAuthModalStateParams): UseAuthModalStateResult {
  const [prefilledEmail, setPrefilledEmail] = useState(initialEmail);
  const [tab, setTabState] = useState<AuthTab>(initialTab);
  const [authMethod, setAuthMethodState] = useState<SignInMethod>(initialEmail ? EMAIL_FIRST_SIGN_IN_METHOD : DEFAULT_SIGN_IN_METHOD);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [duplicateEmailError, setDuplicateEmailError] = useState(false);
  const [authBanner, setAuthBanner] = useState<AuthBannerState | null>(null);

  const resetFlowFlags = () => {
    setDuplicateEmailError(false);
    setMagicLinkSent(false);
    setVerificationId(null);
    setAuthBanner(null);
  };

  const setTab = (nextTab: AuthTab) => {
    setTabState(nextTab);
    resetFlowFlags();
  };

  const setAuthMethod = (method: SignInMethod) => {
    setAuthMethodState(method);
    setMagicLinkSent(false);
    setAuthBanner(null);
  };

  const switchToSignInForExistingAccount = () => {
    setDuplicateEmailError(true);
    setTabState('signin');
    setAuthMethodState('email');
    setAuthBanner(null);
  };

  return {
    prefilledEmail,
    tab,
    authMethod,
    isSubmitting,
    magicLinkSent,
    verificationId,
    duplicateEmailError,
    authBanner,
    setTab,
    setAuthMethod,
    resetFlowFlags,
    switchToSignInForExistingAccount,
    setPrefilledEmail,
    setIsSubmitting,
    setMagicLinkSent,
    setVerificationId,
    setDuplicateEmailError,
    setAuthBanner,
  };
}



