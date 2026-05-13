/**
 * Firebase Auth Service
 *
 * Handles all Firebase authentication operations
 * Extracted from AuthContext for better separation of concerns
 */

import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  updateProfile,
  sendEmailVerification,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  User as FirebaseUser
} from 'firebase/auth';
import { auth } from '@/config/firebase';
import {
  AuthRole,
  AuthSubscriptionStatus,
  AuthUserType,
  type UserProfile,
} from '../AuthCore';

const googleProvider = new GoogleAuthProvider();

/**
 * Sign in with email and password
 */
export async function signInWithEmail(email: string, password: string): Promise<FirebaseUser> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

/**
 * Sign up with email and password
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
  skipEmailVerification?: boolean
): Promise<FirebaseUser> {
  const result = await createUserWithEmailAndPassword(auth, email, password);

  // Update display name
  await updateProfile(result.user, { displayName });

  // Send verification email (skip for demo accounts)
  if (!skipEmailVerification) {
    try {
      await sendEmailVerification(result.user);
    } catch (e) {
      console.warn('[FirebaseAuthService] sendEmailVerification failed', e);
    }
  }

  return result.user;
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle(): Promise<FirebaseUser> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

/**
 * Sign in with phone number
 */
export async function signInWithPhone(phoneNumber: string): Promise<string | null> {
  try {
    const recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved
      },
    });

    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
    (window as unknown as { confirmationResult?: unknown }).confirmationResult = confirmationResult;

    return confirmationResult.verificationId;
  } catch (error) {
    console.error('[FirebaseAuthService] Phone sign in error:', error);
    return null;
  }
}

/**
 * Sign out
 */
export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

/**
 * Resend email verification
 */
export async function resendEmailVerification(): Promise<boolean> {
  try {
    const current = auth.currentUser;
    if (!current) return false;
    await sendEmailVerification(current);
    return true;
  } catch (e) {
    console.warn('[FirebaseAuthService] resendEmailVerification failed', e);
    return false;
  }
}

/**
 * Convert Firebase user to UserProfile
 */
export function firebaseUserToProfile(fbUser: FirebaseUser): UserProfile {
  return {
    id: fbUser.uid,
    firebaseUid: fbUser.uid,
    emailOrPhone: fbUser.email || fbUser.phoneNumber || undefined,
    displayName: fbUser.displayName,
    photoURL: fbUser.photoURL,
    role: AuthRole.FreePlayer,
    userType: AuthUserType.Player,
    subscriptionStatus: AuthSubscriptionStatus.Inactive,
  };
}

/**
 * Get current Firebase ID token
 */
export async function getIdToken(): Promise<string | null> {
  try {
    const user = auth.currentUser;
    if (user) {
      return await user.getIdToken();
    }
    return null;
  } catch (error) {
    console.error('[FirebaseAuthService] Failed to get ID token:', error);
    return null;
  }
}

