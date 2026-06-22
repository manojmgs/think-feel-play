/**
 * PinGate — reusable overlay that prompts for a 4-digit PIN.
 *
 * Usage:
 *   - Accessing parent dashboard from the child home screen
 *   - Sensitive actions: billing, delete account, export data
 *
 * Security guarantees:
 *   - PIN is verified server-side via /api/parent-pin?route=verify
 *   - PIN is cleared from component state immediately after verification
 *   - Rate limiting is enforced server-side (20 attempts / 15 min → 429)
 *   - PARENT_PIN_PEPPER never leaves the server
 *
 * Ages: this screen targets parents — no auto-play TTS required.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, LockKeyhole } from 'lucide-react';
import { useAuth } from '@/contexts/useAuth';
import { markParentPinVerified } from '@/services/parent/parentPinService';

const REASON_LABELS: Record<PinGateReason, string> = {
  parent_dashboard: 'open the parent dashboard',
  billing: 'manage billing',
  delete_account: 'delete your account',
  export_data: 'export child data',
  change_email: 'change your email address',
};

type PinGateReason = 'parent_dashboard' | 'billing' | 'delete_account' | 'export_data' | 'change_email';

interface PinGateProps {
  /** Whether the PIN prompt is visible. */
  isOpen: boolean;
  /** Called when PIN is verified successfully. */
  onSuccess: () => void;
  /** Called when the user cancels or closes the gate. */
  onCancel?: () => void;
  /** Contextual reason shown to the user. */
  reason: PinGateReason;
}

interface PinGateFormProps {
  reason: PinGateReason;
  onSuccess: () => void;
  onCancel?: () => void;
  accessToken: string;
}

interface PinGateActionsProps {
  isLoading: boolean;
  isOffline: boolean;
  accessToken: string;
  pinLength: number;
  onCancel?: () => void;
}

function PinGateActions({ isLoading, isOffline, accessToken, pinLength, onCancel }: PinGateActionsProps) {
  return (
    <div className="flex gap-2">
      {onCancel ? (
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
      ) : null}
      <Button type="submit" className="flex-1" disabled={isLoading || pinLength !== 4 || isOffline || !accessToken}>
        {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
        Confirm
      </Button>
    </div>
  );
}

function PinGateForm({ reason: _reason, onSuccess, onCancel, accessToken }: PinGateFormProps) {
  const [pin, setPin] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOffline || !accessToken) {
      setErrorMessage('PIN verification requires a connection. Please reconnect and try again.');
      return;
    }
    if (pin.length !== 4) { setErrorMessage('PIN must be 4 digits.'); return; }
    setIsLoading(true);
    setErrorMessage('');
    try {
      const res = await fetch('/api/parent-pin?route=verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      setPin('');
      if (res.status === 429) { setErrorMessage('Too many attempts. Please wait 15 minutes and try again.'); return; }
      if (!res.ok) { setErrorMessage('Something went wrong. Please try again.'); return; }
      const data = await res.json() as { success?: boolean };
      if (data.success) { markParentPinVerified(); onSuccess(); } else { setErrorMessage('Incorrect PIN. Please try again.'); }
    } catch (err) {
      console.error('[PinGate] verify error', err);
      setErrorMessage('Network error. Please check your connection and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
      <Input
        ref={inputRef}
        type="password"
        inputMode="numeric"
        maxLength={4}
        placeholder="••••"
        value={pin}
        onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setErrorMessage(''); }}
        disabled={isLoading}
        className="text-center text-2xl tracking-[0.5em] h-14"
        aria-label="4-digit PIN"
      />
      {errorMessage && <p role="alert" className="text-sm text-destructive text-center">{errorMessage}</p>}
      {isOffline ? (
        <p className="text-xs text-center text-muted-foreground">PIN verification requires a connection.</p>
      ) : null}
      <PinGateActions isLoading={isLoading} isOffline={isOffline} accessToken={accessToken} pinLength={pin.length} onCancel={onCancel} />
    </form>
  );
}

/**
 * PinGate — modal prompt verifying the parent 4-digit PIN server-side.
 */
export function PinGate({ isOpen, onSuccess, onCancel, reason }: PinGateProps) {
  const { session } = useAuth();

  const handleOpenChange = (open: boolean) => { if (!open) onCancel?.(); };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xs">
        <DialogHeader>
          <div className="flex items-center justify-center mb-2">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <LockKeyhole className="w-6 h-6 text-primary" />
            </div>
          </div>
          <DialogTitle className="text-center">Enter your PIN</DialogTitle>
          <DialogDescription className="text-center text-sm">
            Enter your 4-digit PIN to {REASON_LABELS[reason]}.
          </DialogDescription>
        </DialogHeader>
        {isOpen && (
          <PinGateForm
            reason={reason}
            onSuccess={onSuccess}
            onCancel={onCancel}
            accessToken={session?.access_token ?? ''}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
