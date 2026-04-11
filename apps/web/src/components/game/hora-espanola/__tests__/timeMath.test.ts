import { describe, expect, it } from 'vitest';
import {
  angleToHour,
  angleToMinute,
  angleToTime,
  formatTime12,
  formatTime24,
  getHourDifference,
  getMinuteDifference,
  isWithinTolerance,
  normalizeHours24,
  normalizeMinutes,
  pointToAngle,
  roundToSnap,
  timeToAngle,
  toDisplayHour,
} from '../clock/timeMath';
import type { TimeModel } from '../types/core';

// ─── ACCURACY CONTRACT ────────────────────────────────────────────────────────
// The clock teaches children to read time. Every rendered frame must be correct.
// framer-motion was removed so label and hands are always computed from the same
// value — but the maths underneath must be provably accurate.
// ─────────────────────────────────────────────────────────────────────────────

describe('hora-espanola timeMath — basic helpers', () => {
  it('formats midnight separately from noon internally', () => {
    expect(formatTime24({ hours: 0, minutes: 0, seconds: 0 })).toBe('00:00');
    expect(formatTime24({ hours: 12, minutes: 0, seconds: 0 })).toBe('12:00');
  });

  it('formatTime12 shows 12 for hour=0 and hour=12', () => {
    expect(formatTime12({ hours: 0, minutes: 0, seconds: 0 })).toBe('12:00');
    expect(formatTime12({ hours: 12, minutes: 0, seconds: 0 })).toBe('12:00');
  });

  it('toDisplayHour returns 12 for hour 0 and 12', () => {
    expect(toDisplayHour(0)).toBe(12);
    expect(toDisplayHour(12)).toBe(12);
    expect(toDisplayHour(24)).toBe(12);
  });

  it('snaps minutes by 5 for phase 1 level 3', () => {
    expect(roundToSnap(13, 5)).toBe(15);
    expect(angleToMinute(76, 5)).toBe(15);
  });

  it('snaps minutes by 1 for fine-grained mode', () => {
    expect(roundToSnap(23, 1)).toBe(23);
    expect(angleToMinute(138, 1)).toBe(23);
  });

  it('keeps 11:59 near 12:00 without exploding minute difference', () => {
    const expected = { hours: 11, minutes: 59, seconds: 0 };
    const actual = { hours: 0, minutes: 0, seconds: 0 };
    expect(getMinuteDifference(expected, actual)).toBe(1);
  });

  it('accepts level 3 tolerance in kids mode', () => {
    const expected = { hours: 3, minutes: 15, seconds: 0 };
    const actual = { hours: 3, minutes: 13, seconds: 0 };
    expect(isWithinTolerance(expected, actual, 2)).toBe(true);
  });

  it('rejects beyond tolerance', () => {
    const expected = { hours: 3, minutes: 15, seconds: 0 };
    const actual = { hours: 3, minutes: 10, seconds: 0 };
    expect(isWithinTolerance(expected, actual, 2)).toBe(false);
  });
});

