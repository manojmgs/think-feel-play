import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

type WeatherType = 'snow' | 'rain' | 'clear';

interface WeatherOverlayProps {
  type: WeatherType;
  intensity?: 'light' | 'medium' | 'heavy';
}

export function WeatherOverlay({ type, intensity = 'medium' }: WeatherOverlayProps) {
  const [particles, setParticles] = useState<number[]>([]);

  useEffect(() => {
    // Reduce particle count for performance on mobile
    const count = intensity === 'light' ? 20 : intensity === 'medium' ? 40 : 80;
    setParticles(Array.from({ length: count }, (_, i) => i));
  }, [intensity]);

  if (type === 'clear') return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((i) => (
        <WeatherParticle key={i} type={type} />
      ))}
    </div>
  );
}

function WeatherParticle({ type }: { type: 'snow' | 'rain' }) {
  // Randomize start position details
  const randomX = Math.random() * 100; // %
  const randomDelay = Math.random() * 5; // s
  const randomDuration = Math.random() * 3 + 2; // 2-5s

  if (type === 'snow') {
    const size = Math.random() * 4 + 2; // 2-6px
    return (
      <motion.div
        initial={{ y: -10, x: `${randomX}%`, opacity: 0 }}
        animate={{
          y: '100vh',
          x: [`${randomX}%`, `${randomX + (Math.random() * 10 - 5)}%`], // slight drift
          opacity: [0, 0.8, 0]
        }}
        transition={{
          duration: randomDuration + 2, // Slower for snow
          repeat: Infinity,
          delay: randomDelay,
          ease: "linear"
        }}
        style={{
          position: 'absolute',
          top: -10,
          left: 0,
          width: size,
          height: size,
          backgroundColor: 'white',
          borderRadius: '50%',
          filter: 'blur(1px)',
        }}
      />
    );
  }

  // Rain
  return (
    <motion.div
      initial={{ y: -20, x: `${randomX}%`, opacity: 0 }}
      animate={{ y: '100vh', opacity: [0, 0.5, 0] }}
      transition={{
        duration: randomDuration - 1, // Faster for rain
        repeat: Infinity,
        delay: randomDelay,
        ease: "linear"
      }}
      style={{
        position: 'absolute',
        top: -20,
        left: 0,
        width: 1,
        height: 15 + Math.random() * 10,
        backgroundColor: '#a5b4fc',
        opacity: 0.6,
      }}
    />
  );
}
