// filepath: src/components/game/clock-quest/InteractiveClock.tsx
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { ClockMode, AgeTier, Season } from './types';
import { ROMAN_NUMERALS } from './data';

interface InteractiveClockProps {
  time: { hour: number; minute: number; second?: number };
  mode: ClockMode;
  tier: AgeTier;
  size?: 'sm' | 'md' | 'lg';
  live?: boolean;
  interactive?: boolean;
  showHourHandOnly?: boolean;
  showMinuteRing?: boolean;
  show24hToggle?: boolean;
  showSeasonSlider?: boolean;
  showDigitalDisplay?: boolean;
  showSecondHand?: boolean;
  showNumbers?: boolean;
  season?: Season;
  dstAnimation?: 'spring-forward' | 'fall-back' | null;
  onTimeChange?: (time: { hour: number; minute: number }) => void;
  onSeasonChange?: (season: Season) => void;
  className?: string;
}

export function InteractiveClock({
  time,
  mode = 'analog',
  tier,
  size = 'md',
  live = false,
  interactive = false,
  showHourHandOnly = false,
  showMinuteRing = false,
  show24hToggle = false,
  showSeasonSlider = false,
  showDigitalDisplay = false,
  showSecondHand = true,
  showNumbers = true,
  season = 'summer',
  dstAnimation = null,
  onTimeChange,
  onSeasonChange,
  className,
}: InteractiveClockProps) {
  const [is24h, setIs24h] = useState(false);
  const [currentTime, setCurrentTime] = useState<{ hour: number; minute: number; second?: number; ms?: number }>(time);
  const [isDragging, setIsDragging] = useState<'hour' | 'minute' | null>(null);
  const [animatingDST, setAnimatingDST] = useState(false);
  const clockRef = useRef<HTMLDivElement>(null);

  // Determine if we should use continuous (smooth) second hand
  // Continuous for clever/master tiers, discrete (tick) for baby/little
  const useContinuousSecond = tier === 'clever' || tier === 'master';

  // Live clock updates
  useEffect(() => {
    if (!live) {
      setCurrentTime(time);
      return;
    }

    let rafId: number;
    let intervalId: NodeJS.Timeout;

    const updateTime = () => {
      const now = new Date();
      setCurrentTime({
        hour: now.getHours(),
        minute: now.getMinutes(),
        second: now.getSeconds(),
        ms: now.getMilliseconds(),
      });
    };

    if (useContinuousSecond) {
      // Continuous smooth updates using requestAnimationFrame (~60fps)
      const loop = () => {
        updateTime();
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    } else {
      // Discrete per-second updates (tick-tick-tick)
      updateTime();
      intervalId = setInterval(updateTime, 1000);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [live, useContinuousSecond, time]);

  // DST animation
  useEffect(() => {
    if (!dstAnimation) return;

    setAnimatingDST(true);
    const direction = dstAnimation === 'spring-forward' ? 1 : -1;

    // Animate hour change
    setTimeout(() => {
      setCurrentTime(prev => ({
        ...prev,
        hour: (prev.hour + direction + 24) % 24,
      }));
    }, 500);

    setTimeout(() => {
      setAnimatingDST(false);
    }, 2000);
  }, [dstAnimation]);

  // Calculate rotations
  const hourForRotation = currentTime.hour % 12;
  const hourRotation = hourForRotation * 30 + (currentTime.minute * 0.5);
  const minuteRotation = currentTime.minute * 6 + ((currentTime.second || 0) * 0.1);

  // Second hand rotation:
  // - Continuous: smooth sweep including milliseconds (sweep second hand)
  // - Discrete: tick to exact second positions (quartz movement)
  const secondRotation = useContinuousSecond
    ? ((currentTime.second || 0) + (currentTime.ms || 0) / 1000) * 6 // Smooth sweep
    : (currentTime.second || 0) * 6; // Tick-tick discrete

  // Handle drag interaction
  const handleDrag = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!interactive || !isDragging || !clockRef.current) return;

    const rect = clockRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const angle = Math.atan2(clientY - centerY, clientX - centerX);
    const degrees = ((angle * 180 / Math.PI) + 90 + 360) % 360;

    if (isDragging === 'hour') {
      const newHour = Math.round(degrees / 30) % 12 || 12;
      const updatedTime = { ...currentTime, hour: newHour };
      setCurrentTime(updatedTime);
      onTimeChange?.(updatedTime);
    } else if (isDragging === 'minute') {
      const newMinute = Math.round(degrees / 6) % 60;
      const updatedTime = { ...currentTime, minute: newMinute };
      // Check if we completed a loop (passed 60)
      if (newMinute < 5 && currentTime.minute > 55) {
        updatedTime.hour = (updatedTime.hour + 1) % 24;
      }
      setCurrentTime(updatedTime);
      onTimeChange?.(updatedTime);
    }
  }, [interactive, isDragging, currentTime, onTimeChange]);

  // Size classes
  const sizeClasses = {
    sm: 'w-40 h-40',
    md: 'w-64 h-64 sm:w-72 sm:h-72',
    lg: 'w-80 h-80 sm:w-96 sm:h-96',
  };

  const handSizes = {
    sm: { hour: 'h-10', minute: 'h-14', second: 'h-16' },
    md: { hour: 'h-16 sm:h-20', minute: 'h-24 sm:h-28', second: 'h-28 sm:h-32' },
    lg: { hour: 'h-20 sm:h-28', minute: 'h-28 sm:h-36', second: 'h-32 sm:h-40' },
  };

  // Tier-specific colors
  const tierColors = {
    baby: { bg: 'bg-yellow-50', border: 'border-yellow-400', accent: 'bg-yellow-500' },
    little: { bg: 'bg-blue-50', border: 'border-blue-400', accent: 'bg-blue-500' },
    clever: { bg: 'bg-purple-50', border: 'border-purple-400', accent: 'bg-purple-500' },
    master: { bg: 'bg-indigo-50', border: 'border-indigo-600', accent: 'bg-indigo-600' },
  };

  const colors = tierColors[tier];

  // Format digital time
  const formatDigital = () => {
    const h = is24h ? currentTime.hour : (currentTime.hour % 12 || 12);
    const m = currentTime.minute.toString().padStart(2, '0');
    const s = currentTime.second?.toString().padStart(2, '0') || '00';
    const period = !is24h ? (currentTime.hour < 12 ? ' AM' : ' PM') : '';

    if (tier === 'clever' || tier === 'master') {
      return `${h.toString().padStart(2, '0')}:${m}:${s}${period}`;
    }
    return `${h}:${m}${period}`;
  };

  // Day/Night indicator for baby tier
  const isDaytime = currentTime.hour >= 6 && currentTime.hour < 18;

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      {/* Day/Night indicator for baby tier */}
      {tier === 'baby' && (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="text-5xl"
        >
          {isDaytime ? '☀️' : '🌙'}
        </motion.div>
      )}

      {/* Analog Clock */}
      <div
        ref={clockRef}
        className={cn(
          'relative rounded-full border-[8px] shadow-2xl flex items-center justify-center',
          sizeClasses[size],
          colors.bg,
          colors.border,
          interactive && 'cursor-pointer',
          animatingDST && 'ring-4 ring-yellow-400 ring-offset-4',
        )}
        onMouseMove={handleDrag}
        onTouchMove={handleDrag}
        onMouseUp={() => setIsDragging(null)}
        onTouchEnd={() => setIsDragging(null)}
        onMouseLeave={() => setIsDragging(null)}
      >
        {/* Minute ring for Tier 2 */}
        {showMinuteRing && (
          <div className="absolute inset-2 rounded-full border-2 border-dashed border-blue-300">
            {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m, i) => (
              <div
                key={m}
                className="absolute text-xs font-bold text-blue-400"
                style={{
                  transform: `rotate(${i * 30}deg) translateY(-${size === 'sm' ? 55 : size === 'md' ? 90 : 120}px) rotate(-${i * 30}deg)`,
                  left: '50%',
                  top: '50%',
                  marginLeft: '-0.5em',
                  marginTop: '-0.5em',
                }}
              >
                {m}
              </div>
            ))}
          </div>
        )}

        {/* Clock numbers */}
        {showNumbers && [...Array(12)].map((_, i) => (
          <div
            key={i}
            className={cn(
              'absolute font-black',
              size === 'sm' ? 'text-sm' : size === 'md' ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl',
              tier === 'baby' ? 'text-yellow-700' : 'text-indigo-800',
            )}
            style={{
              transform: `rotate(${(i + 1) * 30}deg) translateY(-${size === 'sm' ? 50 : size === 'md' ? 105 : 140}px) rotate(-${(i + 1) * 30}deg)`,
              left: 'calc(50% - 0.5em - 1px)',
              top: 'calc(50% - 0.5em)',
            }}
          >
            {mode === 'roman' ? ROMAN_NUMERALS[i] : (i + 1)}
          </div>
        ))}

        {/* Hour hand */}
        <motion.div
          className={cn(
            'absolute w-3 rounded-full origin-bottom z-20 shadow-md',
            handSizes[size].hour,
            tier === 'baby' ? 'bg-yellow-500 w-4' : 'bg-orange-500',
            interactive && isDragging === 'hour' && 'ring-4 ring-orange-300',
          )}
          animate={{ rotate: hourRotation }}
          transition={animatingDST ? { duration: 1, ease: 'easeInOut' } : { duration: 0.3 }}
          style={{ bottom: '50%' }}
          onMouseDown={() => interactive && setIsDragging('hour')}
          onTouchStart={() => interactive && setIsDragging('hour')}
        />

        {/* Minute hand */}
        {!showHourHandOnly && (
          <motion.div
            className={cn(
              'absolute w-2 rounded-full origin-bottom z-10 shadow-md',
              handSizes[size].minute,
              'bg-indigo-900',
              interactive && isDragging === 'minute' && 'ring-4 ring-indigo-300',
            )}
            animate={{ rotate: minuteRotation }}
            style={{ bottom: '50%' }}
            onMouseDown={() => interactive && setIsDragging('minute')}
            onTouchStart={() => interactive && setIsDragging('minute')}
          />
        )}

        {/* Second hand */}
        {showSecondHand && !showHourHandOnly && (tier === 'clever' || tier === 'master') && (
          <motion.div
            className={cn(
              'absolute w-0.5 bg-red-500 rounded origin-bottom z-5 shadow-sm',
              handSizes[size].second,
            )}
            animate={{ rotate: secondRotation }}
            // Continuous mode: no transition delay (smooth sweep)
            // Discrete mode: instant jump to next position (quartz tick)
            transition={useContinuousSecond ? { duration: 0 } : { duration: 0.1, ease: 'easeOut' }}
            style={{ bottom: '50%' }}
          />
        )}

        {/* Center dot */}
        <div className={cn(
          'absolute w-5 h-5 rounded-full z-30 ring-4 ring-white shadow-md',
          colors.accent,
        )} />

        {/* DST animation overlay */}
        <AnimatePresence>
          {animatingDST && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-full flex items-center justify-center bg-yellow-400/20"
            >
              <span className="text-4xl animate-bounce">
                {dstAnimation === 'spring-forward' ? '⏰➡️' : '⏰⬅️'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Digital display */}
      {(showDigitalDisplay || mode === 'digital') && (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className="bg-gray-900 text-green-400 font-mono text-3xl sm:text-4xl px-6 py-3 rounded-2xl border-4 border-gray-700 shadow-inner"
        >
          {formatDigital()}
        </motion.div>
      )}

      {/* 24h toggle */}
      {show24hToggle && (
        <div className="flex gap-2 items-center">
          <button
            onClick={() => setIs24h(false)}
            className={cn(
              'px-3 py-1 rounded-lg text-sm font-bold transition-all',
              !is24h ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500',
            )}
          >
            12h
          </button>
          <button
            onClick={() => setIs24h(true)}
            className={cn(
              'px-3 py-1 rounded-lg text-sm font-bold transition-all',
              is24h ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500',
            )}
          >
            24h
          </button>
        </div>
      )}

      {/* Season slider */}
      {showSeasonSlider && (
        <div className="flex gap-4 items-center bg-white/80 px-4 py-2 rounded-full shadow-md">
          <button
            onClick={() => onSeasonChange?.('winter')}
            className={cn(
              'px-3 py-1 rounded-lg text-sm font-bold transition-all flex items-center gap-1',
              season === 'winter' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500',
            )}
          >
            ❄️ Winter
          </button>
          <div className="text-xs text-gray-400">⟷</div>
          <button
            onClick={() => onSeasonChange?.('summer')}
            className={cn(
              'px-3 py-1 rounded-lg text-sm font-bold transition-all flex items-center gap-1',
              season === 'summer' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500',
            )}
          >
            ☀️ Summer
          </button>
        </div>
      )}
    </div>
  );
}

export default InteractiveClock;

