/**
 * useDeviceFeedback Hook
 *
 * Consolidated hook combining sound effects and haptic feedback.
 * Part of Design System v2.0
 *
 * DEFAULT BEHAVIOR:
 * - Sound: OFF (respect classroom/quiet environments)
 * - Haptics: ON (non-disruptive feedback)
 *
 * @example
 * const { feedbackSuccess, feedbackClick, setSoundEnabled } = useDeviceFeedback();
 *
 * // On button click
 * feedbackClick();
 *
 * // On level complete
 * feedbackSuccess();
 */

import { useCallback, useEffect, useState } from 'react';
import { Howl } from 'howler';

// ============================================
// Types
// ============================================

export interface DeviceFeedbackOptions {
  /** Enable sound effects. Default: false */
  soundEnabled?: boolean;
  /** Enable haptic feedback. Default: true */
  hapticsEnabled?: boolean;
}

export interface DeviceFeedbackReturn {
  // Sound controls
  playSuccess: () => void;
  playError: () => void;
  playClick: () => void;
  playMagic: () => void;

  // Haptic controls
  hapticSuccess: () => void;
  hapticError: () => void;
  hapticClick: () => void;
  hapticMedium: () => void;

  // Combined (respects both settings)
  feedbackSuccess: () => void;
  feedbackError: () => void;
  feedbackClick: () => void;

  // State
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  setHapticsEnabled: (enabled: boolean) => void;
}

// ============================================
// Sound Assets (lazy-loaded to avoid blocking app startup)
// ============================================

const soundConfigs = {
  click: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-mechanical-crate-pick-up-3154.mp3'],
    volume: 0.4,
  },
  success: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3'],
    volume: 0.5,
  },
  error: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-click-error-1110.mp3'],
    volume: 0.2,
  },
  magic: {
    src: ['https://assets.mixkit.co/sfx/preview/mixkit-fairy-teleport-868.mp3'],
    volume: 0.4,
  },
};

// Lazy-loaded sound instances
const deviceSoundInstances: Partial<Record<keyof typeof soundConfigs, Howl>> = {};

// Helper to get or create a sound instance with error handling
function getDeviceSound(name: keyof typeof soundConfigs): Howl | null {
  if (!deviceSoundInstances[name]) {
    try {
      const config = soundConfigs[name];
      deviceSoundInstances[name] = new Howl({
        ...config,
        html5: true,
        preload: false,
        onloaderror: () => {
          console.warn(`[DeviceFeedback] Failed to load ${name}`);
        },
      });
    } catch (e) {
      return null;
    }
  }
  return deviceSoundInstances[name] || null;
}

// Safe play function
function safePlayDevice(name: keyof typeof soundConfigs): void {
  try {
    const sound = getDeviceSound(name);
    if (sound) sound.play();
  } catch (e) { /* non-critical */ }
}

// ============================================
// Haptics Helper
// ============================================

type HapticStyle = 'light' | 'medium' | 'heavy';
type NotificationType = 'success' | 'warning' | 'error';

interface HapticsAPI {
  impact: (options: { style: string }) => Promise<void>;
  notification: (options: { type: string }) => Promise<void>;
  vibrate: () => Promise<void>;
}

/**
 * Check if Capacitor Haptics plugin is available
 */
