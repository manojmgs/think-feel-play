import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { AUTH_MODAL_TEXT } from './auth-modal.constants';
import { createAuthModalActions } from './auth-modal.actions';
import { useAuthModalState } from './useAuthModalState';
import type { AuthTab, UseAuthModalControllerResult } from './auth-modal.types';

interface UseAuthModalControllerParams {
  initialTab?: AuthTab;
  initialEmail?: string;
  onClose: () => void;
}

/**
 * Coordinates auth-modal state and wires provider actions into the UI.
 */
export function useAuthModalController({ initialTab = 'signin', initialEmail = '', onClose }: UseAuthModalControllerParams): UseAuthModalControllerResult {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const state = useAuthModalState({ initialTab, initialEmail });

  const currentPath = `${location.pathname}${location.search}${location.hash}`;
  const actions = createAuthModalActions(
    {
      currentPath,
      tab: state.tab,
      navigate,
      onClose,
      setIsSubmitting: state.setIsSubmitting,
      setMagicLinkSent: state.setMagicLinkSent,
      setVerificationId: state.setVerificationId,
      setPrefilledEmail: state.setPrefilledEmail,
      setAuthMethod: state.setAuthMethod,
      setAuthBanner: state.setAuthBanner,
      verificationId: state.verificationId,
      switchToSignInForExistingAccount: state.switchToSignInForExistingAccount,
    },
    auth,
  );

  return {
    title: AUTH_MODAL_TEXT[state.tab].title,
    description: AUTH_MODAL_TEXT[state.tab].description,
    initialEmail: state.prefilledEmail,
    authBanner: state.authBanner,
    ...state,
    ...actions,
  };
}
