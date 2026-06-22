import { FormEvent, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link, Loader2 } from 'lucide-react';
import type { MagicLinkPayload } from '../auth-modal.types';

interface MagicLinkFormProps {
  initialEmail?: string;
  loading: boolean;
  sent: boolean;
  onSubmit: (payload: MagicLinkPayload) => Promise<void> | void;
}

/**
 * Passwordless email sign-in form.
 */
export function MagicLinkForm({ initialEmail = '', loading, sent, onSubmit }: MagicLinkFormProps) {
  const [email, setEmail] = useState(initialEmail);

  useEffect(() => {
    setEmail(initialEmail);
  }, [initialEmail]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({ email });
  };

  if (sent) {
    return (
      <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-center dark:bg-green-900/20 dark:border-green-700">
        <p className="text-sm font-medium text-green-800 dark:text-green-200">📬 Check your inbox!</p>
        <p className="text-xs text-green-700 dark:text-green-300 mt-1">
          We sent a sign-in link to <strong>{email}</strong>. Click it to sign in instantly — no password needed.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-xs text-muted-foreground text-center">Enter your email and we'll send you a one-click sign-in link. No password needed.</p>
      <div className="space-y-2">
        <Label htmlFor="magic-email">Email</Label>
        <Input id="magic-email" type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} autoFocus />
      </div>
      <Button type="submit" className="w-full" disabled={loading || !email}>
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Link className="w-4 h-4 mr-2" />}
        Send Magic Link
      </Button>
    </form>
  );
}