function getHapticsAPI(): HapticsAPI | null {
  try {
    // Check for Capacitor Haptics
    const Capacitor = (window as unknown as { Capacitor?: { Plugins?: { Haptics?: HapticsAPI } } }).Capacitor;
    if (Capacitor?.Plugins?.Haptics) {
      return Capacitor.Plugins.Haptics;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Fallback vibration using Web Vibration API
 */
function vibrateWeb(pattern: number | number[]): void {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

// ============================================
// Storage Keys
// ============================================

const STORAGE_KEY_SOUND = 'pequemente_sound_enabled';
const STORAGE_KEY_HAPTICS = 'pequemente_haptics_enabled';

function getStoredBoolean(key: string, defaultValue: boolean): boolean {
  try {
    const stored = localStorage.getItem(key);
    if (stored === null) return defaultValue;
    return stored === 'true';
  } catch {
    return defaultValue;
  }
}

function setStoredBoolean(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage errors
  }
}

// ============================================
// Hook Implementation
// ============================================

export function useDeviceFeedback(options: DeviceFeedbackOptions = {}): DeviceFeedbackReturn {
  // Initialize state from localStorage with defaults per Design System v2.0
  const [soundEnabled, setSoundEnabledState] = useState(() =>
    getStoredBoolean(STORAGE_KEY_SOUND, options.soundEnabled ?? false)
  );

  const [hapticsEnabled, setHapticsEnabledState] = useState(() =>
    getStoredBoolean(STORAGE_KEY_HAPTICS, options.hapticsEnabled ?? true)
  );

  // Persist to localStorage
  const setSoundEnabled = useCallback((enabled: boolean) => {
    setSoundEnabledState(enabled);
    setStoredBoolean(STORAGE_KEY_SOUND, enabled);

    // Mute/unmute all loaded Howler sounds
    Object.values(deviceSoundInstances).forEach(s => s?.mute(!enabled));
  }, []);

  const setHapticsEnabled = useCallback((enabled: boolean) => {
    setHapticsEnabledState(enabled);
    setStoredBoolean(STORAGE_KEY_HAPTICS, enabled);
  }, []);

  // Initialize sound muting on mount
  useEffect(() => {
    Object.values(deviceSoundInstances).forEach(s => s?.mute(!soundEnabled));
  }, [soundEnabled]);

  // ========================================
  // Sound Functions
  // ========================================

  const playSuccess = useCallback(() => {
    if (soundEnabled) {
      safePlayDevice('success');
    }
  }, [soundEnabled]);

  const playError = useCallback(() => {
    if (soundEnabled) {
      safePlayDevice('error');
    }
  }, [soundEnabled]);

  const playClick = useCallback(() => {
    if (soundEnabled) {
      safePlayDevice('click');
    }
  }, [soundEnabled]);

  const playMagic = useCallback(() => {
    if (soundEnabled) {
      safePlayDevice('magic');
    }
  }, [soundEnabled]);

  // ========================================
  // Haptic Functions
  // ========================================

  const triggerHaptic = useCallback((style: HapticStyle) => {
    if (!hapticsEnabled) return;

    const haptics = getHapticsAPI();
    if (haptics) {
      // Use Capacitor Haptics
      haptics.impact({ style: style.toUpperCase() }).catch(() => {
        // Fallback to web vibration
        const duration = style === 'light' ? 10 : style === 'medium' ? 20 : 30;
        vibrateWeb(duration);
      });
    } else {
      // Web fallback
      const duration = style === 'light' ? 10 : style === 'medium' ? 20 : 30;
      vibrateWeb(duration);
    }
  }, [hapticsEnabled]);

  const triggerNotification = useCallback((type: NotificationType) => {
    if (!hapticsEnabled) return;

    const haptics = getHapticsAPI();
    if (haptics) {
      haptics.notification({ type: type.toUpperCase() }).catch(() => {
        // Fallback patterns
        const patterns: Record<NotificationType, number[]> = {
          success: [10, 50, 10], // Double tap
          warning: [20],         // Single pulse
          error: [20],           // Single pulse
        };
        vibrateWeb(patterns[type]);
      });
    } else {
      // Web fallback
      const patterns: Record<NotificationType, number[]> = {
        success: [10, 50, 10],
        warning: [20],
        error: [20],
      };
      vibrateWeb(patterns[type]);
    }
  }, [hapticsEnabled]);

  const hapticSuccess = useCallback(() => {
    triggerNotification('success');
  }, [triggerNotification]);

  const hapticError = useCallback(() => {
    triggerNotification('warning');
  }, [triggerNotification]);

  const hapticClick = useCallback(() => {
    triggerHaptic('light');
  }, [triggerHaptic]);

  const hapticMedium = useCallback(() => {
    triggerHaptic('medium');
  }, [triggerHaptic]);

  // ========================================
  // Combined Feedback Functions
  // ========================================

  const feedbackSuccess = useCallback(() => {
    playSuccess();
    hapticSuccess();
  }, [playSuccess, hapticSuccess]);

  const feedbackError = useCallback(() => {
    playError();
    hapticError();
  }, [playError, hapticError]);

  const feedbackClick = useCallback(() => {
    playClick();
    hapticClick();
  }, [playClick, hapticClick]);

  return {
    // Sound
    playSuccess,
    playError,
    playClick,
    playMagic,

    // Haptics
    hapticSuccess,
    hapticError,
    hapticClick,
    hapticMedium,

    // Combined
    feedbackSuccess,
    feedbackError,
    feedbackClick,

    // State
    soundEnabled,
    hapticsEnabled,
    setSoundEnabled,
    setHapticsEnabled,
  };
}

export default useDeviceFeedback;
