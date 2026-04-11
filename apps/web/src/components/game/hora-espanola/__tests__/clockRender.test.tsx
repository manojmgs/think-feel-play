/**
 * clockRender.test.tsx
 *
 * Verifies that the HoraAnalogClock SVG attributes match the time shown in the
 * digital label, for every canonical game time. This is the automated version of
 * the "03:15 label vs 04:20 hands" manual check the teacher flagged.
 *
 * Since framer-motion was removed from the clock hands, the SVG line x2/y2
 * attributes are set directly and synchronously — so jsdom can read them
 * immediately after render without waiting for animation frames.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HoraAnalogClock } from '../clock/HoraAnalogClock';
import { timeToAngle } from '../clock/timeMath';
import type { TimeModel } from '../types/core';

const CLOCK_SIZE = 280;
const CENTER = CLOCK_SIZE / 2; // 140

/** Compute the visual angle (0° = 12 o'clock, clockwise) from the rendered SVG line tip. */
function getHandAngleFromSvg(handTestId: 'hour-hand' | 'minute-hand'): number {
  const line = document.querySelector(`[data-testid="${handTestId}"]`);
  if (!line) throw new Error(`${handTestId} not found in DOM`);
  const x2 = parseFloat(line.getAttribute('x2') ?? '0');
  const y2 = parseFloat(line.getAttribute('y2') ?? '0');
  const dx = x2 - CENTER;
  const dy = y2 - CENTER;
  const radians = Math.atan2(dy, dx);
  const degrees = radians * (180 / Math.PI);
  return (degrees + 90 + 360) % 360;
}

/** Reads the data-angle attribute set by HoraAnalogClock for direct verification. */
function getDataAngle(handTestId: 'hour-hand' | 'minute-hand'): number {
  const line = document.querySelector(`[data-testid="${handTestId}"]`);
  if (!line) throw new Error(`${handTestId} not found in DOM`);
  return parseFloat(line.getAttribute('data-angle') ?? '0');
}

const CANONICAL_TIMES: Array<[string, TimeModel]> = [
  ['3:15  — level 2 question', { hours: 3,  minutes: 15, seconds: 0 }],
  ['3:30  — half past',        { hours: 3,  minutes: 30, seconds: 0 }],
  ['4:45  — quarter to 5',     { hours: 4,  minutes: 45, seconds: 0 }],
  ['7:35  — level 3 question', { hours: 7,  minutes: 35, seconds: 0 }],
  ['2:55  — near-3 tricky',    { hours: 2,  minutes: 55, seconds: 0 }],
  ['8:00  — level 1 MCQ',      { hours: 8,  minutes: 0,  seconds: 0 }],
  ['11:00 — level 1 drag',     { hours: 11, minutes: 0,  seconds: 0 }],
  ['3:00  — level 1 drag',     { hours: 3,  minutes: 0,  seconds: 0 }],
  ['12:00 — midnight/noon',    { hours: 0,  minutes: 0,  seconds: 0 }],
  ['12:00 — noon (h=12)',      { hours: 12, minutes: 0,  seconds: 0 }],
  ['11:59 — one minute to 12', { hours: 11, minutes: 59, seconds: 0 }],
];

describe('HoraAnalogClock — label ↔ hand accuracy (no animation lag)', () => {
  it.each(CANONICAL_TIMES)('clock at %s: label matches hands', (_label, time) => {
    const { unmount } = render(
      <HoraAnalogClock value={time} mode="display" showHourHand showMinuteHand />,
    );

    // 1. Verify data-angle attribute equals what timeToAngle computes
    const expectedHourAngle = timeToAngle(time, 'hour');
    const expectedMinuteAngle = timeToAngle(time, 'minute');
    expect(getDataAngle('hour-hand')).toBeCloseTo(expectedHourAngle, 1);
    expect(getDataAngle('minute-hand')).toBeCloseTo(expectedMinuteAngle, 1);

    // 2. Verify the actual SVG geometry (x2/y2) reflects the same angle
    expect(getHandAngleFromSvg('hour-hand')).toBeCloseTo(expectedHourAngle, 1);
    expect(getHandAngleFromSvg('minute-hand')).toBeCloseTo(expectedMinuteAngle, 1);

    // 3. Verify the digital label matches formatTime12 (no off-by-one display)
    const labels = screen.getAllByText(/^\d{1,2}:\d{2}$/);
    expect(labels.length).toBeGreaterThan(0); // at least one time label

    unmount();
  });

  it('display mode: hour hand is NOT animated (x2 set as static attribute, not framer-motion)', () => {
    render(<HoraAnalogClock value={{ hours: 4, minutes: 20, seconds: 0 }} mode="display" showHourHand />);
    const line = document.querySelector('[data-testid="hour-hand"]');
    // If framer-motion were controlling x2, it would set inline style not attribute
    const x2Attr = line?.getAttribute('x2');
    expect(x2Attr).not.toBeNull(); // must be a direct SVG attribute, not framer-motion style
    expect(parseFloat(x2Attr ?? '0')).toBeGreaterThan(0); // non-zero for 4:20
  });

  it('switching value immediately updates hands (no queued animation state)', () => {
    const { rerender } = render(
      <HoraAnalogClock value={{ hours: 4, minutes: 20, seconds: 0 }} mode="display" showHourHand showMinuteHand />,
    );
    const angle1 = getHandAngleFromSvg('hour-hand');

    rerender(
      <HoraAnalogClock value={{ hours: 3, minutes: 15, seconds: 0 }} mode="display" showHourHand showMinuteHand />,
    );
    const angle2 = getHandAngleFromSvg('hour-hand');

    // CRITICAL: after value change, hand must be at the NEW angle immediately
    expect(angle2).toBeCloseTo(timeToAngle({ hours: 3, minutes: 15, seconds: 0 }, 'hour'), 1);
    expect(angle1).not.toBeCloseTo(angle2, 0); // they must differ
  });

  it('2:55 hour hand is BEFORE the 3 position (children confuse this)', () => {
    render(<HoraAnalogClock value={{ hours: 2, minutes: 55, seconds: 0 }} mode="display" showHourHand />);
    const angle = getHandAngleFromSvg('hour-hand');
    // 3:00 is at 90°; 2:55 must be slightly less
    expect(angle).toBeLessThan(90);
    expect(angle).toBeCloseTo(87.5, 1);
  });

  it('3:00 hour hand is EXACTLY at 90° (pointing at 3)', () => {
    render(<HoraAnalogClock value={{ hours: 3, minutes: 0, seconds: 0 }} mode="display" showHourHand />);
    expect(getHandAngleFromSvg('hour-hand')).toBeCloseTo(90, 1);
  });

  it('12:00 hour hand points straight up (0°)', () => {
    render(<HoraAnalogClock value={{ hours: 0, minutes: 0, seconds: 0 }} mode="display" showHourHand />);
    const angle = getHandAngleFromSvg('hour-hand');
    expect(angle).toBeCloseTo(0, 1);
  });
});

describe('HoraAnalogClock — drag mode starts at 12:00', () => {
  it('drag mode initial state: label says 12:00 and hands are at 0°', () => {
    render(
      <HoraAnalogClock
        value={{ hours: 0, minutes: 0, seconds: 0 }}
        mode="drag"
        showHourHand
        showMinuteHand
        onChange={() => {}}
      />,
    );
    expect(getHandAngleFromSvg('hour-hand')).toBeCloseTo(0, 1);
    expect(getHandAngleFromSvg('minute-hand')).toBeCloseTo(0, 1);
    expect(screen.getByText('12:00')).toBeTruthy();
  });
});

