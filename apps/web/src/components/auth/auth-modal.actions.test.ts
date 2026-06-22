// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { createAuthModalActions } from './auth-modal.actions';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('createAuthModalActions', () => {
  it('routes onboarding to the FTUE flow', () => {
    const navigate = vi.fn();
    const setIsSubmitting = vi.fn();
    const setMagicLinkSent = vi.fn();
    const setVerificationId = vi.fn();
    const setPrefilledEmail = vi.fn();
    const setAuthMethod = vi.fn();
    const setAuthBanner = vi.fn();
    const switchToSignInForExistingAccount = vi.fn();

    const actions = createAuthModalActions(
      {
        currentPath: '/login',
        tab: 'signin',
        navigate,
        onClose: vi.fn(),
        setIsSubmitting,
        setMagicLinkSent,
        setVerificationId,
        setPrefilledEmail,
        setAuthMethod,
        setAuthBanner,
        verificationId: null,
        switchToSignInForExistingAccount,
      },
      {
        signInWithEmail: vi.fn(),
        signInWithEmailAndPin: vi.fn(),
        signUpWithEmail: vi.fn(),
        signInWithGoogle: vi.fn(),
        signInWithPhone: vi.fn(),
      },
    );

    actions.handleStartOnboarding();

    expect(setAuthBanner).toHaveBeenCalledWith(null);
    expect(navigate).toHaveBeenCalledWith('/ftue', { replace: true });
  });
});
