import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Eye, EyeOff, Mail, Loader2, User } from 'lucide-react';
import type { EmailSignUpPayload } from '../auth-modal.types';

interface EmailSignUpFormProps {
  initialEmail?: string;
  loading: boolean;
  duplicateEmailError: boolean;
  onSwitchToSignIn: () => void;
  onSubmit: (payload: EmailSignUpPayload) => Promise<void> | void;
}

interface TextFieldProps {
  id: string;
  label: string;
  icon: typeof User | typeof Mail;
  value: string;
  placeholder: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

interface PasswordFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  disabled: boolean;
  showPassword: boolean;
  onToggleVisibility: () => void;
  onChange: (value: string) => void;
}

interface SecretFieldProps {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

function TextField({ id, label, icon: Icon, value, placeholder, disabled, onChange }: TextFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Icon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input id={id} type="text" placeholder={placeholder} className="pl-10" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
      </div>
    </div>
  );
}

function PasswordField({ id, label, value, placeholder, disabled, showPassword, onToggleVisibility, onChange }: PasswordFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input id={id} type={showPassword ? 'text' : 'password'} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
        <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3" onClick={onToggleVisibility}>
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

function SecretField({ id, label, value, placeholder, disabled, onChange }: SecretFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type="password" placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled} />
    </div>
  );
}

function DuplicateEmailNotice({ onSwitchToSignIn }: Pick<EmailSignUpFormProps, 'onSwitchToSignIn'>) {
  return (
    <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-700">
      <p className="text-sm text-amber-800 dark:text-amber-200 mb-2">This email is already registered.</p>
      <Button type="button" variant="outline" size="sm" className="w-full" onClick={onSwitchToSignIn}>
        Sign In Instead
      </Button>
    </div>
  );
}

function SignUpDisclaimer() {
  return <p className="text-xs text-center text-muted-foreground">By signing up, you agree to our Terms of Service and Privacy Policy</p>;
}

/**
 * Email sign-up form with local field state and duplicate-email recovery.
 */
export function EmailSignUpForm({
  initialEmail = '',
  loading,
  duplicateEmailError,
  onSwitchToSignIn,
  onSubmit,
}: EmailSignUpFormProps) {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({ displayName, email, password, confirmPassword });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextField
        id="signup-name"
        label="Your Name"
        icon={User}
        placeholder="Your name"
        value={displayName}
        disabled={loading}
        onChange={setDisplayName}
      />
      <TextField
        id="signup-email"
        label="Email"
        icon={Mail}
        placeholder="your@email.com"
        value={email}
        disabled={loading}
        onChange={setEmail}
      />
      <PasswordField
        id="signup-password"
        label="Password"
        placeholder="••••••••"
        value={password}
        disabled={loading}
        showPassword={showPassword}
        onToggleVisibility={() => setShowPassword((value) => !value)}
        onChange={setPassword}
      />
      <SecretField id="signup-confirm" label="Confirm Password" placeholder="••••••••" value={confirmPassword} disabled={loading} onChange={setConfirmPassword} />

      {duplicateEmailError ? <DuplicateEmailNotice onSwitchToSignIn={onSwitchToSignIn} /> : null}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Create Account
      </Button>

      <SignUpDisclaimer />
    </form>
  );
}

