/**
 * useModuleMobile — Mobile governance hook for modules.
 *
 * Provides device-aware configuration:
 *   - Animation budgets (respects low-end devices)
 *   - Layout contracts (responsive sizing)
 *   - Orientation state
 *   - Touch capability detection
 *
 * @example
 * function MyGame() {
 *   const mobile = useModuleMobile();
 *
 *   return (
 *     <motion.div
 *       animate={mobile.animationBudget.allowParticles ? particleAnim : simpleAnim}
 *       style={{ maxWidth: mobile.layout.maxContentWidth }}
 *     >
 *       ...
 *     </motion.div>
 *   );
 * }
 */

import { useMemo, useSyncExternalStore } from 'react';
import {
  detectDeviceProfile,
  getAnimationBudget,
  getLayoutContract,
  type LayoutContract,
} from '../MobileRuntime';
import type { DeviceProfile, AnimationBudget } from '../types';

export interface UseModuleMobileReturn {
  /** Full device profile (tier, screen, touch, etc.). */
  readonly device: DeviceProfile;
  /** Animation budget for current device. */
  readonly animationBudget: AnimationBudget;
  /** Layout contract for current screen size. */
  readonly layout: LayoutContract;
  /** Whether the device is in portrait orientation. */
  readonly isPortrait: boolean;
  /** Whether touch input is available. */
  readonly isTouchDevice: boolean;
  /** Whether the user prefers reduced motion. */
  readonly prefersReducedMotion: boolean;
  /** Device performance tier. */
  readonly tier: DeviceProfile['tier'];
}

// External store for window resize
function subscribeToResize(callback: () => void): () => void {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

function getWindowWidth(): number {
  return window.innerWidth;
}

export function useModuleMobile(): UseModuleMobileReturn {
  // React 18+ external store for resize
  const screenWidth = useSyncExternalStore(subscribeToResize, getWindowWidth);

  return useMemo(() => {
    const device = detectDeviceProfile();
    const animationBudget = getAnimationBudget(device);
    const layout = getLayoutContract(screenWidth);

    return {
      device,
      animationBudget,
      layout,
      isPortrait: device.orientation === 'portrait',
      isTouchDevice: device.touchCapable,
      prefersReducedMotion: device.reducedMotion,
      tier: device.tier,
    };
  }, [screenWidth]);
}
