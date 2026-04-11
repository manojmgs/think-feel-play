/**
 * ClockTestHarness.tsx
 *
 * Dev/test-only page at /hora-clock-test
 * Renders HoraAnalogClock at a time driven by URL search params:
 *   /hora-clock-test?h=3&m=15        → shows 3:15
 *   /hora-clock-test                 → shows a grid of all canonical game times
 *
 * Used by Playwright e2e tests to take screenshots and verify accuracy.
 * Never shown in production (route only registered in development).
 */
import { HoraAnalogClock } from '@/components/game/clock-master/clock/HoraAnalogClock';
import { formatTime12, timeToAngle } from '@/components/game/clock-master/clock/timeMath';
import type { TimeModel } from '@/components/game/clock-master/types/core';

const CANONICAL_TIMES: Array<{ label: string; time: TimeModel }> = [
  { label: '1:00',  time: { hours: 1,  minutes: 0,  seconds: 0 } },
  { label: '2:00',  time: { hours: 2,  minutes: 0,  seconds: 0 } },
  { label: '3:00',  time: { hours: 3,  minutes: 0,  seconds: 0 } },
  { label: '3:15',  time: { hours: 3,  minutes: 15, seconds: 0 } },
  { label: '3:30',  time: { hours: 3,  minutes: 30, seconds: 0 } },
  { label: '4:00',  time: { hours: 4,  minutes: 0,  seconds: 0 } },
  { label: '4:20',  time: { hours: 4,  minutes: 20, seconds: 0 } },
  { label: '4:45',  time: { hours: 4,  minutes: 45, seconds: 0 } },
  { label: '5:00',  time: { hours: 5,  minutes: 0,  seconds: 0 } },
  { label: '6:00',  time: { hours: 6,  minutes: 0,  seconds: 0 } },
  { label: '7:00',  time: { hours: 7,  minutes: 0,  seconds: 0 } },
  { label: '7:35',  time: { hours: 7,  minutes: 35, seconds: 0 } },
  { label: '8:00',  time: { hours: 8,  minutes: 0,  seconds: 0 } },
  { label: '9:00',  time: { hours: 9,  minutes: 0,  seconds: 0 } },
  { label: '10:00', time: { hours: 10, minutes: 0,  seconds: 0 } },
  { label: '11:00', time: { hours: 11, minutes: 0,  seconds: 0 } },
  { label: '11:45', time: { hours: 11, minutes: 45, seconds: 0 } },
  { label: '11:59', time: { hours: 11, minutes: 59, seconds: 0 } },
  { label: '12:00', time: { hours: 0,  minutes: 0,  seconds: 0 } },
  { label: '2:55',  time: { hours: 2,  minutes: 55, seconds: 0 } },
];

export default function ClockTestHarness() {
  const params = new URLSearchParams(window.location.search);
  const h = parseInt(params.get('h') ?? '', 10);
  const m = parseInt(params.get('m') ?? '', 10);

  // Single clock mode for targeted screenshot
  if (!isNaN(h) && !isNaN(m)) {
    const time: TimeModel = { hours: h, minutes: m, seconds: 0 };
    const hourAngle = timeToAngle(time, 'hour').toFixed(2);
    const minuteAngle = timeToAngle(time, 'minute').toFixed(2);

    return (
      <div
        data-testid="clock-harness-single"
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-100 p-8"
      >
        <h1 className="text-2xl font-black text-slate-900">
          Clock Accuracy Test — {formatTime12(time)}
        </h1>
        <div data-testid="clock-single" className="w-72">
          <HoraAnalogClock value={time} mode="display" showHourHand showMinuteHand showMinuteRing />
        </div>
        {/* Machine-readable accuracy data for Playwright assertions */}
        <dl
          data-testid="accuracy-data"
          className="grid grid-cols-2 gap-2 rounded-xl bg-white p-4 text-sm font-mono shadow"
        >
          <dt className="text-slate-500">Expected hour angle</dt>
          <dd data-testid="expected-hour-angle" className="font-bold">{hourAngle}°</dd>
          <dt className="text-slate-500">Expected minute angle</dt>
          <dd data-testid="expected-minute-angle" className="font-bold">{minuteAngle}°</dd>
          <dt className="text-slate-500">Digital label</dt>
          <dd data-testid="digital-label" className="font-bold">{formatTime12(time)}</dd>
        </dl>
        <p className="text-xs text-slate-400">
          If the clock hands do not match the digital label, that is a rendering bug.
        </p>
      </div>
    );
  }

  // Grid mode — all canonical times side by side
  return (
    <div className="bg-slate-100 p-6">
      <h1 className="mb-6 text-center text-2xl font-black text-slate-900">
        🕐 Clock Accuracy Grid — All Canonical Times
      </h1>
      <p className="mb-6 text-center text-sm text-slate-600">
        Every clock's hands must match its digital label. No exceptions.
      </p>
      <div
        data-testid="clock-harness-grid"
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
      >
        {CANONICAL_TIMES.map(({ label, time }) => (
          <div
            key={label}
            data-testid={`clock-cell-${label.replace(':', '-')}`}
            className="rounded-2xl bg-white p-3 shadow-md"
          >
            <p className="mb-2 text-center text-xs font-black uppercase tracking-widest text-indigo-600">
              {label}
            </p>
            <HoraAnalogClock value={time} mode="display" showHourHand showMinuteHand showMinuteRing />
            <p className="mt-2 text-center text-xs text-slate-400">
              H: {timeToAngle(time, 'hour').toFixed(1)}° M: {timeToAngle(time, 'minute').toFixed(1)}°
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

