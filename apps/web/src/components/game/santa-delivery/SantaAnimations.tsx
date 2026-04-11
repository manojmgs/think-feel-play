/**
 * Santa's Delivery - Lottie Animation Components
 *
 * Lightweight micro-animations for key game moments
 * Lazy-loaded for performance on mobile devices
 */

import React, { Suspense, memo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Lazy load Lottie to reduce bundle size
const Lottie = React.lazy(() => import('lottie-react'));

export interface SantaLottieProps {
  trigger: boolean;
  onComplete?: () => void;
  size?: 'small' | 'medium' | 'large';
  className?: string;
}

interface AnimationConfig {
  animationData: unknown; // Will be loaded dynamically
  loop: boolean;
  autoplay: boolean;
  size: { width: number; height: number };
}

// Animation configurations
const ANIMATIONS: Record<string, Partial<AnimationConfig>> = {
  giftBoxOpening: {
    loop: false,
    autoplay: true,
    size: { width: 80, height: 80 }
  },
  confettiBurst: {
    loop: false,
    autoplay: true,
    size: { width: 120, height: 120 }
  },
  snowfall: {
    loop: true,
    autoplay: true,
    size: { width: 200, height: 150 }
  },
  starBurst: {
    loop: false,
    autoplay: true,
    size: { width: 60, height: 60 }
  },
  sleighSparkle: {
    loop: true,
    autoplay: true,
    size: { width: 40, height: 40 }
  }
};

const SIZE_MULTIPLIERS = {
  small: 0.7,
  medium: 1.0,
  large: 1.4
};

// Fallback component when Lottie fails to load
const AnimationFallback: React.FC<{
  type: string;
  size: { width: number; height: number };
  className?: string;
}> = memo(({ type, size, className }) => {
  const fallbackEmojis: Record<string, string> = {
    giftBoxOpening: '🎁',
    confettiBurst: '🎉',
    snowfall: '❄️',
    starBurst: '⭐',
    sleighSparkle: '✨'
  };

  return (
    <motion.div
      className={`flex items-center justify-center ${className || ''}`}
      style={size}
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={{ scale: 0, rotate: 180 }}
      transition={{ duration: 0.6, type: 'spring', bounce: 0.3 }}
    >
      <span className="text-4xl" role="img" aria-label={type}>
        {fallbackEmojis[type] || '✨'}
      </span>
    </motion.div>
  );
});

AnimationFallback.displayName = 'AnimationFallback';

// Base Lottie animation component
const SantaLottieAnimation: React.FC<SantaLottieProps & {
  animationType: string;
  animationData?: unknown;
}> = memo(({
  trigger,
  onComplete,
  size = 'medium',
  className,
  animationType,
  animationData
}) => {
  const config = ANIMATIONS[animationType];
  if (!config || !animationData) {
    return null;
  }

  const sizeMultiplier = SIZE_MULTIPLIERS[size];
  const animationSize = {
    width: config.size!.width * sizeMultiplier,
    height: config.size!.height * sizeMultiplier
  };

  return (
    <AnimatePresence>
      {trigger && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.3 }}
          className={`pointer-events-none ${className || ''}`}
        >
          <Suspense fallback={
            <AnimationFallback
              type={animationType}
              size={animationSize}
              className={className}
            />
          }>
            <Lottie
              animationData={animationData}
              loop={config.loop}
              autoplay={config.autoplay}
              style={animationSize}
              onComplete={onComplete}
            />
          </Suspense>
        </motion.div>
      )}
    </AnimatePresence>
  );
});

SantaLottieAnimation.displayName = 'SantaLottieAnimation';

// Specific animation components
export const GiftBoxOpeningAnimation: React.FC<SantaLottieProps> = memo((props) => {
  // In a real implementation, you would import the actual Lottie JSON
  // For now, we'll use a fallback approach
  const animationData = null; // TODO: Load actual Lottie JSON

  return (
    <SantaLottieAnimation
      {...props}
      animationType="giftBoxOpening"
      animationData={animationData}
    />
  );
});

export const ConfettiBurstAnimation: React.FC<SantaLottieProps> = memo((props) => {
  const animationData = null; // TODO: Load actual Lottie JSON

  return (
    <SantaLottieAnimation
      {...props}
      animationType="confettiBurst"
      animationData={animationData}
    />
  );
});

export const SnowfallAnimation: React.FC<SantaLottieProps> = memo((props) => {
  const animationData = null; // TODO: Load actual Lottie JSON

  return (
    <SantaLottieAnimation
      {...props}
      animationType="snowfall"
      animationData={animationData}
    />
  );
});

export const StarBurstAnimation: React.FC<SantaLottieProps> = memo((props) => {
  const animationData = null; // TODO: Load actual Lottie JSON

  return (
    <SantaLottieAnimation
      {...props}
      animationType="starBurst"
      animationData={animationData}
    />
  );
});

export const SleighSparkleAnimation: React.FC<SantaLottieProps> = memo((props) => {
  const animationData = null; // TODO: Load actual Lottie JSON

  return (
    <SantaLottieAnimation
      {...props}
      animationType="sleighSparkle"
      animationData={animationData}
    />
  );
});

// Fallback CSS-only animations for when Lottie isn't available
export const CSSFallbackAnimations = {
  sparkle: 'animate-pulse',
  bounce: 'animate-bounce',
  spin: 'animate-spin',
  ping: 'animate-ping'
};

// Performance-aware animation trigger
export const useSantaAnimationTrigger = (
  condition: boolean,
  delay: number = 0
): boolean => {
  const [triggered, setTriggered] = React.useState(false);

  React.useEffect(() => {
    if (condition && !triggered) {
      const timer = setTimeout(() => {
        // Check if user prefers reduced motion
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!prefersReducedMotion) {
          setTriggered(true);
        }
      }, delay);

      return () => clearTimeout(timer);
    }
  }, [condition, triggered, delay]);

  React.useEffect(() => {
    if (!condition) {
      setTriggered(false);
    }
  }, [condition]);

  return triggered;
};
