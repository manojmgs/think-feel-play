import { Button } from '@/components/ui/button';
import { KeyRound, Link, Mail, Phone } from 'lucide-react';
import { AUTH_METHOD_LABELS } from './auth-modal.constants';
import type { SignInMethod } from './auth-modal.types';

interface AuthMethodSwitcherProps {
  method: SignInMethod;
  onChange: (method: SignInMethod) => void;
}

/**
 * Renders the non-Google sign-in method toggle buttons.
 */
export function AuthMethodSwitcher({ method, onChange }: AuthMethodSwitcherProps) {
  return (
    <div className="flex gap-2 justify-center flex-wrap">
      <Button type="button" variant={method === 'email' ? 'default' : 'outline'} size="sm" onClick={() => onChange('email')}>
        <Mail className="w-4 h-4 mr-2" />
        {AUTH_METHOD_LABELS.email}
      </Button>
      <Button type="button" variant={method === 'magic' ? 'default' : 'outline'} size="sm" onClick={() => onChange('magic')}>
        <Link className="w-4 h-4 mr-2" />
        {AUTH_METHOD_LABELS.magic}
      </Button>
      <Button type="button" variant={method === 'pin' ? 'default' : 'outline'} size="sm" onClick={() => onChange('pin')}>
        <KeyRound className="w-4 h-4 mr-2" />
        {AUTH_METHOD_LABELS.pin}
      </Button>
      <Button type="button" variant={method === 'phone' ? 'default' : 'outline'} size="sm" onClick={() => onChange('phone')}>
        <Phone className="w-4 h-4 mr-2" />
        {AUTH_METHOD_LABELS.phone}
      </Button>
    </div>
  );
}

