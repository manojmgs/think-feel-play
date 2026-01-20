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
  RefreshCw, ArrowRight, Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';

interface ParentVerificationProps {
  onVerified: (email: string) => void;
  onBack?: () => void;
}

type VerificationStep = 'email-input' | 'verification-sent' | 'verified';

export function ParentVerification({ onVerified, onBack }: ParentVerificationProps) {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();
  const [step, setStep] = useState<VerificationStep>('email-input');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Email validation
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  // Cooldown timer for resend
  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendCooldown]);

  const handleSendVerification = async () => {
    // Validate email
    if (!email.trim()) {
      setEmailError('Please enter your email address');
      feedbackError();
      return;
    }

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
      // In production, use Firebase Auth sendSignInLinkToEmail or custom OTP
      const { getAuth, sendSignInLinkToEmail } = await import('firebase/auth');
      const auth = getAuth();

      const actionCodeSettings = {
        url: `${window.location.origin}/verify-parent?email=${encodeURIComponent(email)}`,
        handleCodeInApp: true,
      };

      await sendSignInLinkToEmail(auth, email, actionCodeSettings);

      // Store email for verification completion
      localStorage.setItem('pequemente_parent_email_for_verification', email);

      setStep('verification-sent');
      setResendCooldown(60); // 60 second cooldown
      feedbackSuccess();
    } catch (error: unknown) {
      console.error('Error sending verification:', error);

      // For demo/development, simulate success
      if (process.env.NODE_ENV === 'development') {
        console.log('DEV MODE: Simulating email verification sent');
        localStorage.setItem('pequemente_parent_email_for_verification', email);
        setStep('verification-sent');
        setResendCooldown(60);
        feedbackSuccess();
        return;
      }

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
      // Resend verification email
      const { getAuth, sendSignInLinkToEmail } = await import('firebase/auth');
      const auth = getAuth();

      const actionCodeSettings = {
        url: `${window.location.origin}/verify-parent?email=${encodeURIComponent(email)}`,
        handleCodeInApp: true,
      };

      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      setResendCooldown(60);
      feedbackSuccess();
    } catch (error) {
      console.error('Error resending verification:', error);

      // For demo, simulate success
      if (process.env.NODE_ENV === 'development') {
        setResendCooldown(60);
        feedbackSuccess();
        return;
      }

      feedbackError();
    } finally {
      setIsLoading(false);
    }
  };

  // For demo: Skip verification button (development only)
  const handleDevSkipVerification = () => {
    feedbackSuccess();
    setStep('verified');
    setTimeout(() => onVerified(email || 'demo@example.com'), 1000);
  };

  const handleCheckVerification = async () => {
    feedbackClick();
    setIsLoading(true);

    try {
      // In production, check if user clicked the email link
      // For now, simulate verification check
      const { getAuth } = await import('firebase/auth');
      const auth = getAuth();

      if (auth.currentUser?.emailVerified) {
        setStep('verified');
        feedbackSuccess();
        setTimeout(() => onVerified(email), 1500);
      } else {
        // For demo, allow manual verification
        if (process.env.NODE_ENV === 'development') {
          setStep('verified');
          feedbackSuccess();
          setTimeout(() => onVerified(email), 1500);
          return;
        }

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
                  <strong>Why we need this:</strong> US COPPA law and international privacy regulations
                  require us to obtain verifiable parental consent before collecting any data from children.
                </span>
              </p>
            </div>

            {/* Email Input */}
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Parent/Guardian Email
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
                Send Verification Email
              </Button>

              {/* Dev skip button */}
              {process.env.NODE_ENV === 'development' && (
                <button
                  onClick={handleDevSkipVerification}
                  className="w-full text-xs text-muted-foreground hover:text-foreground underline mt-2"
                >
                  [DEV] Skip verification
                </button>
              )}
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
