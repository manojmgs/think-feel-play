/**
 * Supabase Auth Service
 *
 * All browser auth operations route through Supabase Auth.
 */

import type { User, Session, AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { buildAuthCallbackUrl, buildAuthRecoveryCallbackUrl, rememberPostAuthRedirect } from '@/constants/authRoutes';
import { AuthRole, AuthSubscriptionStatus, type UserProfile } from '../AuthCore';

// ── PIN-derived password ─────────────────────────────────────────────────────

/**
 * Derives a deterministic Supabase-compatible password from email + PIN.
 *
 * Design rationale:
 *   - Parents set only a 4-digit PIN during FTUE (no separate password)
 *   - Supabase requires a password for `signInWithPassword`
 *   - We derive one deterministically so parents can always log in with email + PIN
 *   - A domain-specific salt prevents generic rainbow table attacks on common PINs
 *
 * Security note: Not suitable for financial/medical use.
 * Appropriate for child learning platform where PIN is parental-control UX, not banking auth.
 *
 * @param email  The parent's email (normalised to lowercase)
 * @param pin    The 4-digit PIN entered during FTUE or login
 * @returns      A base64 string used as the Supabase password
 */
export function derivePasswordFromPin(email: string, pin: string): string {
  // Domain salt — change this only if you force-reset all user passwords
  const DOMAIN_SALT = 'pq2026-learning-os-v1';
  return btoa(`${email.trim().toLowerCase()}|${DOMAIN_SALT}|${pin}`);
}

/**
 * Sign in with email + 4-digit PIN (parent-friendly login — no separate password to remember).
 * Derives the Supabase password from the PIN and delegates to `signInWithPassword`.
 */
export async function signInWithEmailAndPin(email: string, pin: string): Promise<User> {
  return signInWithEmail(email, derivePasswordFromPin(email, pin));
}

/**
 * Register (or update) the PIN-derived password on the currently authenticated Supabase user.
 * Called after FTUE PIN setup so subsequent logins can use email + PIN directly.
 *
 * @throws if Supabase `updateUser` fails (e.g., no active session)
 */
export async function setPinDerivedPassword(email: string, pin: string): Promise<void> {
  const password = derivePasswordFromPin(email, pin);
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(`[SupabaseAuthService] setPinDerivedPassword failed: ${error.message}`);
}

// ── Sign-in / Sign-up ─────────────────────────────────────────────────────────

/** Sign in with email and password. */
export async function signInWithEmail(email: string, password: string): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('No user returned from signInWithPassword');
  return data.user;
}

/** Sign up with email, password and display name. */
export async function signUpWithEmail(
  email: string,
  password: string,
  displayName: string,
  skipEmailVerification?: boolean,
): Promise<User> {
  void skipEmailVerification;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { display_name: displayName },
      emailRedirectTo: buildAuthCallbackUrl(),
    },
  });
  if (error) throw error;
  if (isDuplicateEmailSignUpResponse(data)) {
    throw createAuthCodeError(
      'auth/email-already-in-use',
      'This email is already registered. Please sign in instead.',
    );
  }
  if (!data.user) throw new Error('No user returned from signUp');
  return data.user;
}

/** Sign in with Google OAuth (popup redirect). */
export async function signInWithGoogle(): Promise<void> {
  rememberPostAuthRedirect();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: buildAuthCallbackUrl(),
      queryParams: { access_type: 'offline', prompt: 'consent' },
    },
  });
  if (error) throw error;
}

/** Send a password reset email using the current-origin recovery callback. */
export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: buildAuthRecoveryCallbackUrl(),
  });

  if (error) throw error;
}

/** Update the signed-in user's password. */
export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
}

/** Start phone OTP sign-in — returns the phone number used (for confirmation step). */
export async function signInWithPhone(phoneNumber: string): Promise<string | null> {
  try {
    const { error } = await supabase.auth.signInWithOtp({ phone: phoneNumber });
    if (error) {
      console.error('[SupabaseAuthService] Phone sign-in error:', error.message);
      return null;
    }
    return phoneNumber;
  } catch (err) {
    console.error('[SupabaseAuthService] Phone sign-in unexpected error:', err);
    return null;
  }
}

/** Verify the OTP code sent to a phone number. */
export async function verifyPhoneOtp(phone: string, token: string): Promise<User | null> {
  const { data, error } = await supabase.auth.verifyOtp({ phone, token, type: 'sms' });
  if (error) {
    console.error('[SupabaseAuthService] OTP verification failed:', error.message);
    return null;
  }
  return data.user ?? null;
}

/** Sign the current user out. */
export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) console.warn('[SupabaseAuthService] signOut error:', error.message);
}

// ── Session helpers ───────────────────────────────────────────────────────────

/** Get the current session's access token. */
export async function getIdToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

/** Get the current Supabase session. */
export async function getSession(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

/** Resend email OTP / verification. Returns true on success. */
export async function resendEmailVerification(): Promise<boolean> {
  const { data } = await supabase.auth.getSession();
  const email = data.session?.user?.email;
  if (!email) return false;
  const { error } = await supabase.auth.resend({ type: 'signup', email });
  if (error) {
    console.warn('[SupabaseAuthService] resendEmailVerification failed:', error.message);
    return false;
  }
  return true;
}

function isDuplicateEmailSignUpResponse(
  data: { user?: User | null; session?: Session | null } | null | undefined,
): boolean {
  if (!data?.user || data.session) {
    return false;
  }

  const identities = Array.isArray(data.user.identities) ? data.user.identities : null;
  return identities !== null && identities.length === 0;
}

function createAuthCodeError(code: string, message: string): AuthError {
  return {
    name: 'AuthApiError',
    message,
    status: 400,
    code,
  } as AuthError;
}

// ── Profile builder ───────────────────────────────────────────────────────────

/**
 * Convert a Supabase User into the app UserProfile shape.
 */
export function supabaseUserToProfile(user: User): UserProfile {
  const meta = user.user_metadata ?? {};
  return {
    id: user.id,
    emailOrPhone: user.email ?? user.phone ?? undefined,
    displayName: (meta.display_name as string | undefined) ?? (meta.full_name as string | undefined) ?? null,
    photoURL: (meta.avatar_url as string | undefined) ?? null,
    role: AuthRole.Parent,   // default; overridden by user_profiles row
    roles: [AuthRole.Parent],
    activeRole: AuthRole.Parent,
    subscriptionStatus: AuthSubscriptionStatus.Free,
  };
}

/** Whether the current user's email is verified. */
export function isEmailVerified(user: User): boolean {
  return user.email_confirmed_at != null;
}

// ── Auth state listener ───────────────────────────────────────────────────────

/** Subscribe to auth state changes. */
export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void,
): { unsubscribe: () => void } {
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return { unsubscribe: data.subscription.unsubscribe };
}

