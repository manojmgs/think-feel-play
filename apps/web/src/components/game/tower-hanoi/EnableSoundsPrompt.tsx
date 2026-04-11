import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { soundManager } from './engine/hanoiSounds';

interface EnableSoundsPromptProps {
  onDone: () => void;
}

export function EnableSoundsPrompt({ onDone }: EnableSoundsPromptProps) {
  const [loading, setLoading] = useState(false);

  const enable = () => {
    setLoading(true);
    try {
      soundManager.setMuted(false);
      // prime audio context by playing a quick sound
      soundManager.play('pick');
      try { localStorage.setItem('hanoi_sounds_enabled', 'true'); } catch (err) { /* ignore localStorage write errors */ }
    } catch (e) {
      // If sound priming fails, don't block the UX. Could be autoplay policy.
      // console.debug('Enable sound failed', e);
    }
    setLoading(false);
    onDone();
  };

  const skip = () => {
    try { localStorage.setItem('hanoi_sounds_enabled', 'false'); } catch (err) { /* ignore localStorage write errors */ }
    soundManager.setMuted(true);
    onDone();
  };

  return (
    <div className="fixed bottom-6 left-4 right-4 z-50 flex justify-center">
      <div className="bg-white rounded-2xl shadow-xl p-4 w-full max-w-md text-center">
        <div className="font-bold text-lg mb-2">Enable sounds?</div>
        <div className="text-sm text-muted-foreground mb-4">Sounds make the game more fun — you can change this later.</div>
        <div className="flex gap-3 justify-center">
          <Button onClick={enable} className="px-6" disabled={loading}>
            Yes, enable
          </Button>
          <Button variant="ghost" onClick={skip}>
            No thanks
          </Button>
        </div>
      </div>
    </div>
  );
}
