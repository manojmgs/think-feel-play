// filepath: src/components/game/tower-hanoi/SoundToggle.tsx
import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { soundManager } from './engine/hanoiSounds';

export function SoundToggle() {
  const [isMuted, setIsMuted] = useState(soundManager.getMuted());

  // On mount: read persisted preference (if any)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('hanoi_sounds_enabled');
      if (saved !== null) {
        const enabled = saved === 'true';
        setIsMuted(!enabled);
        soundManager.setMuted(!enabled);
      }
    } catch (e) {
      // localStorage may be unavailable in some environments; ignore
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === 'hanoi_sounds_enabled') {
        try {
          const enabled = e.newValue === 'true';
          setIsMuted(!enabled);
          soundManager.setMuted(!enabled);
        } catch (err) {
          // ignore
        }
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    soundManager.setMuted(isMuted);
    try {
      // Persist preference: store enabled flag
      localStorage.setItem('hanoi_sounds_enabled', (!isMuted).toString());
    } catch (e) {
      // ignore localStorage write errors
    }

    // If user just unmuted, try to prime the audio context by playing a short sound
    if (!isMuted) {
      try {
        soundManager.play('pick');
      } catch (e) {
        // ignore
      }
    }
  }, [isMuted]);

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setIsMuted(!isMuted)}
      className="rounded-full hover:bg-white/20"
      title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
    >
      {isMuted ? (
        <VolumeX className="h-6 w-6" />
      ) : (
        <Volume2 className="h-6 w-6" />
      )}
    </Button>
  );
}
