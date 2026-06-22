/**
 * Santa's Delivery - Path Animation System
 *
 * Professional sleigh movement along game paths with easing curves,
 * particle trails, and mobile-optimized performance
 */

import React, { useMemo } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'framer-motion';
import type { MapNode, MapEdge, VehicleType } from './types';

export interface PathAnimationProps {
  nodes: MapNode[];
  edges: MapEdge[];
  currentRoute: string[];
  isAnimating: boolean;
  vehicle: VehicleType;
  onNodeReached?: (nodeId: string) => void;
  onAnimationComplete?: () => void;
}

export interface SleighPosition {
  x: number;
  y: number;
  rotation: number;
  scale: number;
}

interface PathSegment {
  from: MapNode;
  to: MapNode;
  edge: MapEdge;
  path: string;
  distance: number;
}

// Vehicle-specific animation configurations
const VEHICLE_CONFIGS = {
  walk: {
    emoji: '🚶‍♂️',
    speed: 1.0,
    trail: false,
    bounce: 0.1
  },
  slowSleigh: {
    emoji: '🛷',
    speed: 1.2,
    trail: true,
    bounce: 0.05
  },
  fastCar: {
    emoji: '🚗',
    speed: 1.8,
    trail: true,
    bounce: 0.02
  },
  rocket: {
    emoji: '🚀',
    speed: 3.0,
    trail: true,
    bounce: 0
  }
};

// Path type effects
const PATH_EFFECTS = {
  clear: { speedMultiplier: 1.0, trail: 'normal', shake: 0 },
  snowy: { speedMultiplier: 0.7, trail: 'snow', shake: 0.5 },
  icy: { speedMultiplier: 0.5, trail: 'ice', shake: 1.0 },
  toll: { speedMultiplier: 1.2, trail: 'sparkle', shake: 0 },
  blocked: { speedMultiplier: 0, trail: 'none', shake: 0 }
};

// Calculate smooth path between two points
const createSmoothPath = (from: MapNode, to: MapNode, pathType: string): string => {
  const dx = to.position.x - from.position.x;
  const dy = to.position.y - from.position.y;

  // Add curve based on path type
  const curviness = pathType === 'icy' ? 20 : pathType === 'snowy' ? 10 : 5;
  const midX = from.position.x + dx / 2;
  const midY = from.position.y + dy / 2 + (dx > 0 ? -curviness : curviness);

  return `M ${from.position.x} ${from.position.y} Q ${midX} ${midY} ${to.position.x} ${to.position.y}`;
};

// Trail particle component
const TrailParticle: React.FC<{
  x: number;
  y: number;
  type: string;
  index: number;
}> = ({ x, y, type, index }) => {
  const particles = {
    normal: '💨',
    snow: '❄️',
    ice: '💎',
    sparkle: '✨',
    none: ''
  };

  if (type === 'none') return null;

  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ x, y }}
      initial={{ opacity: 0.8, scale: 1 }}
      animate={{
        opacity: 0,
        scale: 0.5,
        y: y + (type === 'snow' ? 10 : -5)
      }}
      transition={{
        duration: 1 + index * 0.1,
        ease: 'easeOut'
      }}
    >
      <span className="text-lg">
        {particles[type as keyof typeof particles]}
      </span>
    </motion.div>
  );
};

