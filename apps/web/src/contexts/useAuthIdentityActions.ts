import { useCallback } from 'react';
import { resendEmailVerification } from './auth/SupabaseAuthService';
import type { AuthContextType } from './AuthCore';
import type { UseAuthActionsParams } from './useAuthActions';
import {
  loginAdminUser,
  logoutUser,
  requestServerVerificationLink,
  signInWithEmailUser,
  signInWithEmailAndPinUser,
  signInWithGoogleUser,
  signInWithPhoneUser,
  signUpWithEmailUser,
} from './auth/authActionService';

/**
 * Build identity and verification actions for the auth context.
 */
export function useAuthIdentityActions(
  params: UseAuthActionsParams,
): Pick<
  AuthContextType,
  | 'loginAdmin'
  | 'logout'
  | 'signInWithEmail'
  | 'signInWithEmailAndPin'
  | 'signUpWithEmail'
  | 'signInWithGoogle'
  | 'signInWithPhone'
  | 'resendClientVerification'
  | 'requestServerVerification'
> {
  const { setUser, setSupabaseUser, setIsOfflineSession } = params;

  const loginAdmin = useCallback(
    (username: string) => loginAdminUser(username, setUser),
    [setUser],
  );
  const logout = useCallback(
    () => logoutUser({ setUser, setSupabaseUser, setIsOfflineSession }),
    [setSupabaseUser, setIsOfflineSession, setUser],
  );
  const signInWithEmail = useCallback(
    (email: string, password: string) => signInWithEmailUser(email, password, setUser),
    [setUser],
  );
  const signInWithEmailAndPin = useCallback(
    (email: string, pin: string) => signInWithEmailAndPinUser(email, pin, setUser),
    [setUser],
  );
  const signUpWithEmail = useCallback(
    (email: string, password: string, displayName: string, skipEmailVerification?: boolean) =>
      signUpWithEmailUser(email, password, displayName, setUser, skipEmailVerification),
    [setUser],
  );
  const signInWithGoogle = useCallback(
    () => signInWithGoogleUser(setUser),
    [setUser],
  );
  const signInWithPhone = useCallback(
    (phoneNumber: string) => signInWithPhoneUser(phoneNumber),
    [],
  );
  const resendClientVerification = useCallback(
    () => resendEmailVerification(),
    [],
  );
  const requestServerVerification = useCallback(
    (email?: string) => requestServerVerificationLink(email),
    [],
  );

  return {
    loginAdmin,
    logout,
    signInWithEmail,
    signInWithEmailAndPin,
    signUpWithEmail,
    signInWithGoogle,
    signInWithPhone,
    resendClientVerification,
    requestServerVerification,
  };
}

