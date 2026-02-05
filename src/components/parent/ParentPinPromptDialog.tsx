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
import { Lock } from 'lucide-react';
import { toast } from 'sonner';
import { isParentPinSet, verifyParentPin } from '@/services/parent/parentPinService';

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

  const handleSubmit = () => {
    if (!pinSet) {
      toast.error('Parent PIN not set yet');
      return;
    }
    if (verifyParentPin(pin)) {
      toast.success('Access granted');
      close();
      onVerified();
      return;
    }
    toast.error('Incorrect PIN');
    setPin('');
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : close())}>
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
              onChange={(e) => setPin(e.target.value)}
              placeholder={pinSet ? '4 digits' : 'PIN not set'}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              autoFocus
              disabled={!pinSet}
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={close} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleSubmit} className="flex-1" disabled={!pinSet}>
              <Lock className="w-4 h-4 mr-2" />
              Continue
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
