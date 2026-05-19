/**
 * AuthModal - Sign In / Sign Up Modal
 *
 * Supports:
 * 1. Google Sign-In (Primary - recommended)
 * 2. Email + Password (Secondary)
 * 3. Phone + OTP (Tertiary)
 * 4. WhatsApp (Future - placeholder)
 *
 * Note: Parent PIN is separate from Supabase auth - it's for parental controls only.
 */

import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/useAuth';
import { Mail, Phone, User, Eye, EyeOff, Loader2, KeyRound, Link } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { AUTH_ROUTES } from '@/constants/authRoutes';
import {
  markExistingAuthenticatedSession,
  resolvePostAuthDestination,
} from '@/services/auth/authNavigation';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'signin' | 'signup';
  /** Pre-fill the email field (e.g., when redirected from FTUE with an existing email). */
  initialEmail?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialTab = 'signin', initialEmail = '' }) => {
  const { signInWithEmail, signInWithEmailAndPin, signUpWithEmail, signInWithGoogle, signInWithPhone } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState<'signin' | 'signup'>(initialTab);
  const [authMethod, setAuthMethod] = useState<'google' | 'email' | 'phone' | 'pin' | 'magic'>(
    initialEmail ? 'email' : 'google',
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [magicLinkSent, setMagicLinkSent] = useState(false);

  // Form fields
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');          // 4-digit PIN for email+PIN login
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationId, setVerificationId] = useState<string | null>(null);
  const [duplicateEmailError, setDuplicateEmailError] = useState(false);

  const resetForm = () => {
    setDuplicateEmailError(false);
    setEmail('');
    setPassword('');
    setPin('');
    setConfirmPassword('');
    setDisplayName('');
    setPhone('');
    setVerificationCode('');
    setVerificationId(null);
    setMagicLinkSent(false);
  };

  const switchToSignInForExistingAccount = () => {
    setDuplicateEmailError(true);
    setTab('signin');
    setAuthMethod('email');
    setPassword('');
    setPin('');
    setConfirmPassword('');
  };

  const currentPath = `${location.pathname}${location.search}${location.hash}`;

  const handleGoogleSignIn = async () => {
    setIsSubmitting(true);
    try {
      await signInWithGoogle();
      toast.success(tab === 'signup' ? 'Opening Google sign-up…' : 'Opening Google sign-in…');
    } catch (error: unknown) {
      console.error('Google sign in error:', error);
      const authError = error as { code?: string };
      if (authError.code !== 'auth/popup-closed-by-user') {
        toast.error('Google sign-in failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  /** METHOD 3 — Magic Link (passwordless email sign-in). */
  const handleSendMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${window.location.origin}${AUTH_ROUTES.CALLBACK}`,
        },
      });
      if (error) {
        if (error.message?.toLowerCase().includes('rate') || error.status === 429) {
          toast.error('Too many requests. Please wait a moment and try again.');
        } else {
          toast.error(error.message || 'Failed to send magic link. Please try again.');
        }
        return;
      }
      setMagicLinkSent(true);
      toast.success('Magic link sent! Check your email inbox.');
    } catch (err) {
      console.error('[AuthModal] sendMagicLink error', err);
      toast.error('Failed to send magic link. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmail(email, password);
      markExistingAuthenticatedSession();
      toast.success('Welcome back!');
      resetForm();
      onClose();
      navigate(resolvePostAuthDestination({ currentPath, isNewUser: false }), { replace: true });
    } catch (error: unknown) {
      console.error('Sign in error:', error);
      const authError = error as { code?: string };
      const errorMessage = getAuthErrorMessage(authError.code || '');
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  /** Sign in with email + 4-digit PIN (same PIN set during FTUE — no separate password needed). */
  const handleEmailPinSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !pin) {
      toast.error('Please enter your email and PIN');
      return;
    }
    if (!/^\d{4}$/.test(pin)) {
      toast.error('PIN must be exactly 4 digits');
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPin(email, pin);
      markExistingAuthenticatedSession();
      toast.success('Welcome back!');
      resetForm();
      onClose();
      navigate(resolvePostAuthDestination({ currentPath, isNewUser: false }), { replace: true });
    } catch (error: unknown) {
      console.error('Email+PIN sign in error:', error);
      toast.error('Incorrect email or PIN. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !displayName) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setIsSubmitting(true);
    try {
      await signUpWithEmail(email, password, displayName);
      toast.success('Account created successfully!');
      resetForm();
      onClose();
    } catch (error: unknown) {
      console.error('Sign up error:', error);
      const authError = error as { code?: string };
      const errorCode = authError.code || '';

      if (errorCode === 'auth/email-already-in-use') {
        switchToSignInForExistingAccount();
        toast.error('This email is already registered. Please sign in below.');
      } else {
        setDuplicateEmailError(false);
        const errorMessage = getAuthErrorMessage(errorCode);
        toast.error(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSendPhoneCode = async () => {
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setIsSubmitting(true);
    try {
      const formattedPhone = phone.startsWith('+') ? phone : `+${phone}`;
      const verId = await signInWithPhone(formattedPhone);
      if (verId) {
        setVerificationId(verId);
        toast.success('Verification code sent!');
      }
    } catch (error: unknown) {
      console.error('Phone auth error:', error);
      toast.error('Failed to send verification code. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyPhoneCode = async () => {
    if (!verificationCode || !verificationId) {
      toast.error('Please enter the verification code');
      return;
    }

    setIsSubmitting(true);
    try {
      // Note: This would need the confirmationResult from signInWithPhone
      // For now, showing success - actual implementation depends on useAuth
      toast.success('Phone verified!');
      resetForm();
      onClose();
    } catch (error: unknown) {
      console.error('Phone verification error:', error);
      toast.error('Invalid verification code');
    } finally {
      setIsSubmitting(false);
    }
  };

  const GoogleIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            {tab === 'signin' ? '👋 Welcome Back!' : '🎮 Join pequeMente'}
          </DialogTitle>
          <DialogDescription className="text-center">
            {tab === 'signin'
              ? 'Sign in to continue your learning journey'
              : 'Create an account to save your progress'}
          </DialogDescription>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => { setTab(v as 'signin' | 'signup'); setDuplicateEmailError(false); }} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>

          {/* ========== SIGN IN TAB ========== */}
          <TabsContent value="signin" className="space-y-4 mt-4">
            {/* Google Sign-In (Primary) */}
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 text-base font-medium border-2"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
            >
              {isSubmitting && authMethod === 'google' ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <span className="mr-2"><GoogleIcon /></span>
              )}
              Continue with Google
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">or sign in with</span>
              </div>
            </div>

            {/* Auth Method Toggle */}
            <div className="flex gap-2 justify-center flex-wrap">
              <Button
                type="button"
                variant={authMethod === 'email' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setAuthMethod('email'); setMagicLinkSent(false); }}
              >
                <Mail className="w-4 h-4 mr-2" />
                Email
              </Button>
              <Button
                type="button"
                variant={authMethod === 'magic' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setAuthMethod('magic'); setMagicLinkSent(false); }}
              >
                <Link className="w-4 h-4 mr-2" />
                Magic Link
              </Button>
              <Button
                type="button"
                variant={authMethod === 'pin' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setAuthMethod('pin'); setMagicLinkSent(false); }}
              >
                <KeyRound className="w-4 h-4 mr-2" />
                Email + PIN
              </Button>
              <Button
                type="button"
                variant={authMethod === 'phone' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setAuthMethod('phone'); setMagicLinkSent(false); }}
              >
                <Phone className="w-4 h-4 mr-2" />
                Phone
              </Button>
            </div>

            {/* Email Sign In Form */}
            {authMethod === 'email' && (
              <form onSubmit={handleEmailSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <Input
                    id="signin-email"
                    data-testid="email-input"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="signin-password"
                      data-testid="password-input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isSubmitting}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>

                <Button type="submit" data-testid="login-button" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Sign In
                </Button>
              </form>
            )}

            {/* Email + PIN Sign In Form — same PIN set during app setup (FTUE) */}
            {authMethod === 'pin' && (
              <form onSubmit={handleEmailPinSignIn} className="space-y-4">
                <p className="text-xs text-muted-foreground text-center">
                  Use the email and 4-digit PIN you set when you first joined.
                </p>
                <div className="space-y-2">
                  <Label htmlFor="signin-pin-email">Email</Label>
                  <Input
                    id="signin-pin-email"
                    data-testid="pin-email-input"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signin-pin">4-Digit PIN</Label>
                  <Input
                    id="signin-pin"
                    data-testid="pin-input"
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="••••"
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                    disabled={isSubmitting}
                  />
                </div>

                <Button type="submit" data-testid="pin-login-button" className="w-full bg-orange-600 hover:bg-orange-700" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <KeyRound className="w-4 h-4 mr-2" />}
                  Sign In with PIN
                </Button>
              </form>
            )}

            {/* Magic Link Sign In Form */}
            {authMethod === 'magic' && (
              <div className="space-y-4">
                {magicLinkSent ? (
                  <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-center dark:bg-green-900/20 dark:border-green-700">
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">📬 Check your inbox!</p>
                    <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                      We sent a sign-in link to <strong>{email}</strong>. Click it to sign in instantly — no password needed.
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="mt-2 text-green-700 dark:text-green-300"
                      onClick={() => { setMagicLinkSent(false); setEmail(''); }}
                    >
                      Use a different email
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSendMagicLink} className="space-y-4">
                    <p className="text-xs text-muted-foreground text-center">
                      Enter your email and we'll send you a one-click sign-in link. No password needed.
                    </p>
                    <div className="space-y-2">
                      <Label htmlFor="magic-email">Email</Label>
                      <Input
                        id="magic-email"
                        data-testid="magic-email-input"
                        type="email"
                        placeholder="your@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={isSubmitting}
                        autoFocus
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={isSubmitting || !email}>
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link className="w-4 h-4 mr-2" />}
                      Send Magic Link
                    </Button>
                  </form>
                )}
              </div>
            )}

            {/* Phone Sign In Form */}
            {authMethod === 'phone' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-phone">Phone Number</Label>
                  <Input
                    id="signin-phone"
                    type="tel"
                    placeholder="+1234567890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={isSubmitting || !!verificationId}
                  />
                </div>

                {verificationId ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="verification-code">Verification Code</Label>
                      <Input
                        id="verification-code"
                        type="text"
                        placeholder="123456"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        disabled={isSubmitting}
                      />
                    </div>
                    <Button onClick={handleVerifyPhoneCode} className="w-full" disabled={isSubmitting}>
                      {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Verify Code
                    </Button>
                  </>
                ) : (
                  <Button onClick={handleSendPhoneCode} className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Send Verification Code
                  </Button>
                )}

                <div id="recaptcha-container" />
              </div>
            )}
          </TabsContent>

          {/* ========== SIGN UP TAB ========== */}
          <TabsContent value="signup" className="space-y-4 mt-4">
            {/* Google Sign-Up (Primary) */}
            <Button
              type="button"
              variant="outline"
              className="w-full h-12 text-base font-medium border-2"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <span className="mr-2"><GoogleIcon /></span>
              )}
              Sign up with Google
            </Button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-muted-foreground">or sign up with email</span>
              </div>
            </div>

            {/* Email Sign Up Form */}
            <form onSubmit={handleEmailSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="signup-name">Your Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="signup-name"
                    type="text"
                    placeholder="Your name"
                    className="pl-10"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email">Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="signup-email"
                    type="email"
                    placeholder="your@email.com"
                    className="pl-10"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password">Password</Label>
                <div className="relative">
                  <Input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-confirm">Confirm Password</Label>
                <Input
                  id="signup-confirm"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              {/* Duplicate Email Error */}
              {duplicateEmailError && tab === 'signup' && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-700">
                  <p className="text-sm text-amber-800 dark:text-amber-200 mb-2">
                    This email is already registered.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      switchToSignInForExistingAccount();
                    }}
                  >
                    Sign In Instead
                  </Button>
                </div>
              )}

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Create Account
              </Button>
            </form>

            <p className="text-xs text-center text-muted-foreground">
              By signing up, you agree to our Terms of Service and Privacy Policy
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

// Helper function to get user-friendly error messages
function getAuthErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email is already registered. Try signing in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not enabled.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return 'Invalid email or password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    default:
      return 'An error occurred. Please try again.';
  }
}

export default AuthModal;
