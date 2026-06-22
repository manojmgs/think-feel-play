import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AUTH_ROUTES, consumePasswordRecoverySession } from '@/constants/authRoutes';
import { updatePassword } from '@/contexts/auth/SupabaseAuthService';
import { useAuth } from '@/contexts/useAuth';
import { toast } from 'sonner';

/** Minimal password recovery screen for Supabase recovery callbacks. */
export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ password?: string; confirmPassword?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);
  const hasRecoverySessionRef = useRef<boolean>(consumePasswordRecoverySession());

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !hasRecoverySessionRef.current)) {
      navigate(AUTH_ROUTES.LOGIN, { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const focusField = (field: 'password' | 'confirmPassword') => {
    if (field === 'password') {
      passwordRef.current?.focus();
      return;
    }

    confirmPasswordRef.current?.focus();
  };

  const clearFieldError = (field: 'password' | 'confirmPassword') => {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: { password?: string; confirmPassword?: string } = {};

    if (!password.trim() || !confirmPassword.trim()) {
      if (!password.trim()) {
        nextErrors.password = 'Password is required';
      }

      if (!confirmPassword.trim()) {
        nextErrors.confirmPassword = 'Please confirm your password';
      }

      setFieldErrors(nextErrors);
      focusField(nextErrors.password ? 'password' : 'confirmPassword');
      toast.error('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setFieldErrors({ confirmPassword: 'Passwords do not match.' });
      focusField('confirmPassword');
      toast.error('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setFieldErrors({ password: 'Password must be at least 6 characters.' });
      focusField('password');
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    try {
      setFieldErrors({});
      await updatePassword(password);
      toast.success('Password updated.');
      setIsComplete(true);
    } catch (error) {
      console.error('[ResetPasswordPage] password update failed', error);
      toast.error('We could not update your password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isComplete) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted px-4">
        <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-lg">
          <div className="mb-4 flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">Password updated</h1>
          </div>
          <p className="mb-6 text-sm text-muted-foreground">Your new password is ready. Continue to sign in again.</p>
          <Button className="w-full" onClick={() => navigate(AUTH_ROUTES.LOGIN, { replace: true })}>
            Continue to sign in
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-lg">
        <div className="mb-4 flex items-center gap-3">
          <Shield className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold">Set a new password</h1>
        </div>
        <p className="mb-6 text-sm text-muted-foreground">Choose a new password to finish recovery.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reset-password">New password</Label>
            <div className="relative">
              <Input
                ref={passwordRef}
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearFieldError('password');
                }}
                disabled={isSubmitting}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'reset-password-error' : undefined}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowPassword((current) => !current)}
                disabled={isSubmitting}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {fieldErrors.password ? (
              <p id="reset-password-error" className="text-sm font-medium text-destructive" aria-live="polite">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="reset-password-confirm">Confirm password</Label>
            <Input
              ref={confirmPasswordRef}
              id="reset-password-confirm"
              type="password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearFieldError('confirmPassword');
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(fieldErrors.confirmPassword)}
              aria-describedby={fieldErrors.confirmPassword ? 'reset-password-confirm-error' : undefined}
            />
            {fieldErrors.confirmPassword ? (
              <p id="reset-password-confirm-error" className="text-sm font-medium text-destructive" aria-live="polite">
                {fieldErrors.confirmPassword}
              </p>
            ) : null}
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Update password
          </Button>
        </form>
      </div>
    </div>
  );
}