// ─── ANGLE ACCURACY ──────────────────────────────────────────────────────────
// For each canonical game time, verify the computed hand angle.
// FORMULA: hourAngle = ((h + m/60) / 12) * 360 ; minuteAngle = m * 6
// ─────────────────────────────────────────────────────────────────────────────
describe('hora-espanola timeMath — hand angle accuracy', () => {
  const cases: Array<[string, TimeModel, number, number]> = [
    // [label,             time,                                    hourAngle, minuteAngle]
    ['12:00',  { hours: 0,  minutes: 0,  seconds: 0 },   0,     0   ],
    ['1:00',   { hours: 1,  minutes: 0,  seconds: 0 },   30,    0   ],
    ['2:00',   { hours: 2,  minutes: 0,  seconds: 0 },   60,    0   ],
    ['3:00',   { hours: 3,  minutes: 0,  seconds: 0 },   90,    0   ],
    ['4:00',   { hours: 4,  minutes: 0,  seconds: 0 },   120,   0   ],
    ['5:00',   { hours: 5,  minutes: 0,  seconds: 0 },   150,   0   ],
    ['6:00',   { hours: 6,  minutes: 0,  seconds: 0 },   180,   0   ],
    ['7:00',   { hours: 7,  minutes: 0,  seconds: 0 },   210,   0   ],
    ['8:00',   { hours: 8,  minutes: 0,  seconds: 0 },   240,   0   ],
    ['9:00',   { hours: 9,  minutes: 0,  seconds: 0 },   270,   0   ],
    ['10:00',  { hours: 10, minutes: 0,  seconds: 0 },   300,   0   ],
    ['11:00',  { hours: 11, minutes: 0,  seconds: 0 },   330,   0   ],
    // Quarter past — hour hand should be 7.5° past the hour
    ['3:15',   { hours: 3,  minutes: 15, seconds: 0 },   97.5,  90  ],
    ['6:15',   { hours: 6,  minutes: 15, seconds: 0 },   187.5, 90  ],
    // Half past — hour hand should be 15° past the hour
    ['3:30',   { hours: 3,  minutes: 30, seconds: 0 },   105,   180 ],
    ['9:30',   { hours: 9,  minutes: 30, seconds: 0 },   285,   180 ],
    // Quarter to — hour hand should be 22.5° past the hour
    ['4:45',   { hours: 4,  minutes: 45, seconds: 0 },   142.5, 270 ],
    ['11:45',  { hours: 11, minutes: 45, seconds: 0 },   352.5, 270 ],
    // Tricky: 2:55 — hour hand almost at 3 but NOT there
    ['2:55',   { hours: 2,  minutes: 55, seconds: 0 },   87.5,  330 ],
    // 7:35 from level 3 game
    ['7:35',   { hours: 7,  minutes: 35, seconds: 0 },   227.5, 210 ],
    // 11:59 — hour hand nearly at 12 but one minute short
    ['11:59',  { hours: 11, minutes: 59, seconds: 0 },   359.5, 354 ],
    // Noon / midnight via 24h hours
    ['noon',   { hours: 12, minutes: 0,  seconds: 0 },   0,     0   ],
  ];

  it.each(cases)('correct hand angles at %s', (_label, time, expectedHour, expectedMinute) => {
    expect(timeToAngle(time, 'hour')).toBeCloseTo(expectedHour, 1);
    expect(timeToAngle(time, 'minute')).toBeCloseTo(expectedMinute, 1);
  });

  it('hour hand at 3:00 is exactly 90°', () => {
    expect(timeToAngle({ hours: 3, minutes: 0, seconds: 0 }, 'hour')).toBeCloseTo(90);
  });

  it('minute hand at :15 is exactly 90°', () => {
    expect(timeToAngle({ hours: 3, minutes: 15, seconds: 0 }, 'minute')).toBeCloseTo(90);
  });
});

