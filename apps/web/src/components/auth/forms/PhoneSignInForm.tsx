import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import type { PhoneCodePayload, PhoneVerifyPayload } from '../auth-modal.types';

interface PhoneSignInFormProps {
  loading: boolean;
  verificationId: string | null;
  onSendCode: (payload: PhoneCodePayload) => Promise<void> | void;
  onVerifyCode: (payload: PhoneVerifyPayload) => Promise<void> | void;
}

/**
 * Phone sign-in form that manages send/verify state locally.
 */
export function PhoneSignInForm({ loading, verificationId, onSendCode, onVerifyCode }: PhoneSignInFormProps) {
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signin-phone">Phone Number</Label>
        <Input id="signin-phone" type="tel" placeholder="+1234567890" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={loading || !!verificationId} />
      </div>

      {verificationId ? (
        <>
          <div className="space-y-2">
            <Label htmlFor="verification-code">Verification Code</Label>
            <Input id="verification-code" type="text" placeholder="123456" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value)} disabled={loading} />
          </div>
          <Button onClick={() => onVerifyCode({ verificationCode })} className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Verify Code
          </Button>
        </>
      ) : (
        <Button onClick={() => onSendCode({ phone })} className="w-full" disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
          Send Verification Code
        </Button>
      )}

      <div id="recaptcha-container" />
    </div>
  );
}

