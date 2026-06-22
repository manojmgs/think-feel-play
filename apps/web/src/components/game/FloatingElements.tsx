import { useEffect, useState } from 'react';

interface FloatingElement {
  id: number;
  emoji: string;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

interface FloatingElementsProps {
  elements?: string[];
  count?: number;
}

const FloatingElements = ({ 
  elements = ['⭐', '✨', '🌟', '💫', '🎈', '🦋', '🌸', '🌈'],
  count = 12 
}: FloatingElementsProps) => {
  const [floatingElements, setFloatingElements] = useState<FloatingElement[]>([]);

  useEffect(() => {
    const newElements = Array.from({ length: count }, (_, i) => ({
      id: i,
      emoji: elements[Math.floor(Math.random() * elements.length)],
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1 + Math.random() * 1.5,
      duration: 15 + Math.random() * 20,
      delay: Math.random() * -20,
    }));
    setFloatingElements(newElements);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {floatingElements.map((el) => (
        <div
          key={el.id}
          className="absolute animate-float opacity-40"
          style={{
            left: `${el.x}%`,
            top: `${el.y}%`,
            fontSize: `${el.size}rem`,
            animationDuration: `${el.duration}s`,
            animationDelay: `${el.delay}s`,
          }}
        >
          {el.emoji}
        </div>
      ))}
    </div>
  );
};

export default FloatingElements;
