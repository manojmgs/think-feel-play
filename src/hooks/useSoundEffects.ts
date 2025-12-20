import { useCallback, useEffect, useRef, useState } from 'react';

interface SoundEffectsOptions {
  enabled?: boolean;
}

export const useSoundEffects = (options: SoundEffectsOptions = {}) => {
  const [enabled, setEnabled] = useState(() => {
    const stored = localStorage.getItem('thinkfeel_sound');
    return stored !== null ? stored === 'true' : (options.enabled ?? true);
  });
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    localStorage.setItem('thinkfeel_sound', String(enabled));
  }, [enabled]);

  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const playTone = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.3) => {
    if (!enabled) return;
    
    try {
      const ctx = getAudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      oscillator.frequency.value = frequency;
      oscillator.type = type;
      
      gainNode.gain.setValueAtTime(volume, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
      
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn('Sound playback failed:', e);
    }
  }, [enabled, getAudioContext]);

  const playCorrect = useCallback(() => {
    if (!enabled) return;
    // Happy ascending notes
    playTone(523.25, 0.15, 'sine', 0.25); // C5
    setTimeout(() => playTone(659.25, 0.15, 'sine', 0.25), 100); // E5
    setTimeout(() => playTone(783.99, 0.3, 'sine', 0.25), 200); // G5
  }, [enabled, playTone]);

  const playWrong = useCallback(() => {
    if (!enabled) return;
    // Gentle descending notes
    playTone(392, 0.2, 'triangle', 0.2); // G4
    setTimeout(() => playTone(349.23, 0.3, 'triangle', 0.15), 150); // F4
  }, [enabled, playTone]);

  const playClick = useCallback(() => {
    if (!enabled) return;
    playTone(800, 0.05, 'sine', 0.15);
  }, [enabled, playTone]);

  const playTimerWarning = useCallback(() => {
    if (!enabled) return;
    playTone(440, 0.1, 'square', 0.1);
  }, [enabled, playTone]);

  const playTimeUp = useCallback(() => {
    if (!enabled) return;
    playTone(200, 0.3, 'sawtooth', 0.15);
    setTimeout(() => playTone(150, 0.4, 'sawtooth', 0.1), 200);
  }, [enabled, playTone]);

  const playGameStart = useCallback(() => {
    if (!enabled) return;
    // Cheerful start jingle
    playTone(523.25, 0.12, 'sine', 0.2); // C5
    setTimeout(() => playTone(659.25, 0.12, 'sine', 0.2), 100); // E5
    setTimeout(() => playTone(783.99, 0.12, 'sine', 0.2), 200); // G5
    setTimeout(() => playTone(1046.5, 0.25, 'sine', 0.25), 300); // C6
  }, [enabled, playTone]);

  const playVictory = useCallback(() => {
    if (!enabled) return;
    // Victory fanfare
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.2, 'sine', 0.2), i * 120);
    });
  }, [enabled, playTone]);

  const playHint = useCallback(() => {
    if (!enabled) return;
    // Soft hint chime
    playTone(880, 0.1, 'sine', 0.15);
    setTimeout(() => playTone(1100, 0.15, 'sine', 0.12), 80);
  }, [enabled, playTone]);

  const playTransition = useCallback(() => {
    if (!enabled) return;
    // Smooth transition swoosh
    playTone(400, 0.15, 'sine', 0.1);
    setTimeout(() => playTone(600, 0.1, 'sine', 0.08), 50);
  }, [enabled, playTone]);

  const playLevelUp = useCallback(() => {
    if (!enabled) return;
    // Level up celebration
    const notes = [523.25, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.15, 'sine', 0.18), i * 80);
    });
  }, [enabled, playTone]);

  const toggleSound = useCallback(() => {
    setEnabled(prev => !prev);
  }, []);

  return {
    enabled,
    toggleSound,
    playCorrect,
    playWrong,
    playClick,
    playTimerWarning,
    playTimeUp,
    playGameStart,
    playVictory,
    playHint,
    playTransition,
    playLevelUp,
  };
};
