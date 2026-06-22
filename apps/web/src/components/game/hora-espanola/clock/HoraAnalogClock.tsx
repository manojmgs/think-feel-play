// ACCURACY RULE: clock hands use NO animation — label and hands must always be in sync.
// framer-motion springs caused a visual lag where label showed "03:15" but hands were
// still moving from a prior position (e.g. "04:20"). For a children's time-teaching
// tool, every rendered frame must be accurate.
import { useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { angleToTime, clampClockPoint, formatTime12, getClockAngles, pointToAngle, toDisplayHour } from './timeMath';
import type { TimeModel } from '../types/core';

interface HoraAnalogClockProps {
  value: TimeModel;
  onChange?: (next: TimeModel) => void;
  mode?: 'display' | 'drag' | 'readonly';
  snapMinutes?: 60 | 5 | 1;
  showHourHand?: boolean;
  showMinuteHand?: boolean;
  showMinuteRing?: boolean;
  highlightHand?: 'hour' | 'minute' | 'both';
  className?: string;
}

type DragHand = 'hour' | 'minute' | null;

const CLOCK_SIZE = 280;
const CENTER = CLOCK_SIZE / 2; // 140

// Hand lengths — hour MUST be shorter than minute (checked by clockValidation.ts)
const HOUR_HAND_LENGTH = 62;    // shorter
const MINUTE_HAND_LENGTH = 92;  // longer

// Drag handle radius: ≥22 gives diameter ≥44px (accessibility minimum touch target)
const DRAG_HANDLE_RADIUS = 22;

// Build-time guard: never accidentally swap the lengths.
if (HOUR_HAND_LENGTH >= MINUTE_HAND_LENGTH) {
  throw new Error('[HoraAnalogClock] HOUR_HAND_LENGTH must be shorter than MINUTE_HAND_LENGTH');
}

function getHandPoint(angle: number, length: number) {
  // angle=0° → 12 o'clock (top), increases clockwise
  const radians = ((angle - 90) * Math.PI) / 180;
  return {
    x: CENTER + Math.cos(radians) * length,
    y: CENTER + Math.sin(radians) * length,
  };
}

function getRelativePoint(event: React.PointerEvent<SVGSVGElement>, svg: SVGSVGElement) {
  const rect = svg.getBoundingClientRect();
  const rawX = ((event.clientX - rect.left) / rect.width) * CLOCK_SIZE - CENTER;
  const rawY = ((event.clientY - rect.top) / rect.height) * CLOCK_SIZE - CENTER;
  return clampClockPoint(rawX, rawY, CLOCK_SIZE / 2);
}

export function HoraAnalogClock({
  value,
  onChange,
  mode = 'display',
  snapMinutes = 5,
  showHourHand = true,
  showMinuteHand = true,
  showMinuteRing = false,
  highlightHand,
  className,
}: HoraAnalogClockProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [dragHand, setDragHand] = useState<DragHand>(null);

  // Single source of truth: all angles from getClockAngles
  const { hourAngle, minuteAngle } = useMemo(
    () => getClockAngles(value.hours, value.minutes),
    [value.hours, value.minutes],
  );

  const hourPoint = getHandPoint(hourAngle, HOUR_HAND_LENGTH);
  const minutePoint = getHandPoint(minuteAngle, MINUTE_HAND_LENGTH);

  const updateHand = (event: React.PointerEvent<SVGSVGElement>, hand: Exclude<DragHand, null>) => {
    if (!svgRef.current || !onChange) return;
    const point = getRelativePoint(event, svgRef.current);
    const angle = pointToAngle(point.x, point.y);
    onChange(angleToTime(angle, snapMinutes, value, hand));
  };

  const handlePointerMove = (event: React.PointerEvent<SVGSVGElement>) => {
    if (dragHand && mode === 'drag') {
      event.preventDefault();
      updateHand(event, dragHand);
    }
  };

  const handlePointerUp = (event: React.PointerEvent<SVGSVGElement>) => {
    if (dragHand && svgRef.current) {
      svgRef.current.releasePointerCapture(event.pointerId);
    }
    setDragHand(null);
  };

  const startDrag = (hand: Exclude<DragHand, null>) => (event: React.PointerEvent<SVGCircleElement>) => {
    if (mode !== 'drag' || !svgRef.current) return;
    event.preventDefault();
    svgRef.current.setPointerCapture(event.pointerId);
    setDragHand(hand);
  };

  return (
    <div className={cn('w-full rounded-[32px] bg-white/90 p-4 shadow-xl backdrop-blur', className)}>
      <div className="mb-3 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700">
        <span>🕐 Analog clock</span>
        <span>{formatTime12(value)}</span>
      </div>

      {/* viewBox matches CLOCK_SIZE×CLOCK_SIZE; all elements centred on (CENTER, CENTER) */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${CLOCK_SIZE} ${CLOCK_SIZE}`}
        className="mx-auto w-full max-w-[280px] touch-none select-none"
        style={{ touchAction: 'none' }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        role="img"
        aria-label={`Analog clock showing ${formatTime12(value)}`}
      >
        <defs>
          <radialGradient id="clockGlow" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#eef2ff" />
          </radialGradient>
        </defs>

        {/* Clock face */}
        <circle cx={CENTER} cy={CENTER} r={124} fill="url(#clockGlow)" stroke="#c7d2fe" strokeWidth="8" />
        <circle cx={CENTER} cy={CENTER} r={112} fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />

        {/* 60 tick marks */}
        {Array.from({ length: 60 }).map((_, index) => {
          const angle = (index / 60) * Math.PI * 2;
          const isMajor = index % 5 === 0;
          const inner = isMajor ? 94 : 101;
          const outer = 108;
          return (
            <line
              key={index}
              x1={CENTER + Math.cos(angle - Math.PI / 2) * inner}
              y1={CENTER + Math.sin(angle - Math.PI / 2) * inner}
              x2={CENTER + Math.cos(angle - Math.PI / 2) * outer}
              y2={CENTER + Math.sin(angle - Math.PI / 2) * outer}
              stroke={isMajor ? '#475569' : '#cbd5e1'}
              strokeWidth={isMajor ? 3 : 1}
              strokeLinecap="round"
            />
          );
        })}

        {/* Hour numerals — angle = (hour / 12) * 2π so 12→top, 3→right, 6→bottom, 9→left */}
        {Array.from({ length: 12 }).map((_, index) => {
          const hour = index + 1;
          // IMPORTANT: use (hour / 12) not (index / 12).
          // hour=1 → 30°, hour=3 → 90°, hour=12 → 360°≡0° (top).
          // Using index/12 shifts every numeral one position CCW (off-by-one bug).
          const angle = (hour / 12) * Math.PI * 2;
          return (
            <text
              key={hour}
              data-testid={`hour-numeral-${hour}`}
              data-hour={hour}
              data-angle-deg={((hour / 12) * 360).toFixed(2)}
              x={CENTER + Math.cos(angle - Math.PI / 2) * 80}
              y={CENTER + Math.sin(angle - Math.PI / 2) * 80 + 6}
              textAnchor="middle"
              fontSize="18"
              fontWeight="700"
              fill="#0f172a"
            >
              {hour}
            </text>
          );
        })}

        {/* Optional minute-value ring (levels 2+) */}
        {showMinuteRing && (
          Array.from({ length: 12 }).map((_, index) => {
            const minutes = index === 0 ? 0 : index * 5;
            const angle = (index / 12) * Math.PI * 2;
            return (
              <text
                key={`minute-${minutes}`}
                x={CENTER + Math.cos(angle - Math.PI / 2) * 58}
                y={CENTER + Math.sin(angle - Math.PI / 2) * 58 + 4}
                textAnchor="middle"
                fontSize="10"
                fontWeight="700"
                fill="#64748b"
              >
                {minutes}
              </text>
            );
          })
        )}

        {/* ── HOUR HAND (shorter, below minute hand in z-order) ── */}
        {showHourHand && (
          <>
            {/* NO animation: hand must always reflect exact value */}
            <line
              data-testid="hour-hand"
              data-angle={hourAngle.toFixed(2)}
              x1={CENTER}
              y1={CENTER}
              x2={hourPoint.x}
              y2={hourPoint.y}
              stroke={highlightHand === 'hour' || highlightHand === 'both' ? '#7c3aed' : '#0f172a'}
              strokeWidth={10}
              strokeLinecap="round"
            />
            {mode === 'drag' && (
              <circle
                cx={hourPoint.x}
                cy={hourPoint.y}
                r={DRAG_HANDLE_RADIUS}
                fill={highlightHand === 'hour' || highlightHand === 'both' ? '#a78bfa' : '#1e293b'}
                onPointerDown={startDrag('hour')}
                role="button"
                aria-label={`Drag hour hand to ${toDisplayHour(value.hours)}`}
              />
            )}
          </>
        )}

        {/* ── MINUTE HAND (longer, rendered above hour hand) ── */}
        {showMinuteHand && (
          <>
            {/* NO animation: hand must always reflect exact value */}
            <line
              data-testid="minute-hand"
              data-angle={minuteAngle.toFixed(2)}
              x1={CENTER}
              y1={CENTER}
              x2={minutePoint.x}
              y2={minutePoint.y}
              stroke={highlightHand === 'minute' || highlightHand === 'both' ? '#ec4899' : '#0f172a'}
              strokeWidth={6}
              strokeLinecap="round"
            />
            {mode === 'drag' && (
              <circle
                cx={minutePoint.x}
                cy={minutePoint.y}
                r={DRAG_HANDLE_RADIUS}
                fill={highlightHand === 'minute' || highlightHand === 'both' ? '#f9a8d4' : '#334155'}
                onPointerDown={startDrag('minute')}
                role="button"
                aria-label={`Drag minute hand to ${value.minutes}`}
              />
            )}
          </>
        )}

        {/* Centre pivot cap — rendered last so it sits on top of both hands */}
        <circle cx={CENTER} cy={CENTER} r={9} fill="#f59e0b" stroke="#ffffff" strokeWidth={4} />
      </svg>

      {/* Drag instruction — only visible when the clock is interactive */}
      {mode === 'drag' && (
        <p className="mt-3 text-center text-xs font-semibold text-slate-500">
          Touch and drag the coloured hand circles. The page will stay still while you drag.
        </p>
      )}
    </div>
  );
}