// ─── ROUND-TRIP ACCURACY ─────────────────────────────────────────────────────
// "If I place the hour hand at the angle timeToAngle gives me, reading it back
//  via angleToHour must return the SAME hour."
// This guarantees drag ↔ display consistency.
// ─────────────────────────────────────────────────────────────────────────────
describe('hora-espanola timeMath — round-trip (angle ↔ time)', () => {
  const CANONICAL_TIMES: TimeModel[] = [
    { hours: 1, minutes: 0,  seconds: 0 },
    { hours: 2, minutes: 0,  seconds: 0 },
    { hours: 3, minutes: 0,  seconds: 0 },
    { hours: 3, minutes: 15, seconds: 0 },
    { hours: 3, minutes: 30, seconds: 0 },
    { hours: 4, minutes: 0,  seconds: 0 },
    { hours: 4, minutes: 45, seconds: 0 },
    { hours: 5, minutes: 0,  seconds: 0 },
    { hours: 6, minutes: 0,  seconds: 0 },
    { hours: 7, minutes: 0,  seconds: 0 },
    { hours: 7, minutes: 35, seconds: 0 },
    { hours: 8, minutes: 0,  seconds: 0 },
    { hours: 9, minutes: 0,  seconds: 0 },
    { hours: 10, minutes: 0, seconds: 0 },
    { hours: 11, minutes: 0, seconds: 0 },
    { hours: 11, minutes: 45, seconds: 0 },
    { hours: 2, minutes: 55, seconds: 0 },
  ];

  it.each(CANONICAL_TIMES)('angleToHour round-trip at $hours:$minutes', (time) => {
    const angle = timeToAngle(time, 'hour');
    const recovered = angleToHour(angle, time.minutes);
    const expectedHour = normalizeHours24(time.hours) % 12;
    expect(recovered).toBe(expectedHour);
  });

  it.each(CANONICAL_TIMES)('angleToMinute round-trip at $hours:$minutes', (time) => {
    const angle = timeToAngle(time, 'minute');
    const recovered = angleToMinute(angle, 1); // snap=1 for exact match
    expect(recovered).toBe(normalizeMinutes(time.minutes));
  });

  it('full drag-then-read round-trip at 3:15', () => {
    const start: TimeModel = { hours: 3, minutes: 15, seconds: 0 };
    const hourAngle = timeToAngle(start, 'hour');
    const minuteAngle = timeToAngle(start, 'minute');
    const result = angleToTime(hourAngle, 1, angleToTime(minuteAngle, 1, start, 'minute'), 'hour');
    expect(result.hours).toBe(3);
    expect(result.minutes).toBe(15);
  });

  it('full drag-then-read round-trip at 7:35', () => {
    const start: TimeModel = { hours: 7, minutes: 35, seconds: 0 };
    const hourAngle = timeToAngle(start, 'hour');
    const minuteAngle = timeToAngle(start, 'minute');
    const result = angleToTime(hourAngle, 5, angleToTime(minuteAngle, 5, start, 'minute'), 'hour');
    expect(result.hours).toBe(7);
    expect(result.minutes).toBe(35);
  });

  it('full drag-then-read round-trip at 2:55 (tricky near-3)', () => {
    const start: TimeModel = { hours: 2, minutes: 55, seconds: 0 };
    const hourAngle = timeToAngle(start, 'hour');
    const minuteAngle = timeToAngle(start, 'minute');
    const result = angleToTime(hourAngle, 5, angleToTime(minuteAngle, 5, start, 'minute'), 'hour');
    expect(result.hours).toBe(2);
    expect(result.minutes).toBe(55);
  });
});

// ─── PEDAGOGICALLY CRITICAL CASES ────────────────────────────────────────────
// These are error patterns children make. The engine must detect them correctly.
// ─────────────────────────────────────────────────────────────────────────────
describe('hora-espanola timeMath — pedagogical edge cases', () => {
  it('hour hand at 2:55 is BEFORE 90° (i.e. not yet at 3)', () => {
    // Children confuse 2:55 clock (hour near 3) as "3 o'clock"
    const angle = timeToAngle({ hours: 2, minutes: 55, seconds: 0 }, 'hour');
    expect(angle).toBeLessThan(90); // must be before 3 o'clock position
    expect(angle).toBeCloseTo(87.5, 1);
  });

  it('hour hand at 3:30 is halfway between 3 and 4', () => {
    const angle = timeToAngle({ hours: 3, minutes: 30, seconds: 0 }, 'hour');
    expect(angle).toBeCloseTo(105, 1); // 90° (3) + 15° (half-hour) = 105°
  });

  it('hour and minute hand angles are INDEPENDENT computations', () => {
    // The label and SVG lines both use timeToAngle separately from the same value.
    // Verify no shared mutable state or rounding drift between them.
    const t: TimeModel = { hours: 4, minutes: 20, seconds: 0 };
    const h1 = timeToAngle(t, 'hour');
    const m1 = timeToAngle(t, 'minute');
    const h2 = timeToAngle(t, 'hour');
    const m2 = timeToAngle(t, 'minute');
    expect(h1).toBe(h2);
    expect(m1).toBe(m2);
  });

  it('getHourDifference wraps correctly across 12', () => {
    expect(getHourDifference({ hours: 11, minutes: 0, seconds: 0 }, { hours: 1, minutes: 0, seconds: 0 })).toBe(2);
    expect(getHourDifference({ hours: 1, minutes: 0, seconds: 0 }, { hours: 11, minutes: 0, seconds: 0 })).toBe(2);
  });

  it('pointToAngle maps top (0,−r) → 0°, right (r,0) → 90°, bottom → 180°, left → 270°', () => {
    expect(pointToAngle(0, -1)).toBeCloseTo(0, 1);
    expect(pointToAngle(1, 0)).toBeCloseTo(90, 1);
    expect(pointToAngle(0, 1)).toBeCloseTo(180, 1);
    expect(pointToAngle(-1, 0)).toBeCloseTo(270, 1);
  });
});

