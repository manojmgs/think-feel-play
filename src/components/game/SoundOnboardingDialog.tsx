import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onEnableSounds: () => void;
  preferSynth?: boolean;
}

const safeSetLocal = (k: string, v: string) => {
  try { localStorage.setItem(k, v); } catch (e) { /* ignore */ }
};

const SoundOnboardingDialog: React.FC<Props> = ({ open, onOpenChange, onEnableSounds, preferSynth = false }) => {
  useEffect(() => {
    // focus handling or analytics could go here
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Enable Sounds?</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Sounds help children learn by giving friendly feedback. You can toggle them anytime.
            {preferSynth && (<div className="mt-2 text-xs text-muted-foreground">(Using lightweight synthesized tones to avoid network audio downloads)</div>)}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 text-sm text-muted-foreground space-y-3">
          <div>• Soft clicks for picks and drops help reinforce correct moves.</div>
          <div>• Gentle chimes celebrate wins and progress.</div>
          <div>• If you're in a quiet place, you can mute them later.</div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => { onOpenChange(false); }}>Not now</Button>
          <Button onClick={() => { onEnableSounds(); safeSetLocal('thinkfeel_sound_seen_clockquest','true'); onOpenChange(false); }}>Enable sounds</Button>
        </div>

      </DialogContent>
    </Dialog>
  );
};

export default SoundOnboardingDialog;
