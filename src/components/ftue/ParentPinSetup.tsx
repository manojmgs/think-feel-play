import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Lock } from 'lucide-react';
import { toast } from 'sonner';

interface ParentPinSetupProps {
  onComplete: (pin: string) => void;
  onBack?: () => void;
}

export function ParentPinSetup({ onComplete, onBack }: ParentPinSetupProps) {
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');

  const canSubmit = useMemo(() => {
    return /^\d{4}$/.test(pin) && confirm === pin;
  }, [pin, confirm]);

  const submit = () => {
    if (!/^\d{4}$/.test(pin)) {
      toast.error('PIN must be 4 digits');
      return;
    }
    if (confirm !== pin) {
      toast.error("PINs don't match");
      return;
    }
    onComplete(pin);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-white p-4 flex items-center justify-center">
      <Card className="w-full max-w-lg p-6">
        <div className="text-center space-y-2 mb-6">
          <div className="flex items-center justify-center gap-2">
            <Lock className="w-6 h-6 text-orange-600" />
            <h1 className="text-2xl font-black">Set Parent PIN</h1>
          </div>
          <p className="text-sm text-muted-foreground">
            This keeps parent settings safe from curious kids.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-1">Choose a 4-digit PIN</p>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              autoFocus
            />
          </div>

          <div>
            <p className="text-sm font-medium mb-1">Confirm PIN</p>
            <Input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              onKeyDown={(e) => e.key === 'Enter' && submit()}
            />
          </div>

          <div className="flex gap-2 pt-2">
            {onBack && (
              <Button variant="outline" className="flex-1" onClick={onBack}>
                Back
              </Button>
            )}
            <Button className="flex-1 bg-orange-600 hover:bg-orange-700" onClick={submit} disabled={!canSubmit}>
              Save PIN
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Tip: Don’t use a guessable PIN like 0000.
          </p>
        </div>
      </Card>
    </div>
  );
}