// Animated sleigh component
const AnimatedSleigh: React.FC<{
  vehicle: VehicleType;
  position: SleighPosition;
  pathType: string;
  isMoving: boolean;
}> = ({ vehicle, position, pathType, isMoving }) => {
  const config = VEHICLE_CONFIGS[vehicle];
  const effect = PATH_EFFECTS[pathType as keyof typeof PATH_EFFECTS];

  // Add shake effect for icy paths
  const shakeAnimation = effect.shake > 0 && isMoving ? {
    x: [0, -effect.shake, effect.shake, 0],
    y: [0, effect.shake, -effect.shake, 0]
  } : {};

  return (
    <motion.div
      className="absolute z-10 flex items-center justify-center"
      style={{
        x: position.x - 20,
        y: position.y - 20,
        rotate: position.rotation
      }}
      animate={{
        scale: isMoving ? [1, 1.1, 1] : 1,
        ...shakeAnimation
      }}
      transition={{
        scale: { duration: 0.5, repeat: isMoving ? Infinity : 0 },
        ...Object.keys(shakeAnimation).length > 0 ? { duration: 0.1, repeat: Infinity } : {}
      }}
    >
      <div className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center">
        <span className="text-2xl">{config.emoji}</span>
      </div>

      {/* Speed lines for fast vehicles */}
      {isMoving && config.speed > 1.5 && (
        <motion.div
          className="absolute -left-8 flex flex-col space-y-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.3, repeat: Infinity }}
        >
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="w-4 h-0.5 bg-yellow-400 rounded"
              style={{ width: `${20 - i * 2}px` }}
            />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
};

// Main path animation component
export const SantaPathAnimation: React.FC<PathAnimationProps> = ({
  nodes,
  edges,
  currentRoute,
  isAnimating,
  vehicle,
  onNodeReached,
  onAnimationComplete
}) => {
  const [currentSegmentIndex, setCurrentSegmentIndex] = React.useState(0);
  const [trailParticles, setTrailParticles] = React.useState<Array<{
    id: string;
    x: number;
    y: number;
    type: string;
    timestamp: number;
  }>>([]);

  // Calculate path segments from route
  const pathSegments = useMemo((): PathSegment[] => {
    const segments: PathSegment[] = [];

    for (let i = 0; i < currentRoute.length - 1; i++) {
      const fromNodeId = currentRoute[i];
      const toNodeId = currentRoute[i + 1];

      const fromNode = nodes.find(n => n.id === fromNodeId);
      const toNode = nodes.find(n => n.id === toNodeId);
      const edge = edges.find(e =>
        (e.from === fromNodeId && e.to === toNodeId) ||
        (e.from === toNodeId && e.to === fromNodeId)
      );

      if (fromNode && toNode && edge) {
        const distance = Math.sqrt(
          Math.pow(toNode.position.x - fromNode.position.x, 2) +
          Math.pow(toNode.position.y - fromNode.position.y, 2)
        );

        segments.push({
          from: fromNode,
          to: toNode,
          edge,
          path: createSmoothPath(fromNode, toNode, edge.type),
          distance
        });
      }
    }

    return segments;
  }, [currentRoute, nodes, edges]);

  // Calculate total animation duration
  const totalDuration = useMemo(() => {
    const config = VEHICLE_CONFIGS[vehicle];
    return pathSegments.reduce((total, segment) => {
      const effect = PATH_EFFECTS[segment.edge.type as keyof typeof PATH_EFFECTS];
      const segmentTime = (segment.distance / 100) * (2 / config.speed) * (1 / effect.speedMultiplier);
      return total + Math.max(segmentTime, 0.5); // Minimum 0.5s per segment
    }, 0);
  }, [pathSegments, vehicle]);

  // Motion values for smooth animation
  const progress = useMotionValue(0);

  // Calculate current position along path
  const sleighPosition = useTransform(progress, (value) => {
    if (pathSegments.length === 0) {
      return { x: 0, y: 0, rotation: 0, scale: 1 };
    }

    const segmentProgress = value * pathSegments.length;
    const segmentIndex = Math.floor(segmentProgress);
    const localProgress = segmentProgress - segmentIndex;

    const currentSegment = pathSegments[Math.min(segmentIndex, pathSegments.length - 1)];
    const { from, to } = currentSegment;

    // Interpolate position
    const x = from.position.x + (to.position.x - from.position.x) * localProgress;
    const y = from.position.y + (to.position.y - from.position.y) * localProgress;

    // Calculate rotation based on direction
    const dx = to.position.x - from.position.x;
    const dy = to.position.y - from.position.y;
    const rotation = Math.atan2(dy, dx) * (180 / Math.PI);

    return { x, y, rotation, scale: 1 };
  });

  // Handle animation
  React.useEffect(() => {
    if (!isAnimating || pathSegments.length === 0) return;

    const config = VEHICLE_CONFIGS[vehicle];

    // Start animation
    progress.set(1, {
      type: 'tween',
      duration: totalDuration,
      ease: [0.25, 0.1, 0.25, 1], // Custom easing curve
      onUpdate: (latest) => {
        // Trigger node reached callbacks
        const segmentProgress = latest * pathSegments.length;
        const segmentIndex = Math.floor(segmentProgress);

        if (segmentIndex !== currentSegmentIndex && segmentIndex < pathSegments.length) {
          setCurrentSegmentIndex(segmentIndex);
          const reachedNode = pathSegments[segmentIndex].to;
          onNodeReached?.(reachedNode.id);
        }

        // Add trail particles
        if (config.trail && latest > 0) {
          const currentPos = sleighPosition.get();
          const currentSegment = pathSegments[Math.min(segmentIndex, pathSegments.length - 1)];
          const effect = PATH_EFFECTS[currentSegment.edge.type as keyof typeof PATH_EFFECTS];

          setTrailParticles(prev => [
            ...prev.filter(p => Date.now() - p.timestamp < 2000), // Keep particles for 2s
            {
              id: `${Date.now()}-${Math.random()}`,
              x: currentPos.x,
              y: currentPos.y,
              type: effect.trail,
              timestamp: Date.now()
            }
          ]);
        }
      },
      onComplete: () => {
        onAnimationComplete?.();
      }
    } as any);

    return () => {
      progress.stop();
    };
  }, [isAnimating, pathSegments, vehicle, totalDuration, progress, sleighPosition, currentSegmentIndex, onNodeReached, onAnimationComplete]);

  // Reset progress when route changes
  React.useEffect(() => {
    progress.set(0);
    setCurrentSegmentIndex(0);
    setTrailParticles([]);
  }, [currentRoute, progress]);

  const currentPosition = sleighPosition.get();
  const currentSegment = pathSegments[Math.min(currentSegmentIndex, pathSegments.length - 1)];

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Path visualization */}
      <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
        {pathSegments.map((segment, index) => (
          <motion.path
            key={`${segment.from.id}-${segment.to.id}`}
            d={segment.path}
            stroke={index <= currentSegmentIndex ? "#ef4444" : "#e5e7eb"}
            strokeWidth="3"
            fill="none"
            strokeDasharray={segment.edge.type === 'blocked' ? "5,5" : "none"}
            opacity={segment.edge.type === 'blocked' ? 0.5 : 1}
            initial={{ pathLength: 0 }}
            animate={{
              pathLength: index < currentSegmentIndex ? 1 : index === currentSegmentIndex ? progress.get() * pathSegments.length - currentSegmentIndex : 0
            }}
            transition={{ duration: 0.5 }}
          />
        ))}
      </svg>

      {/* Trail particles */}
      <AnimatePresence>
        {trailParticles.map((particle, index) => (
          <TrailParticle
            key={particle.id}
            x={particle.x}
            y={particle.y}
            type={particle.type}
            index={index}
          />
        ))}
      </AnimatePresence>

      {/* Animated sleigh */}
      <AnimatedSleigh
        vehicle={vehicle}
        position={currentPosition}
        pathType={currentSegment?.edge.type || 'clear'}
        isMoving={isAnimating}
      />
    </div>
  );
};

// Performance monitoring hook
export const usePathAnimationPerformance = () => {
  const [fps, setFps] = React.useState(60);
  const [isLowPerformance, setIsLowPerformance] = React.useState(false);

  React.useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();
    let animationFrame: number;

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();

      if (currentTime - lastTime >= 1000) {
        const currentFps = Math.round((frameCount * 1000) / (currentTime - lastTime));
        setFps(currentFps);
        setIsLowPerformance(currentFps < 30);

        frameCount = 0;
        lastTime = currentTime;
      }

      animationFrame = requestAnimationFrame(measureFPS);
    };

    animationFrame = requestAnimationFrame(measureFPS);

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return { fps, isLowPerformance };
};
