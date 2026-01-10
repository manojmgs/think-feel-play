import { useEffect, useState, useCallback } from 'react';

interface Sparkle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

interface SparklesProps {
  active?: boolean;
  count?: number;
  className?: string; // Add className prop
}

const Sparkles = ({ active = false, count = 20, className = "" }: SparklesProps) => {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  const generateSparkles = useCallback(() => {
    const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#FF69B4', '#00D9FF'];
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 4 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));
  }, [count]);

  useEffect(() => {
    if (active) {
      setSparkles(generateSparkles());
      const timer = setTimeout(() => setSparkles([]), 1500);
      return () => clearTimeout(timer);
    }
  }, [active, generateSparkles]);

  if (!active || sparkles.length === 0) return null;

  return (
    <div className={`pointer-events-none relative ${className}`}>
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          className="absolute animate-sparkle"
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
            width: sparkle.size,
            height: sparkle.size,
            backgroundColor: sparkle.color,
            borderRadius: '50%',
            boxShadow: `0 0 ${sparkle.size * 2}px ${sparkle.color}`,
          }}
        />
      ))}
    </div>
  );
};

export default Sparkles;
