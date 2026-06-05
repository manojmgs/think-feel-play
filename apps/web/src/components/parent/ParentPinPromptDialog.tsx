import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Lock, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { isParentPinSet, verifyParentPin } from '@/services/parent/parentPinService';
import { ForgotPinDialog } from '@/components/parent/ForgotPinDialog';
interface ParentPinPromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  onVerified: () => void;
}

export function ParentPinPromptDialog({
  open,
  onOpenChange,
  title = 'Parent PIN',
  description = 'Enter your PIN to continue',
  onVerified,
}: ParentPinPromptDialogProps) {
  const [pin, setPin] = useState('');
  const [showForgotPin, setShowForgotPin] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const pinSet = useMemo(() => {
    try {
      return isParentPinSet();
    } catch {
      return false;
    }
  }, []);

  const close = () => {
    setPin('');
    onOpenChange(false);
  };

  const handleDialogOpenChange = (next: boolean) => {
    if (next) {
      onOpenChange(true);
      return;
    }

    if (isVerifying) {
      return;
    }

    close();
  };

  const handleSubmit = async () => {
    if (!pinSet) {
      toast.error('Parent PIN not set yet');
      return;
    }

    setIsVerifying(true);
    try {
      const isValid = await verifyParentPin(pin);
      if (!isValid) {
        toast.error('Incorrect PIN');
        setPin('');
        return;
      }

      toast.success('Access granted');
      close();
      onVerified();
    } catch (error) {
      console.error('[ParentPinPromptDialog] PIN verification failed', error);
      toast.error('Unable to verify PIN right now');
    } finally {
      setIsVerifying(false);
    }
  };

  const handlePinRecovered = async (newPin: string) => {
    setShowForgotPin(false);
    setPin('');
    setIsVerifying(true);
    try {
      const isValid = await verifyParentPin(newPin);
      if (!isValid) {
        toast.error('Incorrect PIN');
        return;
      }

      toast.success('PIN verified successfully');
      close();
      onVerified();
    } catch (error) {
      console.error('[ParentPinPromptDialog] Re-verify after recovery failed', error);
      toast.error('Unable to verify PIN right now');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              {title}
            </DialogTitle>
            <DialogDescription>
              {pinSet ? description : 'Set a Parent PIN in onboarding first.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>PIN</Label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder={pinSet ? '4 digits' : 'PIN not set'}
                onKeyDown={(e) => e.key === 'Enter' && void handleSubmit()}
                autoFocus
                disabled={!pinSet || isVerifying}
              />
            </div>

            {pinSet && (
              <button
                onClick={() => setShowForgotPin(true)}
                className="text-sm text-orange-600 hover:text-orange-700 hover:underline font-medium"
              >
                Forgot PIN?
              </button>
            )}

            <div className="flex gap-2">
              <Button onClick={close} variant="outline" className="flex-1" disabled={isVerifying}>
                Cancel
              </Button>
              <Button onClick={() => void handleSubmit()} className="flex-1" disabled={!pinSet || isVerifying}>
                {isVerifying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
                {isVerifying ? 'Verifying...' : 'Continue'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ForgotPinDialog
        open={showForgotPin}
        onOpenChange={setShowForgotPin}
        onRecovered={handlePinRecovered}
      />
    </>
  );
}
