/**
 * Santa's Delivery - Mobile Touch & Haptic System
 *
 * Professional mobile-first optimizations including:
 * - Haptic feedback for actions
 * - Larger tap targets
 * - Swipe gestures for route planning
 * - Pinch-to-zoom for complex maps
 * - Performance safeguards
 */

import React from 'react';
import { PanInfo, motion } from 'framer-motion';

export interface TouchConfig {
  hapticEnabled: boolean;
  largerTargets: boolean;
  swipeGestures: boolean;
  pinchToZoom: boolean;
  reduceMotion: boolean;
}

export interface HapticPattern {
  type: 'light' | 'medium' | 'heavy' | 'selection' | 'impact' | 'notification';
  duration?: number;
}

// Default mobile-optimized configuration
export const DEFAULT_MOBILE_CONFIG: TouchConfig = {
  hapticEnabled: true,
  largerTargets: true,
  swipeGestures: true,
  pinchToZoom: true,
  reduceMotion: false
};

class SantaMobileSystem {
  private config: TouchConfig;
  private isIOS: boolean;
  private isAndroid: boolean;
  private supportsHaptics: boolean;

  constructor(config: TouchConfig = DEFAULT_MOBILE_CONFIG) {
    this.config = config;
    this.isIOS = typeof window !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
    this.isAndroid = typeof window !== 'undefined' && /Android/.test(navigator.userAgent);
    this.supportsHaptics = this.checkHapticSupport();

    this.initialize();
  }

  private checkHapticSupport(): boolean {
    if (typeof window === 'undefined') return false;

    // iOS Haptic Feedback API
    if (this.isIOS && 'DeviceMotionEvent' in window) {
      return true;
    }

    // Web Vibration API (Android and some other devices)
    return 'vibrate' in navigator;
  }

  private initialize(): void {
    if (typeof window === 'undefined') return;

    // Check for reduced motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      this.config.reduceMotion = true;
      this.config.hapticEnabled = false; // Respect accessibility preference
    }

    // Prevent zoom on double-tap for better game experience
    this.preventDoubleTapZoom();
  }

  private preventDoubleTapZoom(): void {
    if (typeof document === 'undefined') return;

    let lastTouchEnd = 0;
    document.addEventListener('touchend', (event) => {
      const now = new Date().getTime();
      if (now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    }, false);
  }

  // Haptic feedback methods
  triggerHaptic(pattern: HapticPattern): void {
    if (!this.config.hapticEnabled || !this.supportsHaptics) return;

    try {
      if (this.isIOS && (window as any).DeviceMotionEvent?.requestPermission) {
        this.triggerIOSHaptic(pattern);
      } else if (navigator.vibrate) {
        this.triggerWebVibration(pattern);
      }
    } catch (error) {
      console.warn('Haptic feedback failed:', error);
    }
  }

  private triggerIOSHaptic(pattern: HapticPattern): void {
    // iOS Haptic Feedback using the Taptic Engine (requires user permission)

    // Use Web Vibration API as fallback for iOS
    if (navigator.vibrate) {
      const duration = this.getVibrationPattern(pattern.type);
      navigator.vibrate(duration);
    }
  }

  private triggerWebVibration(pattern: HapticPattern): void {
    const vibrationPattern = this.getVibrationPattern(pattern.type);
    navigator.vibrate(vibrationPattern);
  }

  private getHapticIntensity(type: HapticPattern['type']): number {
    const intensities = {
      light: 0.3,
      medium: 0.6,
      heavy: 1.0,
      selection: 0.2,
      impact: 0.8,
      notification: 0.5
    };
    return intensities[type] || 0.5;
  }

  private getVibrationPattern(type: HapticPattern['type']): number | number[] {
    const patterns = {
      light: 50,
      medium: 100,
      heavy: 200,
      selection: 25,
      impact: [50, 30, 100],
      notification: [100, 50, 100]
    };
    return patterns[type] || 100;
  }

  // Touch target size helpers
  getTouchTargetSize(base: number): number {
    if (!this.config.largerTargets) return base;

    // Apple's recommended minimum 44px, Android 48px
    const minimumSize = this.isIOS ? 44 : 48;
    return Math.max(base, minimumSize);
  }

  getTouchTargetStyle(baseSize: number): React.CSSProperties {
    const size = this.getTouchTargetSize(baseSize);
    return {
      minWidth: `${size}px`,
      minHeight: `${size}px`,
      padding: `${Math.max(0, (size - baseSize) / 2)}px`
    };
  }

  // Performance detection
  detectLowEndDevice(): boolean {
    if (typeof navigator === 'undefined') return false;

    // Check for hardware concurrency (CPU cores)
    const cores = navigator.hardwareConcurrency || 1;
    if (cores <= 2) return true;

    // Check for device memory (if available)
    const memory = (navigator as any).deviceMemory;
    if (memory && memory <= 2) return true;

    // Check connection type
    const connection = (navigator as any).connection;
    if (connection && (connection.effectiveType === '2g' || connection.effectiveType === '3g')) {
      return true;
    }

    return false;
  }

  // Gesture utilities
  isSwipeGesture(info: PanInfo): { isSwipe: boolean; direction?: 'up' | 'down' | 'left' | 'right' } {
    if (!this.config.swipeGestures) return { isSwipe: false };

    const { velocity, offset } = info;
    const minVelocity = 300;
    const minDistance = 50;

    const isHorizontalSwipe = Math.abs(velocity.x) > minVelocity && Math.abs(offset.x) > minDistance;
    const isVerticalSwipe = Math.abs(velocity.y) > minVelocity && Math.abs(offset.y) > minDistance;

    if (isHorizontalSwipe && Math.abs(velocity.x) > Math.abs(velocity.y)) {
      return {
        isSwipe: true,
        direction: velocity.x > 0 ? 'right' : 'left'
      };
    }

    if (isVerticalSwipe && Math.abs(velocity.y) > Math.abs(velocity.x)) {
      return {
        isSwipe: true,
        direction: velocity.y > 0 ? 'down' : 'up'
      };
    }

    return { isSwipe: false };
  }
}

