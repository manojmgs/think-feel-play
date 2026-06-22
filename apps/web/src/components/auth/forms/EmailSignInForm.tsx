import { FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2, Mail } from 'lucide-react';
import type { AuthBannerState, EmailSignInPayload } from '../auth-modal.types';

interface EmailSignInFormProps {
  initialEmail?: string;
  loading: boolean;
  banner: AuthBannerState | null;
  onSubmit: (payload: EmailSignInPayload) => Promise<void> | void;
  onContinueWithGoogle: () => Promise<void> | void;
  onSendMagicLink: (email: string) => Promise<void> | void;
  onForgotPassword: (email: string) => Promise<void> | void;
  onStartOnboarding: () => void;
  onClearStatus: () => void;
}

/**
 * Email/password sign-in form with local field state only.
 */
export function EmailSignInForm({
  initialEmail = '',
  loading,
  banner,
  onSubmit,
  onContinueWithGoogle,
  onSendMagicLink,
  onForgotPassword,
  onStartOnboarding,
  onClearStatus,
}: EmailSignInFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    setEmail(initialEmail);
  }, [initialEmail]);

  const handleEmailChange = (value: string) => {
    setEmail(value);
    onClearStatus();
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    onClearStatus();
  };

  const renderBanner = () => {
    if (!banner) {
      return null;
    }

    const Icon = banner.kind === 'password-reset-sent'
      ? CheckCircle2
      : banner.kind === 'invalid-credentials' || banner.kind === 'no-account'
        ? AlertCircle
        : Mail;

    return (
      <div
        className={`rounded-2xl border p-4 ${banner.kind === 'password-reset-sent' ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-100' : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-950/30 dark:text-amber-100'}`}
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0" />
          <div className="min-w-0 flex-1 space-y-3">
            <p className="text-sm font-medium leading-6">{banner.message}</p>

            {banner.kind === 'invalid-credentials' ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={onContinueWithGoogle} disabled={loading}>
                  Continue with Google
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => onSendMagicLink(email)} disabled={loading}>
                  Send Magic Link
                </Button>
              </div>
            ) : null}

            {banner.kind === 'no-account' ? (
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={onStartOnboarding} disabled={loading}>
                  Start onboarding
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({ email, password });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {renderBanner()}

      <div className="space-y-2">
        <Label htmlFor="signin-email">Email</Label>
        <Input id="signin-email" data-testid="email-input" type="email" placeholder="your@email.com" value={email} onChange={(e) => handleEmailChange(e.target.value)} disabled={loading} />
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
            onChange={(e) => handlePasswordChange(e.target.value)}
            disabled={loading}
          />
          <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" onClick={() => setShowPassword((value) => !value)}>
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto px-0 text-xs font-medium text-muted-foreground underline-offset-4 hover:underline"
            onClick={() => onForgotPassword(email)}
            disabled={loading}
          >
            Forgot password?
          </Button>
        </div>
      </div>

      <Button type="submit" data-testid="login-button" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Sign In
      </Button>
    </form>
  );
}

