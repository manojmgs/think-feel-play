/**
 * ParentVerification - Email Verification for Parents
 *
 * COPPA/GDPR Compliance: Verifiable parental consent
 *
 * Features:
 * - Email input with validation
 * - Firebase email verification (OTP or link)
 * - Verification status check
 * - Resend verification option
 *
 * This MUST complete before any child data collection
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Shield, CheckCircle, AlertCircle,
  RefreshCw, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { ApiClient } from '@/services/api/ApiClient';

interface ParentVerificationProps {
  onVerified: (contact: string) => void;
  onBack?: () => void;
}

type VerificationStep = 'email-input' | 'verification-sent' | 'verified';

export function ParentVerification({ onVerified, onBack }: ParentVerificationProps) {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();
  const [step, setStep] = useState<VerificationStep>('email-input');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Access profile sync from hook
  const { syncProfilesWithServer } = usePlayerProfile();

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Simple phone validation (E.164-lite) - allow numbers, spaces, +, -, ()
  const validatePhone = (p: string): boolean => {
    if (!p) return false;
    const cleaned = p.replace(/[\s()-]/g, '');
    const phoneRegex = /^\+?[0-9]{6,15}$/; // basic international format
    return phoneRegex.test(cleaned);
  };

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  // Attempt to complete sign-in with email link (if present). Returns true if sign-in completed or user already signed in.
  const attemptCompleteEmailSignIn = async (emailToUse: string) => {
    try {
      const { getAuth, isSignInWithEmailLink, signInWithEmailLink } = await import('firebase/auth');
      const auth = getAuth();
      const link = window.location.href;

      console.debug('[ParentVerification] attemptCompleteEmailSignIn checking link', { link, emailToUse });

      if (!emailToUse) {
        console.debug('[ParentVerification] no email available to complete sign-in');
        return false;
      }

      // If current user is already present and email matches, consider signed in
      if (auth.currentUser && auth.currentUser.email === emailToUse) {
        console.debug('[ParentVerification] user already signed in with matching email');
        return true;
      }

      // Check if the current URL is an email sign-in link
      if (typeof isSignInWithEmailLink === 'function' && isSignInWithEmailLink(auth, link)) {
        try {
          console.debug('[ParentVerification] Detected email sign-in link - attempting signInWithEmailLink');
          await signInWithEmailLink(auth, emailToUse, link);
          console.info('[ParentVerification] signInWithEmailLink succeeded');
          return true;
        } catch (err) {
          console.error('[ParentVerification] signInWithEmailLink failed', err);
          return false;
        }
      }

      // As a fallback, check verification flag
      if (auth.currentUser && auth.currentUser.emailVerified) {
        console.debug('[ParentVerification] auth.currentUser.emailVerified is true');
        return true;
      }

      console.debug('[ParentVerification] No sign-in link present and user not signed in');
      return false;
    } catch (err) {
      console.error('[ParentVerification] Error while attempting complete sign-in', err);
      return false;
    }
  };

  const handleSendVerification = async () => {
    // Email is required for Parent FTUE
    if (!email.trim()) {
      setEmailError('Email is required for parent verification');
      feedbackError();
      return;
    }

    // Validate email format
    if (!validateEmail(email)) {
      setEmailError('Please enter a valid email address');
      feedbackError();
      return;
    }

    setEmailError('');
    setIsLoading(true);
    feedbackClick();

    try {
      // Firebase email verification
      const { getAuth, sendSignInLinkToEmail } = await import('firebase/auth');
      const auth = getAuth();

      const actionCodeSettings = {
        url: `${window.location.origin}/verify-parent?email=${encodeURIComponent(email)}`,
        handleCodeInApp: true,
      };

      await sendSignInLinkToEmail(auth, email, actionCodeSettings);

      // Store contact for verification completion
      localStorage.setItem('pequemente_parent_email_for_verification', email);

      setStep('verification-sent');
      setResendCooldown(60); // 60 second cooldown
      feedbackSuccess();
      console.info('[ParentVerification] Sent verification link to email', email);
    } catch (error: unknown) {
      console.error('Error sending verification:', error);
      setEmailError('Failed to send verification email. Please try again.');
      feedbackError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (resendCooldown > 0) return;

    feedbackClick();
    setIsLoading(true);

    try {
      // Resend verification email (only applicable if email is present)
      const { getAuth, sendSignInLinkToEmail } = await import('firebase/auth');
      const auth = getAuth();

      const actionCodeSettings = {
        url: `${window.location.origin}/verify-parent?email=${encodeURIComponent(email)}`,
        handleCodeInApp: true,
      };

      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      setResendCooldown(60);
      feedbackSuccess();
      console.info('[ParentVerification] Resent verification email', email);
    } catch (error) {
      console.error('Error resending verification:', error);
      feedbackError();
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckVerification = async () => {
    feedbackClick();
    setIsLoading(true);

    try {
      const { getAuth } = await import('firebase/auth');
      const auth = getAuth();

      // Try to complete sign-in if this is an email flow and link is present
      const storedContact = localStorage.getItem('pequemente_parent_email_for_verification') || email || phone;
      const signedInOk = await attemptCompleteEmailSignIn(storedContact as string);

      // If sign-in completed or auth indicates verified, treat as verified
      if (signedInOk || (auth.currentUser && auth.currentUser.emailVerified)) {
        setStep('verified');
        feedbackSuccess();
        console.info('[ParentVerification] Verification completed, calling onVerified with', storedContact);

        // Attempt immediate backend user creation / profile sync (best-effort)
        try {
          console.info('[ParentVerification] Triggering ApiClient.users.getMe to create/refresh server user');
          const meResp = await ApiClient.users.getMe();
          console.info('[ParentVerification] ApiClient.users.getMe result', meResp);
        } catch (err) {
          console.warn('[ParentVerification] ApiClient.users.getMe failed', err);
        }

        try {
          if (typeof syncProfilesWithServer === 'function') {
            console.info('[ParentVerification] Triggering syncProfilesWithServer (force:true)');
            void syncProfilesWithServer({ force: true }).then((r) => console.info('[ParentVerification] syncProfilesWithServer result', r));
          } else {
            console.debug('[ParentVerification] syncProfilesWithServer not available from hook');
          }
        } catch (err) {
          console.warn('[ParentVerification] syncProfilesWithServer threw', err);
        }

        // Delay a bit so UI shows the success state
        setTimeout(() => onVerified(storedContact as string), 800);
      } else {
        // In emulator/dev mode, show helpful message about using Skip button
        const isEmulator = import.meta.env.VITE_FIREBASE_USE_EMULATOR === 'true';
        if (isEmulator) {
          console.info('[ParentVerification] In emulator mode - use Skip button or open the sign-in link from Firebase Emulator UI');
          setEmailError('Using emulator? Open the sign-in link from Firebase Emulator UI (http://127.0.0.1:4000/auth) or use the Skip button below.');
        } else {
          setEmailError('Please click the verification link in your email first, then try again.');
        }
        console.warn('[ParentVerification] Verification check failed - not verified yet');
        feedbackError();
      }
    } catch (error) {
      console.error('Error checking verification:', error);
      feedbackError();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 safe-area-inset">
      <AnimatePresence mode="wait">
        {step === 'email-input' && (
          <motion.div
            key="email-input"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md"
          >
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-10 h-10 text-primary" />
              </div>
              <h1 className="text-2xl font-black text-foreground mb-2">
                Parent Verification
              </h1>
              <p className="text-muted-foreground">
                To protect your child's privacy, we need to verify you're a parent or guardian.
              </p>
            </div>

            {/* Privacy Note */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-800 flex items-start gap-2">
                <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Why we need this:</strong> We comply with US COPPA, EU GDPR, and UK Age Appropriate Design Code (Children's Code) to protect children's privacy. Parental consent is required before collecting any data from children under 13 (US) or 16 (EU/UK).
                </span>
              </p>
            </div>

            {/* Contact Inputs: Email OR Phone */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Parent/Guardian Email (required)
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailError('');
                    }}
                    placeholder="parent@example.com"
                    className={`pl-10 h-12 ${emailError ? 'border-red-500' : ''}`}
                  />
                </div>
                {emailError && (
                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {emailError}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Parent/Guardian Phone (optional)
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setPhoneError('');
                    }}
                    placeholder="+441234567890"
                    className={`pl-10 h-12 ${phoneError ? 'border-red-500' : ''}`}
                  />
                </div>
                {phoneError && (
                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {phoneError}
                  </p>
                )}
              </div>

              <Button
                onClick={handleSendVerification}
                disabled={isLoading}
                size="lg"
                className="w-full h-14 text-lg font-bold rounded-xl"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <Mail className="w-5 h-5 mr-2" />
                )}
                Send Verification
              </Button>
            </div>

            {/* Back button */}
            {onBack && (
              <button
                onClick={onBack}
                className="block mx-auto mt-6 text-sm text-muted-foreground hover:text-foreground"
              >
                ← Back
              </button>
            )}
          </motion.div>
        )}

        {step === 'verification-sent' && (
          <motion.div
            key="verification-sent"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-md text-center"
          >
            {/* Header */}
            <div className="mb-8">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 mx-auto bg-amber-100 rounded-full flex items-center justify-center mb-4"
              >
                <Mail className="w-10 h-10 text-amber-600" />
              </motion.div>
              <h1 className="text-2xl font-black text-foreground mb-2">
                Check Your Email
              </h1>
              <p className="text-muted-foreground">
                We sent a verification link to:
              </p>
              <p className="font-bold text-foreground mt-1">{email}</p>
            </div>

            {/* Instructions */}
            <div className="bg-muted rounded-xl p-4 mb-6 text-left">
              <p className="text-sm text-muted-foreground mb-3">
                <strong>Next steps:</strong>
              </p>
              <ol className="text-sm text-muted-foreground space-y-2">
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">1</span>
                  Open the email from pequeMente
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">2</span>
                  Click the verification link
                </li>
                <li className="flex items-start gap-2">
                  <span className="bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">3</span>
                  Return here and click "I've Verified"
                </li>
              </ol>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button
                onClick={handleCheckVerification}
                disabled={isLoading}
                size="lg"
                className="w-full h-14 text-lg font-bold rounded-xl"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                ) : (
                  <CheckCircle className="w-5 h-5 mr-2" />
                )}
                I've Verified My Email
              </Button>

              {/* Skip verification for local testing with emulator - show prominently */}
              {(import.meta.env.DEV || import.meta.env.VITE_FIREBASE_USE_EMULATOR === 'true') && (
                <>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                    <p className="font-semibold mb-1">🔧 Using Firebase Emulator?</p>
                    <p>Open <a href="http://127.0.0.1:4000/auth" target="_blank" rel="noopener noreferrer" className="underline">Firebase Emulator UI</a> to find the sign-in link, or use Skip below.</p>
                  </div>
                  <Button
                    onClick={async () => {
                      setIsLoading(true);
                      try {
                        // Sign in anonymously to get a valid Firebase session
                        const { getAuth, signInAnonymously } = await import('firebase/auth');
                        const auth = getAuth();
                        const result = await signInAnonymously(auth);
                        console.info('[ParentVerification] Anonymous sign-in for emulator mode, uid:', result.user.uid);

                        feedbackSuccess();
                        setStep('verified');
                        console.info('[ParentVerification] Skipped verification with anonymous auth (emulator mode)');
                        setTimeout(() => onVerified(email), 1000);
                      } catch (err) {
                        console.error('[ParentVerification] Failed to sign in anonymously:', err);
                        // Fallback: proceed without auth (local-only)
                        feedbackSuccess();
                        setStep('verified');
                        setTimeout(() => onVerified(email), 1000);
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    disabled={isLoading}
                    variant="outline"
                    className="w-full border-amber-400 text-amber-700 hover:bg-amber-50"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : null}
                    🔧 Skip Verification (Emulator Only)
                  </Button>
                </>
              )}

              <Button
                onClick={handleResendVerification}
                disabled={resendCooldown > 0 || isLoading}
                variant="outline"
                className="w-full"
              >
                {resendCooldown > 0 ? (
                  `Resend in ${resendCooldown}s`
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Resend Verification Email
                  </>
                )}
              </Button>

              <button
                onClick={() => setStep('email-input')}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Use a different email
              </button>
            </div>
          </motion.div>
        )}

        {step === 'verified' && (
          <motion.div
            key="verified"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md text-center"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-24 h-24 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6"
            >
              <CheckCircle className="w-12 h-12 text-green-600" />
            </motion.div>

            <h1 className="text-2xl font-black text-foreground mb-2">
              Email Verified! ✓
            </h1>
            <p className="text-muted-foreground mb-6">
              Thank you for verifying your email. You can now set up your child's account.
            </p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <p className="text-sm text-muted-foreground">
                Continuing to privacy policy...
              </p>
              <Loader2 className="w-5 h-5 animate-spin mx-auto mt-2 text-primary" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default ParentVerification;
