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
  Mail,
  Shield,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/useAuth';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { LOGIN_ROUTE, rememberPostAuthRedirect } from '@/constants/authRoutes';
import { checkExistingCloudProfile, hydrateChildProfilesFromDb, markExistingProfileFlow } from '@/services/storage/cloudProfileService';
import { checkAccountExistsByEmail, normalizeAccountLookupEmail } from '@/services/auth/accountExistenceService';

interface ParentVerificationProps {
  onVerified: (contact: string, fullName?: string) => void;
  onBack?: () => void;
}

type VerificationStep = 'email-input' | 'verification-sent' | 'verified';

const PARENT_EMAIL_VERIFICATION_KEY = 'pequemente_parent_email_for_verification';
const PARENT_PHONE_VERIFICATION_KEY = 'pequemente_parent_phone_for_verification';
const PARENT_CONSENT_KEY = 'pequemente_parent_consent';

export function ParentVerification({ onVerified, onBack }: ParentVerificationProps) {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();
  const [step, setStep] = useState<VerificationStep>('email-input');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fullName, setFullName] = useState('');
  const [emailError, setEmailError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [fullNameError, setFullNameError] = useState('');
   const [isLoading, setIsLoading] = useState(false);
   const [resendCooldown, setResendCooldown] = useState(0);
   const [otpRetryWait, setOtpRetryWait] = useState(0);
   const [otpRetryCount, setOtpRetryCount] = useState(0);
   const [existsModalOpen, setExistsModalOpen] = useState(false);
   // setExistingContact / setExistingSource kept for the legacy modal JSX; new flow redirects instead of showing modal.
   const [existingContact, _setExistingContact] = useState('');
   const [existingSource, _setExistingSource] = useState<string | null>(null);
   void _setExistingContact; void _setExistingSource; void setExistsModalOpen;

  // Access profile sync from hook (reserved for future)
  void usePlayerProfile;
  const navigate = useNavigate();
  const auth = useAuth();
  const [signInLoading, setSignInLoading] = useState(false);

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

    // AUTO-DETECT: Check if verification was already completed (e.g., user clicked email link)
    // This way if user comes back to this component after email verification, it auto-detects success
    // ALSO: If user exists in cloud, redirect to login instead of continuing FTUE
    useEffect(() => {
      const autoDetectVerification = async () => {
        try {
          const { data } = await supabase.auth.getUser();
          const currentUser = data.user;

          // If user is authenticated with confirmed email, check if they have existing profile in cloud
          if (currentUser?.email_confirmed_at && currentUser?.email) {
            console.info('[ParentVerification] Auto-detected verified user, checking for existing profile', {
              email: currentUser.email,
              userId: currentUser.id,
            });

            // Check if this user already has a profile in cloud
            try {
              const cloudProfile = await checkExistingCloudProfile(currentUser.id, currentUser.email);
              if (cloudProfile.found) {
                console.info('[ParentVerification] Auto-detected: User has existing profile in cloud - redirecting to login', {
                  profileId: cloudProfile.profileId,
                });

                void hydrateChildProfilesFromDb();
                // Mark this as a re-entry flow
                markExistingProfileFlow(currentUser.email, cloudProfile.profileId);

                // Redirect to login to sync profile
                toast({
                  title: 'Welcome back!',
                  description: 'Loading your profile from the cloud...',
                  duration: 3000,
                });

                const loginUrl = new URL(LOGIN_ROUTE, window.location.origin);
                loginUrl.searchParams.set('email', currentUser.email);
                loginUrl.searchParams.set('from', 'ftue-verified-reentry');
                setTimeout(() => {
                  navigate(loginUrl.toString(), { replace: true });
                }, 500);
                return;
              }
            } catch (cloudErr) {
              console.warn('[ParentVerification] Cloud check failed, proceeding normally', cloudErr);
            }

            // No existing profile found, proceed normally
            console.info('[ParentVerification] Auto-detected verified user, no existing profile found, calling onVerified');
            setStep('verified');
            feedbackSuccess();
            // Call onVerified callback with email
            onVerified(currentUser.email, currentUser.user_metadata?.display_name as string | undefined);
          }
        } catch (err) {
          console.debug('[ParentVerification] Auto-detection check failed (expected if not authenticated)', err);
        }
      };

      // Only auto-detect if we're still in email-input step
      if (step === 'email-input') {
        autoDetectVerification();
      }
    }, [step, onVerified, feedbackSuccess, navigate]);

   // Remove the duplicate effect below (lines 111-136 were duplicates)

  // Attempt to complete sign-in with email link (if present). Returns true if sign-in completed or user already signed in.
  const attemptCompleteEmailSignIn = async (emailToUse: string) => {
    try {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user;

      console.debug('[ParentVerification] attemptCompleteEmailSignIn checking session', { emailToUse, currentUserEmail: currentUser?.email ?? null });

      if (!emailToUse) {
        console.debug('[ParentVerification] no email available to complete sign-in');
        return false;
      }

      // If current user is already present and email matches, consider signed in
      if (currentUser && currentUser.email === emailToUse && currentUser.email_confirmed_at) {
        console.debug('[ParentVerification] user already signed in with confirmed matching email');
        return true;
      }

      console.debug('[ParentVerification] No confirmed Supabase session present yet');
      return false;
    } catch (err) {
      console.error('[ParentVerification] Error while attempting complete sign-in', err);
      return false;
    }
  };
   const handleSendVerification = async () => {
     // ── Input validation ────────────────────────────────────────────────────────
     if (!fullName.trim()) {
       setFullNameError('Full Name is required for parent verification');
       feedbackError();
       return;
     }

     if (!email.trim() && !phone.trim()) {
       setEmailError('Email or Phone is required for parent verification');
       setPhoneError('Email or Phone is required for parent verification');
       feedbackError();
       return;
     }

     if (email.trim() && !validateEmail(email)) {
       setEmailError('Please enter a valid email address');
       feedbackError();
       return;
     }

     if (phone.trim() && !validatePhone(phone)) {
       setPhoneError('Please enter a valid phone number');
       feedbackError();
       return;
     }

     if (otpRetryWait > 0) {
       setEmailError(`Too many verification attempts. Please wait ${otpRetryWait}s before retrying.`);
       feedbackError();
       return;
     }

     setEmailError('');
     setPhoneError('');
     setFullNameError('');
     setIsLoading(true);

     // Check whether this email already belongs to an existing account.
     // Prefer the Supabase RPC so local Vite dev and deployed environments behave identically.
     let lookupSource: 'invalid' | 'rpc' | 'serverless' | 'consent-fallback' | 'unavailable' | null = null;

     if (email.trim()) {
       try {
         const normalizedEmail = normalizeAccountLookupEmail(email);
         const existsResult = await checkAccountExistsByEmail(normalizedEmail);
         lookupSource = existsResult.source;
         console.info('[ParentVerification] Existing-account lookup result', existsResult);
         if (existsResult.exists) {
           console.info('[ParentVerification] Email already registered → redirecting to login', {
             email: normalizedEmail,
             source: existsResult.source,
           });
           setIsLoading(false);
           feedbackSuccess();
           rememberPostAuthRedirect('/ftue');
           toast({
             title: 'Welcome back! 👋',
             description: 'This email is already registered. Please sign in to continue.',
             duration: 4000,
           });
           // Redirect to login with email prefilled so user just enters password / uses Google
           const loginUrl = `${LOGIN_ROUTE}?email=${encodeURIComponent(normalizedEmail)}&from=ftue-existing-user`;
           navigate(loginUrl, { replace: true });
           return;
         }
       } catch (existsErr) {
          console.warn('[ParentVerification] Existing-account lookup failed, proceeding with OTP flow', existsErr);
       }
     }

     // ── New user path: send OTP / magic-link ─────────────────────────────────────
     feedbackClick();

     try {

       if (email.trim()) {
         const { error } = await supabase.auth.signInWithOtp({
           email,
           options: {
             emailRedirectTo: `${window.location.origin}/verify-parent?email=${encodeURIComponent(email)}`,
             shouldCreateUser: true,
             data: { display_name: fullName.trim() || undefined, role: 'parent' },
           },
         });

         if (error) {
           // Handle OTP rate limit errors
           const errorMsg = error.message?.toLowerCase() || '';
           if (errorMsg.includes('rate') || errorMsg.includes('limit') || errorMsg.includes('too many')) {
             console.warn('[ParentVerification] OTP rate limit hit', error);
              if (lookupSource === 'unavailable') {
                const normalizedEmail = normalizeAccountLookupEmail(email);
                setIsLoading(false);
                feedbackSuccess();
                rememberPostAuthRedirect('/ftue');
                toast({
                  title: 'Let’s sign in instead',
                  description: 'We could not verify this email automatically and email sending is temporarily limited. Please sign in to continue.',
                  duration: 5000,
                });
                navigate(`${LOGIN_ROUTE}?email=${encodeURIComponent(normalizedEmail)}&from=ftue-rate-limit-fallback`, { replace: true });
                return;
              }
             const newRetryCount = otpRetryCount + 1;
             const waitSeconds = Math.min(300, Math.pow(2, newRetryCount) * 5); // Exponential backoff: 10s, 20s, 40s, ... max 5min
             setOtpRetryCount(newRetryCount);
             setOtpRetryWait(waitSeconds);
             setEmailError(`Too many verification attempts. Please wait ${waitSeconds} seconds, then try again.`);
             feedbackError();
           } else {
             // Other error
             console.error('[ParentVerification] OTP send error:', error);
             setEmailError(error.message || 'Failed to send verification email. Please try again.');
             feedbackError();
           }
           return;
         }

         // Reset retry count on success
         setOtpRetryCount(0);
         setOtpRetryWait(0);

         // Store contact for verification completion
          browserStorage.setItem(PARENT_EMAIL_VERIFICATION_KEY, email);
       }

       if (phone.trim()) {
         // Store phone in localStorage for later use during auth flow
          browserStorage.setItem(PARENT_PHONE_VERIFICATION_KEY, phone);
          browserStorage.setItem(PARENT_CONSENT_KEY, JSON.stringify({
           fullName,
           phone,
           createdAt: new Date().toISOString(),
         }));
       }

       // Set resend cooldown (60 seconds) after successful send
       setResendCooldown(60);
       setStep('verification-sent');
     } catch (err) {
       console.error('[ParentVerification] Error sending verification', err);
       feedbackError();
     } finally {
       setIsLoading(false);
     }
  };

   // Handle modal action: user chose to sign in
   const handleModalSignIn = async () => {
     // Try to sign in with Google via popup. If popup is blocked or fails, fall back to redirect to login page.
     setExistsModalOpen(false);
     setSignInLoading(true);
     // Remember to return to FTUE after auth completes (whether popup or redirect)
     rememberPostAuthRedirect('/ftue');
     try {
       // Detect mobile user agent to prefer redirect (popups are unreliable on mobile)
       const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

       if (!isMobile && auth && typeof auth.signInWithGoogle === 'function') {
         try {
           await auth.signInWithGoogle();

          // Successful sign-in — trigger verification flow completion
          setSignInLoading(false);
          toast({ title: 'Signed in', description: 'Welcome back — linking consent...' });
          feedbackSuccess();
          // call onVerified with the contact and fullName
          const contact = email.trim() || phone.trim();
          const nameToPass = fullName.trim() || undefined;
          setTimeout(() => onVerified(contact, nameToPass), 300);
          return;
        } catch (err) {
          console.warn('[ParentVerification] popup signInWithGoogle failed, falling back to redirect', err);
          // fallback to redirect
        }
      }
    } catch (err) {
      console.warn('[ParentVerification] auth.signInWithGoogle not available or failed', err);
     }

     // Fallback: Remember to return to FTUE after login, then navigate to /login with prefilled query params
    const qp = new URLSearchParams();
    if (email.trim()) qp.set('email', email.trim());
    if (phone.trim()) qp.set('phone', phone.trim());
    setSignInLoading(false);
    navigate(`${LOGIN_ROUTE}?${qp.toString()}`);
  };

  const handleModalUseDifferent = () => {
    setExistsModalOpen(false);
    setIsLoading(false);
  };

  const handleCheckVerification = async () => {
    feedbackClick();
    setIsLoading(true);

    try {
      // Try to complete sign-in if this is an email flow and link is present
      const storedContact = browserStorage.getItem(PARENT_EMAIL_VERIFICATION_KEY) || email || phone;
      const signedInOk = await attemptCompleteEmailSignIn(storedContact as string);
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user;

      // If sign-in completed or auth indicates verified, treat as verified
      if (signedInOk || Boolean(currentUser?.email_confirmed_at)) {
        setStep('verified');
        feedbackSuccess();
        console.info('[ParentVerification] Verification completed, calling onVerified with', storedContact);
      } else {
        // In emulator/dev mode, show helpful message about using Skip button
        const isEmulator = import.meta.env.VITE_LOCAL_AUTH_TEST_MODE === 'true';
        if (isEmulator) {
          console.info('[ParentVerification] In local auth mode - use Skip or complete the Supabase magic link flow');
          setEmailError('Using local auth mode? Complete the Supabase magic link from your inbox or use the Skip button below.');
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

      {/* Exists modal (inline) */}
      {existsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-bold mb-2">Looks like you've been here before</h3>
            <p className="text-sm text-muted-foreground mb-4">The contact <strong>{existingContact}</strong> is already registered{existingSource?` (source: ${existingSource})`:''}.</p>
            <div className="flex gap-3">
              <Button onClick={handleModalSignIn} className="flex-1" disabled={signInLoading}>
                {signInLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                Sign in
              </Button>
               <Button variant="outline" onClick={handleModalUseDifferent} className="flex-1">Use different contact</Button>
             </div>
          </div>
        </div>
      )}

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
                  Full Name (required)
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      setFullNameError('');
                    }}
                    placeholder="John Doe"
                    className={`pl-10 h-12 ${fullNameError ? 'border-red-500' : ''}`}
                  />
                </div>
                {fullNameError && (
                  <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {fullNameError}
                  </p>
                )}
              </div>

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
               {/* Show error if OTP send failed */}
               {emailError && (
                 <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-700">
                   <AlertCircle className="w-4 h-4 inline mr-2" />
                   {emailError}
                 </div>
               )}

               <Button
                 onClick={handleCheckVerification}
                 disabled={isLoading || otpRetryWait > 0}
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

               {/* Resend button - disabled during rate limit backoff */}
               <Button
                 onClick={handleSendVerification}
                 disabled={isLoading || resendCooldown > 0 || otpRetryWait > 0}
                 variant="outline"
                 size="lg"
                 className="w-full h-12 text-sm font-bold rounded-xl"
               >
                 {isLoading ? (
                   <Loader2 className="w-4 h-4 animate-spin mr-2" />
                 ) : (
                   <Mail className="w-4 h-4 mr-2" />
                 )}
                 {otpRetryWait > 0 
                   ? `Try again in ${otpRetryWait}s` 
                   : resendCooldown > 0 
                     ? `Resend in ${resendCooldown}s`
                     : 'Resend Email'}
               </Button>

              {/* Skip verification for LOCAL emulator testing only (never in prod/demo). */}
              {import.meta.env.VITE_LOCAL_AUTH_TEST_MODE === 'true' && (
                <>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
                    <p className="font-semibold mb-1">🔧 Using the local auth emulator?</p>
                    <p>
                      Open{' '}
                      <a
                        href="http://127.0.0.1:4000/auth"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                      >
                        Local Auth Emulator UI
                      </a>{' '}
                      to find the sign-in link, or use Skip below.
                    </p>
                  </div>
                  <Button
                    onClick={async () => {
                      setIsLoading(true);
                      try {
                        const emailToSave = email.trim();
                        const nameToSave = fullName.trim();

                        if (emailToSave) {
                          const consentData = {
                            email: emailToSave,
                            displayName: nameToSave || undefined,
                            role: 'parent',
                            userType: 'parent-admin',
                            acceptedAt: new Date().toISOString(),
                            supabase_uid: '',
                            consent: {
                              learningAnalytics: true,
                              weeklyReports: false,
                              schoolSharing: false,
                              futureAIFeatures: false,
                              isParentGuardian: true,
                            },
                          };
                          browserStorage.setItem(PARENT_CONSENT_KEY, JSON.stringify(consentData));
                        }

                        const { data, error } = await supabase.auth.signInAnonymously();
                        if (error) {
                          throw error;
                        }

                        // Directly call onVerified with the email/phone used and fullName
                        const contact = email.trim() || phone.trim();
                        const nameToPass = fullName.trim() || undefined;
                        onVerified(contact, nameToPass);
                        void data;
                      } catch (err) {
                        console.error('[ParentVerification] Error during emulator skip', err);
                        feedbackError();
                      } finally {
                        setIsLoading(false);
                      }
                    }}
                    size="lg"
                    className="w-full h-14 text-lg font-bold rounded-xl"
                  >
                    {isLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : (
                      <CheckCircle className="w-5 h-5 mr-2" />
                    )}
                    Skip Verification
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