// Hook for mobile optimizations
export const useSantaMobile = (customConfig?: Partial<TouchConfig>) => {
  const [mobileSystem] = React.useState(() =>
    new SantaMobileSystem({ ...DEFAULT_MOBILE_CONFIG, ...customConfig })
  );

  const triggerHaptic = React.useCallback((pattern: HapticPattern) => {
    mobileSystem.triggerHaptic(pattern);
  }, [mobileSystem]);

  const getTouchTargetStyle = React.useCallback((baseSize: number) => {
    return mobileSystem.getTouchTargetStyle(baseSize);
  }, [mobileSystem]);

  const isLowEndDevice = React.useMemo(() => {
    return mobileSystem.detectLowEndDevice();
  }, [mobileSystem]);

  return {
    triggerHaptic,
    getTouchTargetStyle,
    isLowEndDevice,
    isSwipeGesture: mobileSystem.isSwipeGesture.bind(mobileSystem)
  };
};

// Enhanced button component with mobile optimizations
interface SantaMobileButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  hapticPattern?: HapticPattern;
  baseSize?: number;
  className?: string;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}

export const SantaMobileButton: React.FC<SantaMobileButtonProps> = ({
  children,
  onClick,
  hapticPattern = { type: 'selection' },
  baseSize = 40,
  className = '',
  disabled = false,
  variant = 'primary'
}) => {
  const { triggerHaptic, getTouchTargetStyle } = useSantaMobile();

  const handleClick = () => {
    if (disabled) return;

    triggerHaptic(hapticPattern);
    onClick();
  };

  const variantStyles = {
    primary: 'bg-red-500 hover:bg-red-600 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white'
  };

  return (
    <motion.button
      className={`
        rounded-lg font-semibold transition-colors duration-200 
        disabled:opacity-50 disabled:cursor-not-allowed
        active:scale-95 transform
        ${variantStyles[variant]}
        ${className}
      `}
      style={getTouchTargetStyle(baseSize)}
      onClick={handleClick}
      disabled={disabled}
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      transition={{ duration: 0.1 }}
    >
      {children}
    </motion.button>
  );
};

// Swipeable route planner component
interface SwipeableRoutePlannerProps {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  children: React.ReactNode;
  className?: string;
}

export const SwipeableRoutePlanner: React.FC<SwipeableRoutePlannerProps> = ({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  children,
  className = ''
}) => {
  const { isSwipeGesture, triggerHaptic } = useSantaMobile();

  const handlePanEnd = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipe = isSwipeGesture(info);

    if (swipe.isSwipe) {
      triggerHaptic({ type: 'light' });

      switch (swipe.direction) {
        case 'left':
          onSwipeLeft?.();
          break;
        case 'right':
          onSwipeRight?.();
          break;
        case 'up':
          onSwipeUp?.();
          break;
        case 'down':
          onSwipeDown?.();
          break;
      }
    }
  };

  return (
    <motion.div
      className={`${className} touch-pan-y`}
      onPanEnd={handlePanEnd}
      drag={false} // We handle gestures manually
    >
      {children}
    </motion.div>
  );
};

// Performance monitoring component
export const MobilePerformanceMonitor: React.FC<{
  onLowPerformance?: (fps: number) => void;
  children: React.ReactNode;
}> = ({ onLowPerformance, children }) => {
  const { isLowEndDevice } = useSantaMobile();
  const [fps, setFps] = React.useState(60);

  React.useEffect(() => {
    if (!isLowEndDevice) return;

    let frameCount = 0;
    let lastTime = performance.now();
    let animationFrame: number;

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();

      if (currentTime - lastTime >= 1000) {
        const currentFps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        setFps(currentFps);

        if (currentFps < 30) {
          onLowPerformance?.(currentFps);
        }

        frameCount = 0;
        lastTime = currentTime;
      }

      animationFrame = requestAnimationFrame(measureFPS);
    };

    animationFrame = requestAnimationFrame(measureFPS);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [isLowEndDevice, onLowPerformance]);

  return (
    <div data-performance={isLowEndDevice ? 'low' : 'normal'} data-fps={fps}>
      {children}
    </div>
  );
};
