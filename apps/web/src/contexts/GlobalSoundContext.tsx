/**
 * GlobalSoundContext — Single source of truth for the app-wide sound toggle.
 *
 * - Persists to localStorage under `pequemente_sound_enabled` (same key
 *   used by `useDeviceFeedback` so the two stay in sync).
 * - Default: ON for ages ≤ 7 (voice-first), but the provider does NOT know
 *   the player's age, so we default to ON for the platform and let the
 *   user mute via the GameTopBar. This matches expectations for a
 *   children's learning game.
 * - When sound is disabled, ALL TTS (`AudioNarrator`) and sound effects
 *   silently no-op — never queue audio.
 *
 * @module contexts
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { stopSpeaking } from '@/lib/tts';

const STORAGE_KEY = 'pequemente_sound_enabled';
const DEFAULT_ENABLED = true; // Children's app — sound on by default for narration

interface GlobalSoundContextValue {
  /** Is sound (TTS + SFX) currently enabled globally? */
  soundEnabled: boolean;
  /** Toggle on/off. */
  toggleSound: () => void;
  /** Set explicitly. */
  setSoundEnabled: (enabled: boolean) => void;
}

const GlobalSoundContext = createContext<GlobalSoundContextValue | null>(null);

function readStored(): boolean {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === null) return DEFAULT_ENABLED;
    return v === 'true';
  } catch {
    return DEFAULT_ENABLED;
  }
}

function writeStored(value: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    /* ignore */
  }
}

export function GlobalSoundProvider({ children }: { children: ReactNode }) {
  const [soundEnabled, setEnabled] = useState<boolean>(readStored);

  const setSoundEnabled = useCallback((enabled: boolean) => {
    setEnabled(enabled);
    writeStored(enabled);
    if (!enabled) {
      // Immediately silence any in-flight speech
      try { stopSpeaking(); } catch { /* ignore */ }
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled(!soundEnabled);
  }, [soundEnabled, setSoundEnabled]);

  // Sync across tabs
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || e.newValue === null) return;
      setEnabled(e.newValue === 'true');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo<GlobalSoundContextValue>(
    () => ({ soundEnabled, toggleSound, setSoundEnabled }),
    [soundEnabled, toggleSound, setSoundEnabled],
  );

  return (
    <GlobalSoundContext.Provider value={value}>
      {children}
    </GlobalSoundContext.Provider>
  );
}

/**
 * Hook to read/control the global sound toggle.
 *
 * Safe outside the provider — returns sensible defaults so legacy
 * components don't crash.
 */
export function useGlobalSound(): GlobalSoundContextValue {
  const ctx = useContext(GlobalSoundContext);
  if (ctx) return ctx;
  // Fallback when called outside provider (e.g. unit tests)
  return {
    soundEnabled: DEFAULT_ENABLED,
    toggleSound: () => {},
    setSoundEnabled: () => {},
  };
}

