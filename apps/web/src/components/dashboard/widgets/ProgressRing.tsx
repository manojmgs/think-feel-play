import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useMemo } from 'react';

interface ProgressRingProps {
  progress: number;      // 0-100
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  icon?: string;
  className?: string;
  showLabel?: boolean;
}

export function ProgressRing({
  progress = 0,
  size = 'md',
  color = '#8b5cf6', // violet-500
  icon,
  className
}: ProgressRingProps) {
  // Clamp progress to 0-100 range
  const clampedProgress = Math.max(0, Math.min(100, progress));

  const { radius, stroke, fontSize } = useMemo(() => {
    switch (size) {
      case 'sm': return { radius: 18, stroke: 3, fontSize: 'text-[10px]' };
      case 'lg': return { radius: 45, stroke: 6, fontSize: 'text-xl' };
      case 'md':
      default: return { radius: 28, stroke: 5, fontSize: 'text-sm' };
    }
  }, [size]);

  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <svg
        height={radius * 2}
        width={radius * 2}
        className="rotate-[-90deg]"
      >
        {/* Background Circle */}
        <circle
          stroke="#e2e8f0" // slate-200
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Progress Circle */}
        <motion.circle
          stroke={color}
          strokeWidth={stroke}
          fill="transparent"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: "easeOut" }}
          style={{ strokeDasharray: circumference + ' ' + circumference }}
        />
      </svg>
      {/* Icon / Text */}
      <div className={cn("absolute flex flex-col items-center justify-center", fontSize)}>
        {icon && <span className="text-lg leading-none mb-0.5">{icon}</span>}
        <span className="font-bold text-slate-700 leading-none">{clampedProgress}%</span>
      </div>
    </div>
  );
}
