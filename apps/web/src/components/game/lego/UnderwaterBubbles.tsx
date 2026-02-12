import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface Bubble {
  id: number;
  size: number;
  left: number;
  delay: number;
  duration: number;
  opacity: number;
}

interface Seaweed {
  id: number;
  left: number;
  height: number;
  delay: number;
}

const UnderwaterBubbles = () => {
  const bubbles = useMemo<Bubble[]>(() => {
    return Array.from({ length: 25 }, (_, i) => ({
      id: i,
      size: Math.random() * 20 + 8,
      left: Math.random() * 100,
      delay: Math.random() * 8,
      duration: Math.random() * 6 + 8,
      opacity: Math.random() * 0.4 + 0.2,
    }));
  }, []);

  const seaweeds = useMemo<Seaweed[]>(() => {
    return Array.from({ length: 6 }, (_, i) => ({
      id: i,
      left: 10 + i * 15 + Math.random() * 10,
      height: Math.random() * 60 + 80,
      delay: Math.random() * 2,
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Underwater gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-cyan-400/20 via-teal-500/10 to-blue-900/30" />
      
      {/* Wavy light rays from surface */}
      <div className="absolute top-0 left-0 w-full h-48 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <motion.div
            key={`ray-${i}`}
            className="absolute top-0 h-full"
            style={{
              left: `${i * 25}%`,
              width: '15%',
              background: 'linear-gradient(180deg, rgba(255,255,255,0.3) 0%, transparent 100%)',
              transformOrigin: 'top center',
            }}
            animate={{
              skewX: [-10, 10, -10],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 4 + i,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.5,
            }}
          />
        ))}
      </div>

      {/* Floating bubbles */}
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute rounded-full"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: `${bubble.left}%`,
            bottom: '-50px',
            background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), rgba(173,216,230,0.4))',
            boxShadow: 'inset -2px -2px 4px rgba(255,255,255,0.5), 0 0 8px rgba(173,216,230,0.3)',
          }}
          animate={{
            y: [0, -window.innerHeight - 100],
            x: [0, Math.sin(bubble.id) * 30, 0],
            scale: [1, 1.1, 0.9, 1],
          }}
          transition={{
            y: {
              duration: bubble.duration,
              repeat: Infinity,
              ease: 'linear',
              delay: bubble.delay,
            },
            x: {
              duration: bubble.duration / 2,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: bubble.delay,
            },
            scale: {
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            },
          }}
        />
      ))}

      {/* Seaweed at bottom */}
      <div className="absolute bottom-0 left-0 w-full h-32">
        {seaweeds.map((seaweed) => (
          <motion.div
            key={seaweed.id}
            className="absolute bottom-0"
            style={{
              left: `${seaweed.left}%`,
              width: '20px',
              height: seaweed.height,
              background: 'linear-gradient(180deg, #2d5a45 0%, #1a3d2e 100%)',
              borderRadius: '50% 50% 0 0',
              transformOrigin: 'bottom center',
            }}
            animate={{
              skewX: [-5, 5, -5],
              scaleY: [1, 1.05, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: seaweed.delay,
            }}
          />
        ))}
      </div>

      {/* Floating sparkles (pearls) */}
      {[...Array(8)].map((_, i) => (
        <motion.div
          key={`sparkle-${i}`}
          className="absolute w-3 h-3 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: 'radial-gradient(circle, #fff 0%, #ffd700 50%, transparent 70%)',
            boxShadow: '0 0 10px rgba(255,215,0,0.6)',
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            delay: i * 0.4,
          }}
        />
      ))}
    </div>
  );
};

export default UnderwaterBubbles;
