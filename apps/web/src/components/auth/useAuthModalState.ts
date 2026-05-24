import { useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { DEFAULT_SIGN_IN_METHOD, EMAIL_FIRST_SIGN_IN_METHOD } from './auth-modal.constants';
import type { AuthTab, SignInMethod } from './auth-modal.types';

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
  setTab: (tab: AuthTab) => void;
  setAuthMethod: (method: SignInMethod) => void;
  resetFlowFlags: () => void;
  switchToSignInForExistingAccount: () => void;
  setPrefilledEmail: Dispatch<SetStateAction<string>>;
  setIsSubmitting: Dispatch<SetStateAction<boolean>>;
  setMagicLinkSent: Dispatch<SetStateAction<boolean>>;
  setVerificationId: Dispatch<SetStateAction<string | null>>;
  setDuplicateEmailError: Dispatch<SetStateAction<boolean>>;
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

  const resetFlowFlags = () => {
    setDuplicateEmailError(false);
    setMagicLinkSent(false);
    setVerificationId(null);
  };

  const setTab = (nextTab: AuthTab) => {
    setTabState(nextTab);
    setDuplicateEmailError(false);
  };

  const setAuthMethod = (method: SignInMethod) => {
    setAuthMethodState(method);
    setMagicLinkSent(false);
  };

  const switchToSignInForExistingAccount = () => {
    setDuplicateEmailError(true);
    setTabState('signin');
    setAuthMethodState('email');
  };

  return {
    prefilledEmail,
    tab,
    authMethod,
    isSubmitting,
    magicLinkSent,
    verificationId,
    duplicateEmailError,
    setTab,
    setAuthMethod,
    resetFlowFlags,
    switchToSignInForExistingAccount,
    setPrefilledEmail,
    setIsSubmitting,
    setMagicLinkSent,
    setVerificationId,
    setDuplicateEmailError,
  };
}



