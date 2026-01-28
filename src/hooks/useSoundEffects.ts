import { useCallback, useEffect, useRef, useState } from 'react';
import { Howl } from 'howler';

interface SoundEffectsOptions {
  enabled?: boolean;
  preferSynth?: boolean;
}

// Sound configuration (lazy-loaded to avoid blocking app startup)
const soundConfigs = {
  snap: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-mechanical-crate-pick-up-3154.mp3'],
    volume: 0.5,
  },
  pop: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-bubble-pop-sliding-2364.mp3'],
    volume: 0.4,
  },
  magic: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-fairy-teleport-868.mp3'],
    volume: 0.4,
  },
  victory: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3'],
    volume: 0.5,
  },
  wrong: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-click-error-1110.mp3'],
    volume: 0.2,
  }
};

// Lazy-loaded sound instances (created on first use, not at module load)
const soundInstances: Partial<Record<keyof typeof soundConfigs, Howl>> = {};

// Helper to get or create a sound instance with error handling
function getSound(name: keyof typeof soundConfigs): Howl | null {
  if (!soundInstances[name]) {
    try {
      const config = soundConfigs[name];
      soundInstances[name] = new Howl({
        ...config,
        html5: true, // Use HTML5 Audio for better cross-origin support
        preload: false, // Don't preload - load on first play
        onloaderror: () => {
          console.warn(`[Sound] Failed to load ${name} - audio disabled for this sound`);
        },
      });
    } catch (e) {
      console.warn(`[Sound] Failed to create ${name}:`, e);
      return null;
    }
  }
  return soundInstances[name] || null;
}

// Safe play function that handles errors gracefully
function safePlay(name: keyof typeof soundConfigs): void {
  try {
    const sound = getSound(name);
    if (sound) {
      sound.play();
    }
  } catch (e) {
    // Silently ignore - audio is non-critical
  }
}

export const useSoundEffects = (options: SoundEffectsOptions = {}) => {
  const [enabled, setEnabled] = useState(() => {
    try {
      const stored = localStorage.getItem('thinkfeel_sound');
      return stored !== null ? stored === 'true' : (options.enabled ?? true);
    } catch (e) {
      return options.enabled ?? true;
    }
  });

  const preferSynth = options.preferSynth ?? false;
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Helper to safely create an AudioContext while avoiding `any` lint warnings
  interface WindowWithWebkit extends Window {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  }
  const createAudioContext = (): AudioContext | null => {
    const w = window as unknown as WindowWithWebkit;
    const Ctor = (w.AudioContext || w.webkitAudioContext) as (new () => AudioContext) | undefined;
    if (!Ctor) return null;
    try {
      return new Ctor();
    } catch (e) {
      return null;
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('thinkfeel_sound', String(enabled));
    } catch (e) {
      // ignore localStorage failures
    }

    // Mute/unmute all loaded sounds globally for Howler
    if (enabled) {
      Object.values(soundInstances).forEach(s => s?.mute(false));
    } else {
      Object.values(soundInstances).forEach(s => s?.mute(true));
    }

    // Lazy create AudioContext when enabled and synth preference is on
    if (enabled && (preferSynth)) {
      try {
        if (!audioCtxRef.current) {
          const c = createAudioContext();
          if (c) audioCtxRef.current = c;
        }
      } catch (e) {
        console.warn('WebAudio not available', e);
      }
    }
  }, [enabled, preferSynth]);

  const toggleSound = useCallback(() => setEnabled(prev => !prev), []);

  // Helper to play an oscillator-based tone pattern based on type
  const playSynth = useCallback((type: 'pick' | 'drop' | 'invalid' | 'win' | 'click') => {
    if (!enabled) return;
    const ctx = audioCtxRef.current ?? (() => {
      const c = createAudioContext();
      if (c) audioCtxRef.current = c;
      return c;
    })();
    if (!ctx) return;

    const createOscGain = (freq: number, start: number, dur: number, gainStart = 0.06) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
      gain.gain.setValueAtTime(gainStart, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + dur + 0.02);
    };

    const arpeggioNotes = [523, 659, 784, 1047];
    switch (type) {
      case 'pick': {
        // Soft pop - quick high note
        createOscGain(800, 0, 0.1, 0.06);
        break;
      }
      case 'drop': {
        // Gentle thump - descending tone
        createOscGain(400, 0, 0.15, 0.06);
        break;
      }
      case 'invalid': {
        // Two quick notes
        createOscGain(300, 0, 0.08, 0.05);
        createOscGain(250, 0.09, 0.08, 0.04);
        break;
      }
      case 'click': {
        createOscGain(900, 0, 0.06, 0.04);
        break;
      }
      case 'win': {
        // ascending arpeggio
        arpeggioNotes.forEach((freq, i) => createOscGain(freq, i * 0.12, 0.28, 0.06));
        break;
      }
    }
  }, [enabled]);

  const playCorrect = useCallback(() => {
    if (!enabled) return;
    if (preferSynth) {
      playSynth('pick');
      return;
    }
    try {
      const sound = getSound('snap');
      if (sound) {
        sound.rate(0.9 + Math.random() * 0.2); // Slight pitch variation for "organic" feel
        sound.play();
      }
    } catch (e) {
      // Audio playback error - non-critical
    }
  }, [enabled, preferSynth, playSynth]);

  const playPop = useCallback(() => {
      if (!enabled) return;
      if (preferSynth) { playSynth('click'); return; }
      try {
        const sound = getSound('pop');
        if (sound) {
          sound.rate(0.8 + Math.random() * 0.4);
          sound.play();
        }
      } catch (e) { /* non-critical */ }
  }, [enabled, preferSynth, playSynth]);

  const playVictory = useCallback(() => {
    if (!enabled) return;
    if (preferSynth) { playSynth('win'); return; }
    safePlay('victory');
  }, [enabled, preferSynth, playSynth]);

  const playMagic = useCallback(() => {
    if (!enabled) return;
    if (preferSynth) { playSynth('pick'); return; }
    safePlay('magic');
  }, [enabled, preferSynth, playSynth]);

  const playWrong = useCallback(() => {
    if (!enabled) return;
    if (preferSynth) { playSynth('invalid'); return; }
    safePlay('wrong');
  }, [enabled, preferSynth, playSynth]);

  const playTone = useCallback((frequency: number, duration = 0.2) => {
    if (!enabled) return;
    const ctx = audioCtxRef.current ?? (() => {
      const c = createAudioContext();
      if (c) audioCtxRef.current = c;
      return c;
    })();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(frequency, ctx.currentTime);
    g.gain.setValueAtTime(0.06, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    o.connect(g);
    g.connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + duration + 0.02);
  }, [enabled]);

  const playClick = useCallback(() => {
    if (!enabled) return;
    if (preferSynth) { playSynth('click'); return; }
    safePlay('pop');
  }, [enabled, preferSynth, playSynth]);

  const playTimerWarning = useCallback(() => {}, []);
  const playTimeUp = useCallback(() => {}, []);
  const playGameStart = useCallback(() => {
     if (!enabled) return;
     if (preferSynth) { playSynth('win'); return; }
     safePlay('magic');
  }, [enabled, preferSynth, playSynth]);


  return {
    enabled,
    toggleSound,
    playCorrect,
    playPop,
    playVictory,
    playMagic,
    playWrong,
    playTone,
    playClick,
    playTimerWarning,
    playTimeUp,
    playGameStart,
    playSynth,
  };
};
