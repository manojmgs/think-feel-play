import React, { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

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
  const { t } = useLanguage();

  useEffect(() => {
    // focus handling or analytics could go here
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{t('game.soundOnboarding.title')}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {t('game.soundOnboarding.description')}
            {preferSynth && (<div className="mt-2 text-xs text-muted-foreground">{t('game.soundOnboarding.synthNote')}</div>)}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 text-sm text-muted-foreground space-y-3">
          <div>• {t('game.soundOnboarding.bullet1')}</div>
          <div>• {t('game.soundOnboarding.bullet2')}</div>
          <div>• {t('game.soundOnboarding.bullet3')}</div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => { onOpenChange(false); }}>{t('game.soundOnboarding.notNow')}</Button>
          <Button onClick={() => { onEnableSounds(); safeSetLocal('thinkfeel_sound_seen_clockquest','true'); onOpenChange(false); }}>{t('game.soundOnboarding.enable')}</Button>
        </div>

      </DialogContent>
    </Dialog>
  );
};

export default SoundOnboardingDialog;
