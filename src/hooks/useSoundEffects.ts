import { useCallback, useEffect, useState } from 'react';
import { Howl } from 'howler';

interface SoundEffectsOptions {
  enabled?: boolean;
}

// Sound assets (using placeholders or base64 if real files aren't available)
// For now, we'll keep using Howler for better management, even if we might swap sources
const sounds = {
  snap: new Howl({
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-mechanical-crate-pick-up-3154.mp3'], // Plastic-like snap (placeholder URL)
    volume: 0.5,
  }),
  pop: new Howl({
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-bubble-pop-sliding-2364.mp3'], // Bubble pop
    volume: 0.4,
  }),
  magic: new Howl({
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-fairy-teleport-868.mp3'], // Magic sparkle
    volume: 0.4,
  }),
  victory: new Howl({
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3'], // Victory
    volume: 0.5,
  }),
  wrong: new Howl({
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-click-error-1110.mp3'], // Subtle error
    volume: 0.2, // Lower volume for less frustration
  })
};

export const useSoundEffects = (options: SoundEffectsOptions = {}) => {
  const [enabled, setEnabled] = useState(() => {
    const stored = localStorage.getItem('thinkfeel_sound');
    return stored !== null ? stored === 'true' : (options.enabled ?? true);
  });

  useEffect(() => {
    localStorage.setItem('thinkfeel_sound', String(enabled));
    // Mute/unmute all sounds globally
    if (enabled) {
      Object.values(sounds).forEach(s => s.mute(false));
    } else {
      Object.values(sounds).forEach(s => s.mute(true));
    }
  }, [enabled]);

  const toggleSound = useCallback(() => {
    setEnabled(prev => !prev);
  }, []);

  const playCorrect = useCallback(() => {
    if (!enabled) return;
    try {
      sounds.snap.rate(0.9 + Math.random() * 0.2); // Slight pitch variation for "organic" feel
      sounds.snap.play();
    } catch (e) {
      console.warn('Audio playback error', e);
    }
  }, [enabled]);

  const playPop = useCallback(() => {
      if (!enabled) return;
      sounds.pop.rate(0.8 + Math.random() * 0.4);
      sounds.pop.play();
  }, [enabled]);

  const playVictory = useCallback(() => {
    if (!enabled) return;
    sounds.victory.play();
  }, [enabled]);

  const playMagic = useCallback(() => {
    if (!enabled) return;
    sounds.magic.play();
  }, [enabled]);

  const playWrong = useCallback(() => {
    // Deprecated in favor of physics feedback, but kept for legacy calls or subtle hints
    if (!enabled) return;
    sounds.wrong.play();
  }, [enabled]);

  const playTone = useCallback((_frequency: number, _duration: number) => {
      // Compatibility shim (no-op or future implementation)
  }, []);

  const playClick = useCallback(() => {
    if (!enabled) return;
    try {
        sounds.pop.play();
    } catch (e) { console.warn(e); }
  }, [enabled]);

  const playTimerWarning = useCallback(() => {}, []);
  const playTimeUp = useCallback(() => {}, []);
  const playGameStart = useCallback(() => {
     if (!enabled) return;
     sounds.magic.play();
  }, [enabled]);


  return {
    enabled,
    toggleSound,
    playCorrect,
    playVictory,
    playWrong, // Kept to satisfy interface but intended to be unused
    playPop,
    playMagic,
    playTone,
    playClick,
    playTimerWarning,
    playTimeUp,
    playGameStart
  };
};
