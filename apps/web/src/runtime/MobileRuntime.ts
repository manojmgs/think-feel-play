/**
 * MobileRuntime — Mobile-first governance layer.
 *
 * Enforces:
 *   - Portrait-first design
 *   - Large touch targets (48px minimum)
 *   - Low cognitive overload (max 4 items for ages 3-7)
 *   - Animation performance budgets per device tier
 *   - Responsive interaction rules
 *   - Low-end Android support (2GB RAM, 720p)
 *   - Accessibility safety
 *
 * Modules don't handle device adaptation — the runtime does.
 *
 * @module @pequemente/runtime/MobileRuntime
 */

import type { DeviceProfile, AnimationBudget } from './types';
import type { AgeGroup } from '@/components/game/_platform/types/ageBands';

// ─── DEVICE DETECTION ─────────────────────────────────────────────────────────

/**
 * Detect the current device profile.
 * Pure function of browser APIs — no side effects.
 */
export function detectDeviceProfile(): DeviceProfile {
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;
  const orientation = screenWidth > screenHeight ? 'landscape' : 'portrait';
  const touchCapable = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Device memory API (Chrome/Edge only)
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string } };
  const memoryMB = nav.deviceMemory ? nav.deviceMemory * 1024 : null;

  // Connection type
  const effectiveType = nav.connection?.effectiveType ?? 'unknown';
  const connectionType = effectiveType as DeviceProfile['connectionType'];

  // Tier classification
  const tier = classifyDeviceTier(memoryMB, screenWidth);

  return {
    tier,
    screenWidth,
    screenHeight,
    orientation,
    touchCapable,
    reducedMotion,
    memoryMB,
    connectionType,
  };
}

/**
 * Classify device into performance tiers.
 * Low: < 2GB RAM or < 360px width
 * Mid: 2-4GB RAM, 360-768px width
 * High: > 4GB RAM, > 768px width
 */
function classifyDeviceTier(
  memoryMB: number | null,
  screenWidth: number,
): DeviceProfile['tier'] {
  if (memoryMB !== null && memoryMB < 2048) return 'low';
  if (screenWidth < 360) return 'low';
  if (memoryMB !== null && memoryMB > 4096 && screenWidth > 768) return 'high';
  return 'mid';
}

// ─── ANIMATION BUDGETS ────────────────────────────────────────────────────────

/** Animation budgets per device tier. */
export const ANIMATION_BUDGETS: Readonly<Record<DeviceProfile['tier'], AnimationBudget>> = {
  low: {
    maxConcurrentAnimations: 2,
    maxDurationMs: 300,
    allowParticles: false,
    allowBlur: false,
    fps: 30,
  },
  mid: {
    maxConcurrentAnimations: 4,
    maxDurationMs: 500,
    allowParticles: true,
    allowBlur: false,
    fps: 60,
  },
  high: {
    maxConcurrentAnimations: 8,
    maxDurationMs: 1000,
    allowParticles: true,
    allowBlur: true,
    fps: 60,
  },
};

/**
 * Get the animation budget for the current device.
 * Respects reduced-motion preference (overrides to minimal).
 */
export function getAnimationBudget(device: DeviceProfile): AnimationBudget {
  if (device.reducedMotion) {
    return {
      maxConcurrentAnimations: 0,
      maxDurationMs: 0,
      allowParticles: false,
      allowBlur: false,
      fps: 30,
    };
  }
  return ANIMATION_BUDGETS[device.tier];
}

// ─── TOUCH TARGET GOVERNANCE ──────────────────────────────────────────────────

/** Minimum touch target sizes per age band (in px). */
export const MIN_TOUCH_TARGETS: Readonly<Record<AgeGroup, number>> = {
  '3-5': 64,   // Extra large for small/imprecise fingers
  '5-7': 56,   // Large
  '8-10': 48,  // Standard (WCAG minimum)
  '11-13': 44, // Standard
  '14-17': 44, // Standard
};

/** Get minimum touch target for an age group. */
export function getMinTouchTarget(ageGroup: AgeGroup): number {
  return MIN_TOUCH_TARGETS[ageGroup];
}

// ─── COGNITIVE LOAD GOVERNANCE ────────────────────────────────────────────────

/** Maximum simultaneous UI items per age band. */
export const MAX_UI_ITEMS: Readonly<Record<AgeGroup, number>> = {
  '3-5': 3,   // Pre-operational: minimal choices
  '5-7': 4,   // Transitional: limited working memory
  '8-10': 5,  // Concrete: expanding capacity
  '11-13': 6, // Formal-emerging: more options manageable
  '14-17': 8, // Formal: full working memory
};

/** Maximum text length (characters) for on-screen prompts per age band. */
export const MAX_PROMPT_LENGTH: Readonly<Record<AgeGroup, number>> = {
  '3-5': 40,    // Very short (TTS handles complexity)
  '5-7': 80,    // Short
  '8-10': 150,  // Medium
  '11-13': 250, // Full
  '14-17': 400, // Extended
};

// ─── LAYOUT CONTRACTS ─────────────────────────────────────────────────────────

/** Standard layout dimensions for game content. */
export interface LayoutContract {
  /** Maximum content width (px). */
  readonly maxContentWidth: number;
  /** Padding around content (px). */
  readonly contentPadding: number;
  /** Bottom safe area for navigation (px). */
  readonly bottomSafeArea: number;
  /** Top safe area for status bar (px). */
  readonly topSafeArea: number;
}

/** Layout contracts per screen size. */
export function getLayoutContract(screenWidth: number): LayoutContract {
  if (screenWidth < 375) {
    // Small phones (SE, older Android)
    return { maxContentWidth: 320, contentPadding: 12, bottomSafeArea: 60, topSafeArea: 44 };
  }
  if (screenWidth < 768) {
    // Standard phones
    return { maxContentWidth: 400, contentPadding: 16, bottomSafeArea: 72, topSafeArea: 48 };
  }
  if (screenWidth < 1024) {
    // Tablets
    return { maxContentWidth: 600, contentPadding: 24, bottomSafeArea: 80, topSafeArea: 48 };
  }
  // Desktop
  return { maxContentWidth: 800, contentPadding: 32, bottomSafeArea: 0, topSafeArea: 0 };
}

// ─── RESPONSIVE INTERACTION RULES ─────────────────────────────────────────────

/** Feedback timing requirements per age band (in ms). */
export const FEEDBACK_TIMING: Readonly<Record<AgeGroup, { maxDelayMs: number; displayMs: number }>> = {
  '3-5': { maxDelayMs: 1500, displayMs: 3000 },  // Immediate, long display
  '5-7': { maxDelayMs: 2000, displayMs: 2500 },  // Fast, visible
  '8-10': { maxDelayMs: 2500, displayMs: 2000 }, // Standard
  '11-13': { maxDelayMs: 3000, displayMs: 1500 }, // Can wait briefly
  '14-17': { maxDelayMs: 3000, displayMs: 1500 }, // Standard adult-like
};

// ─── ORIENTATION LOCK ─────────────────────────────────────────────────────────

/**
 * Request portrait orientation lock (if supported).
 * Fails silently on desktop or when API is unavailable.
 */
export async function requestPortraitLock(): Promise<boolean> {
  try {
    const screen = window.screen as unknown as ScreenOrientation & { orientation?: { lock?: (o: string) => Promise<void> } };
    if (screen.orientation?.lock) {
      await screen.orientation.lock('portrait');
      return true;
    }
  } catch {
    // API not available or permission denied — silent fallback
  }
  return false;
}
