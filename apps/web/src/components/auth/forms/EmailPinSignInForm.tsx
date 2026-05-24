import { FormEvent, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { KeyRound, Loader2 } from 'lucide-react';
import type { EmailPinSignInPayload } from '../auth-modal.types';

interface EmailPinSignInFormProps {
  initialEmail?: string;
  loading: boolean;
  onSubmit: (payload: EmailPinSignInPayload) => Promise<void> | void;
}

/**
 * Email + 4-digit PIN sign-in form.
 */
export function EmailPinSignInForm({ initialEmail = '', loading, onSubmit }: EmailPinSignInFormProps) {
  const [email, setEmail] = useState(initialEmail);
  const [pin, setPin] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({ email, pin });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-muted-foreground text-center">Use the email and 4-digit PIN you set when you first joined.</p>
      <div className="space-y-2">
        <Label htmlFor="signin-pin-email">Email</Label>
        <Input id="signin-pin-email" type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="signin-pin">4-Digit PIN</Label>
        <Input
          id="signin-pin"
          type="password"
          inputMode="numeric"
          maxLength={4}
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          disabled={loading}
        />
      </div>
      <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700" disabled={loading}>
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <KeyRound className="w-4 h-4 mr-2" />}
        Sign In with PIN
      </Button>
    </form>
  );
}

