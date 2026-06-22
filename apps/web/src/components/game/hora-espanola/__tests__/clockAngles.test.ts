/**
 * clockAngles.test.ts
 *
 * Comprehensive tests for:
 *   1. getClockAngles() — canonical angle utility
 *   2. Regression: hour hand ≠ minute hand when minutes ≠ 0
 *   3. Hand-length invariant (hour < minute)
 *   4. Validation script correctness
 *   5. All required spec cases from the task brief
 */
import { describe, expect, it } from 'vitest';
import { getClockAngles, getHourNumeralPosition } from '../clock/timeMath';
import {
  validateAngles,
  validateHandLengths,
  validateHandsNotFalselyCoincident,
  validateNoTransformOriginUsed,
  validateNumeralPositions,
  handsAreCoincident,
} from '../clock/clockValidation';

// ─── HAND LENGTHS (mirror the component constants) ────────────────────────────
const HOUR_HAND_LENGTH = 62;
const MINUTE_HAND_LENGTH = 92;

// ─── 1. getClockAngles — canonical formula tests ─────────────────────────────

describe('getClockAngles — minute hand formula: minutes × 6', () => {
  it('0 minutes  → 0°  (pointing at 12)', () => {
    expect(getClockAngles(0, 0).minuteAngle).toBeCloseTo(0);
    expect(getClockAngles(3, 0).minuteAngle).toBeCloseTo(0);
  });

  it('15 minutes → 90° (pointing at 3)', () => {
    expect(getClockAngles(0, 15).minuteAngle).toBeCloseTo(90);
    expect(getClockAngles(7, 15).minuteAngle).toBeCloseTo(90);
  });

  it('30 minutes → 180° (pointing at 6)', () => {
    expect(getClockAngles(0, 30).minuteAngle).toBeCloseTo(180);
    expect(getClockAngles(9, 30).minuteAngle).toBeCloseTo(180);
  });

  it('45 minutes → 270° (pointing at 9)', () => {
    expect(getClockAngles(0, 45).minuteAngle).toBeCloseTo(270);
    expect(getClockAngles(4, 45).minuteAngle).toBeCloseTo(270);
  });

  it('each 5-minute increment adds exactly 30°', () => {
    for (let m = 0; m < 60; m += 5) {
      expect(getClockAngles(0, m).minuteAngle).toBeCloseTo(m * 6, 4);
    }
  });

  it('59 minutes → 354°', () => {
    expect(getClockAngles(0, 59).minuteAngle).toBeCloseTo(354);
  });
});

describe('getClockAngles — hour hand formula: (hours % 12) × 30 + minutes × 0.5', () => {
  it('12:00 → 0°  (both hands at 12)', () => {
    const { hourAngle, minuteAngle } = getClockAngles(0, 0);
    expect(hourAngle).toBeCloseTo(0);
    expect(minuteAngle).toBeCloseTo(0);
  });

  it('12:00 via hour=12 also gives 0°', () => {
    expect(getClockAngles(12, 0).hourAngle).toBeCloseTo(0);
  });

  it('1:00 → 30°', () => {
    expect(getClockAngles(1, 0).hourAngle).toBeCloseTo(30);
  });

  it('3:00 → 90°', () => {
    expect(getClockAngles(3, 0).hourAngle).toBeCloseTo(90);
  });

  it('6:00 → 180°', () => {
    expect(getClockAngles(6, 0).hourAngle).toBeCloseTo(180);
  });

  it('9:00 → 270°', () => {
    expect(getClockAngles(9, 0).hourAngle).toBeCloseTo(270);
  });

  it('11:00 → 330°', () => {
    expect(getClockAngles(11, 0).hourAngle).toBeCloseTo(330);
  });
});

// ─── 2. REQUIRED SPEC CASES ──────────────────────────────────────────────────

describe('getClockAngles — spec-required test cases', () => {
  // "Test that 12:00 → both hands at 12"
  it('12:00 → both hands point to 12 (0°)', () => {
    const { hourAngle, minuteAngle } = getClockAngles(0, 0);
    expect(hourAngle).toBeCloseTo(0);
    expect(minuteAngle).toBeCloseTo(0);
  });

  // "Test that 3:30 → minute hand at 6, hour hand between 3 and 4"
  it('3:30 → minute hand at 180° (6 o\'clock position)', () => {
    expect(getClockAngles(3, 30).minuteAngle).toBeCloseTo(180);
  });

  it('3:30 → hour hand strictly between 90° and 120° (between 3 and 4)', () => {
    const { hourAngle } = getClockAngles(3, 30);
    expect(hourAngle).toBeGreaterThan(90);   // past 3
    expect(hourAngle).toBeLessThan(120);     // not yet at 4
    expect(hourAngle).toBeCloseTo(105, 1);   // exactly halfway = 105°
  });

  // "Test that different times produce correct angles"
  const cases: Array<[string, number, number, number, number]> = [
    // [label, hours, minutes, expectedHourAngle, expectedMinuteAngle]
    ['3:15',  3,  15,  97.5, 90  ],
    ['4:45',  4,  45, 142.5, 270 ],
    ['7:35',  7,  35, 227.5, 210 ],
    ['2:55',  2,  55,  87.5, 330 ],
    ['11:45', 11, 45, 352.5, 270 ],
    ['6:30',  6,  30, 195,   180 ],
    ['1:05',  1,   5,  32.5,  30 ],
    ['10:10', 10, 10, 305,    60 ],
    ['8:20',  8,  20, 250,   120 ],
    ['9:45',  9,  45, 292.5, 270 ],
  ];

  it.each(cases)(
    '%s → hourAngle ≈ %3$s°, minuteAngle ≈ %4$s°',
    (_label, hours, minutes, expectedHour, expectedMinute) => {
      const { hourAngle, minuteAngle } = getClockAngles(hours, minutes);
      expect(hourAngle).toBeCloseTo(expectedHour, 1);
      expect(minuteAngle).toBeCloseTo(expectedMinute, 1);
    },
  );

  // "Fail if hour hand equals minute hand when minutes ≠ 0"
  //   (non-coincident times must have different angles)
  const nonCoincidentTimes: Array<[number, number]> = [
    [3, 15], [6, 30], [9, 45], [1, 10], [4, 20], [7, 35], [2, 55], [11, 0],
  ];

  it.each(nonCoincidentTimes)(
    'hour ≠ minute hand angle at %i:%02i (non-coincident time)',
    (hours, minutes) => {
      const { hourAngle, minuteAngle } = getClockAngles(hours, minutes);
      // They must differ by more than a rounding epsilon
      expect(Math.abs(hourAngle - minuteAngle)).toBeGreaterThan(0.1);
    },
  );
});

// ─── 3. HOUR HAND OFFSET INVARIANT ───────────────────────────────────────────

describe('getClockAngles — hour hand must have fractional offset when minutes ≠ 0', () => {
  it('3:00 — hour hand is exactly on 90° (minutes = 0, no fractional offset)', () => {
    expect(getClockAngles(3, 0).hourAngle % 30).toBeCloseTo(0);
  });

  it('3:01 — hour hand has moved 0.5° past 90°', () => {
    const { hourAngle } = getClockAngles(3, 1);
    expect(hourAngle).toBeCloseTo(90.5, 1);
    expect(hourAngle % 30).not.toBeCloseTo(0, 0); // NOT on an exact hour mark
  });

  it('3:30 — hour hand is 15° past 90° (halfway to 4)', () => {
    expect(getClockAngles(3, 30).hourAngle).toBeCloseTo(105);
  });

  it('3:59 — hour hand is 29.5° past 90° (almost at 4, but not there)', () => {
    const { hourAngle } = getClockAngles(3, 59);
    expect(hourAngle).toBeCloseTo(119.5, 1);
    expect(hourAngle).toBeLessThan(120); // must NOT have crossed to 4
  });

  it('2:55 — hour hand is BEFORE 3 (critical pedagogical case)', () => {
    const { hourAngle } = getClockAngles(2, 55);
    expect(hourAngle).toBeCloseTo(87.5, 1);
    expect(hourAngle).toBeLessThan(90); // must be before 3
  });
});

// ─── 4. 24-HOUR NORMALISATION ─────────────────────────────────────────────────

describe('getClockAngles — 24-hour input normalisation', () => {
  it('13:00 (1 PM) = 1:00 AM on the face → 30°', () => {
    expect(getClockAngles(13, 0).hourAngle).toBeCloseTo(30);
  });

  it('15:30 (3:30 PM) = 3:30 on the face', () => {
    const { hourAngle, minuteAngle } = getClockAngles(15, 30);
    expect(hourAngle).toBeCloseTo(105);
    expect(minuteAngle).toBeCloseTo(180);
  });

  it('0:00 and 12:00 are both displayed as 12:00 (0°)', () => {
    expect(getClockAngles(0, 0).hourAngle).toBeCloseTo(0);
    expect(getClockAngles(12, 0).hourAngle).toBeCloseTo(0);
    expect(getClockAngles(24, 0).hourAngle).toBeCloseTo(0);
  });
});

// ─── 5. HAND LENGTH INVARIANT ────────────────────────────────────────────────

describe('validateHandLengths — hour must be shorter than minute', () => {
  it('passes when hour < minute', () => {
    const r = validateHandLengths(62, 92);
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  it('component constants satisfy the invariant', () => {
    expect(HOUR_HAND_LENGTH).toBeLessThan(MINUTE_HAND_LENGTH);
    const r = validateHandLengths(HOUR_HAND_LENGTH, MINUTE_HAND_LENGTH);
    expect(r.valid).toBe(true);
  });

  it('fails when hour = minute', () => {
    const r = validateHandLengths(80, 80);
    expect(r.valid).toBe(false);
    expect(r.errors[0]).toMatch(/strictly less/);
  });

  it('fails when hour > minute', () => {
    const r = validateHandLengths(92, 62);
    expect(r.valid).toBe(false);
  });

  it('warns when ratio < 1.2', () => {
    const r = validateHandLengths(80, 90);
    expect(r.warnings.some((w) => w.includes('ratio'))).toBe(true);
  });
});

// ─── 6. ANGLE VALIDATION ─────────────────────────────────────────────────────

describe('validateAngles — detects calculation errors', () => {
  it('passes for all canonical times', () => {
    const canonicalTimes: Array<[number, number]> = [
      [0, 0], [3, 0], [3, 15], [3, 30], [4, 45], [12, 0], [7, 35], [2, 55], [11, 59],
    ];
    for (const [h, m] of canonicalTimes) {
      const angles = getClockAngles(h, m);
      const r = validateAngles(h, m, angles);
      expect(r.valid).toBe(true);
    }
  });

  it('fails when minuteAngle is wrong', () => {
    const r = validateAngles(3, 15, { hourAngle: 97.5, minuteAngle: 100 /* wrong */ });
    expect(r.valid).toBe(false);
    expect(r.errors[0]).toMatch(/minuteAngle incorrect/);
  });

  it('fails when hourAngle is wrong', () => {
    const r = validateAngles(3, 15, { hourAngle: 90 /* wrong — should be 97.5 */, minuteAngle: 90 });
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.includes('hourAngle incorrect'))).toBe(true);
  });

  it('fails when hour hand exactly on hour mark with minutes ≠ 0', () => {
    // Simulate a broken implementation that snaps hour to exact hour regardless of minutes
    const r = validateAngles(3, 30, { hourAngle: 90 /* exactly 3, ignoring 30 min */, minuteAngle: 180 });
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.includes('exactly on an hour mark'))).toBe(true);
  });
});

// ─── 7. COINCIDENCE GUARD ────────────────────────────────────────────────────

describe('validateHandsNotFalselyCoincident', () => {
  it('12:00 is a genuine coincidence — no error', () => {
    const { hourAngle, minuteAngle } = getClockAngles(0, 0);
    const r = validateHandsNotFalselyCoincident(0, 0, { hourAngle, minuteAngle });
    expect(r.valid).toBe(true);
  });

  it('3:00 — hands should NOT be coincident', () => {
    const { hourAngle, minuteAngle } = getClockAngles(3, 0);
    expect(handsAreCoincident(hourAngle, minuteAngle)).toBe(false);
  });

  it('flags false coincidence: broken impl that puts both hands at 90° for 3:xx', () => {
    // Simulate bug where hour hand angle = minute hand angle at :00
    const r = validateHandsNotFalselyCoincident(3, 0, { hourAngle: 0, minuteAngle: 0 });
    expect(r.valid).toBe(false);
    expect(r.errors[0]).toMatch(/coincident/);
  });
});

// ─── 8. NO TRANSFORM-ORIGIN VALIDATION ───────────────────────────────────────

describe('validateNoTransformOriginUsed', () => {
  it('passes clean SVG markup', () => {
    const svg = '<svg><line data-testid="hour-hand" x1="140" y1="140" x2="200" y2="100" /></svg>';
    expect(validateNoTransformOriginUsed(svg).valid).toBe(true);
  });

  it('fails when transform-origin is present', () => {
    const svg = '<svg><line style="transform-origin: 140px 140px" data-testid="hour-hand" /></svg>';
    const r = validateNoTransformOriginUsed(svg);
    expect(r.valid).toBe(false);
    expect(r.errors[0]).toMatch(/transform-origin/);
  });

  it('fails when rotate() is applied to a clock hand', () => {
    const svg = '<svg><line data-testid="hour-hand" transform="rotate(90, 140, 140)" /></svg>';
    const r = validateNoTransformOriginUsed(svg);
    expect(r.valid).toBe(false);
  });
});

// ─── 9. HOUR NUMERAL POSITION UTILITY ────────────────────────────────────────

const CX = 140; // SVG centre x (CLOCK_SIZE / 2)
const CY = 140; // SVG centre y
const R = 80;   // numeral ring radius

describe('getHourNumeralPosition — formula: (hour / 12) × 360°', () => {
  // Cardinal positions
  it('12 → top    (angleDeg = 0°, y < CY, x ≈ CX)', () => {
    const { x, y, angleDeg } = getHourNumeralPosition(12, CX, CY, R);
    expect(angleDeg).toBeCloseTo(360); // 360 ≡ 0
    expect(x).toBeCloseTo(CX, 1);
    expect(y).toBeCloseTo(CY - R, 1); // above centre
  });

  it('3 → right   (angleDeg = 90°, x > CX, y ≈ CY)', () => {
    const { x, y, angleDeg } = getHourNumeralPosition(3, CX, CY, R);
    expect(angleDeg).toBeCloseTo(90);
    expect(x).toBeCloseTo(CX + R, 1); // right of centre
    expect(y).toBeCloseTo(CY, 1);
  });

  it('6 → bottom  (angleDeg = 180°, y > CY, x ≈ CX)', () => {
    const { x, y, angleDeg } = getHourNumeralPosition(6, CX, CY, R);
    expect(angleDeg).toBeCloseTo(180);
    expect(x).toBeCloseTo(CX, 1);
    expect(y).toBeCloseTo(CY + R, 1); // below centre
  });

  it('9 → left    (angleDeg = 270°, x < CX, y ≈ CY)', () => {
    const { x, y, angleDeg } = getHourNumeralPosition(9, CX, CY, R);
    expect(angleDeg).toBeCloseTo(270);
    expect(x).toBeCloseTo(CX - R, 1); // left of centre
    expect(y).toBeCloseTo(CY, 1);
  });

  it('1 → 30° clockwise from top (not at the 12 position)', () => {
    const { angleDeg } = getHourNumeralPosition(1, CX, CY, R);
    expect(angleDeg).toBeCloseTo(30);
    expect(angleDeg).not.toBeCloseTo(0, 0); // must NOT be at 12 o'clock
  });

  it('all 12 numerals are evenly spaced 30° apart', () => {
    const angles = Array.from({ length: 12 }, (_, i) =>
      getHourNumeralPosition(i + 1, CX, CY, R).angleDeg,
    );
    for (let i = 1; i < angles.length; i++) {
      const diff = angles[i] - angles[i - 1];
      expect(diff).toBeCloseTo(30, 1);
    }
  });

  // Regression: the off-by-one formula would place hour 1 at 0° (12 position)
  it('REGRESSION: (index/12) formula is WRONG — (hour/12) is correct', () => {
    const WRONG_angle_for_1 = (0 / 12) * 360;  // index=0 → 0° = 12 position ← BUG
    const RIGHT_angle_for_1 = (1 / 12) * 360;  // hour=1  → 30°              ← FIX
    expect(WRONG_angle_for_1).toBeCloseTo(0);    // wrong formula gives 0° for "1"
    expect(RIGHT_angle_for_1).toBeCloseTo(30);   // correct formula gives 30°

    const { angleDeg } = getHourNumeralPosition(1, CX, CY, R);
    expect(angleDeg).toBeCloseTo(30);            // utility uses the correct formula
    expect(angleDeg).not.toBeCloseTo(0, 0);      // must NOT equal the wrong answer
  });
});

// ─── 10. NUMERAL POSITION VALIDATION UTILITY ─────────────────────────────────

describe('validateNumeralPositions — detects off-by-one numeral placement', () => {
  // Build correct positions using getHourNumeralPosition
  function buildCorrect(): Array<{ hour: number; x: number; y: number }> {
    return Array.from({ length: 12 }, (_, i) => {
      const hour = i + 1;
      const { x, y } = getHourNumeralPosition(hour, CX, CY, R);
      return { hour, x, y };
    });
  }

  // Build WRONG positions using the off-by-one formula (index/12 instead of hour/12)
  function buildBuggy(): Array<{ hour: number; x: number; y: number }> {
    return Array.from({ length: 12 }, (_, index) => {
      const hour = index + 1;
      const angle = (index / 12) * Math.PI * 2; // off-by-one bug
      const x = CX + Math.cos(angle - Math.PI / 2) * R;
      const y = CY + Math.sin(angle - Math.PI / 2) * R;
      return { hour, x, y };
    });
  }

  it('passes for correctly placed numerals', () => {
    const r = validateNumeralPositions(buildCorrect(), CX, CY);
    expect(r.valid).toBe(true);
    expect(r.errors).toHaveLength(0);
  });

  it('fails for off-by-one (index/12) buggy placement', () => {
    const r = validateNumeralPositions(buildBuggy(), CX, CY);
    expect(r.valid).toBe(false);
    // Every numeral except 12 (which coincidentally lands close to its position
    // but off by 30°) should be flagged
    expect(r.errors.length).toBeGreaterThan(0);
  });

  it('flags specific hours in error messages for buggy placement', () => {
    const r = validateNumeralPositions(buildBuggy(), CX, CY);
    // Hour 1 is placed at 0° (12 position) — must be flagged
    const hourOneError = r.errors.find((e) => e.includes('Hour numeral 1'));
    expect(hourOneError).toBeTruthy();
    expect(hourOneError).toMatch(/expected 30/);
  });

  it('cardinal check: 12 at top, 3 at right, 6 at bottom, 9 at left', () => {
    const correct = buildCorrect();
    const n12 = correct.find((n) => n.hour === 12)!;
    const n3  = correct.find((n) => n.hour === 3)!;
    const n6  = correct.find((n) => n.hour === 6)!;
    const n9  = correct.find((n) => n.hour === 9)!;

    // 12 is above centre
    expect(n12.y).toBeLessThan(CY);
    expect(Math.abs(n12.x - CX)).toBeLessThan(2);

    // 3 is to the right
    expect(n3.x).toBeGreaterThan(CX);
    expect(Math.abs(n3.y - CY)).toBeLessThan(2);

    // 6 is below centre
    expect(n6.y).toBeGreaterThan(CY);
    expect(Math.abs(n6.x - CX)).toBeLessThan(2);

    // 9 is to the left
    expect(n9.x).toBeLessThan(CX);
    expect(Math.abs(n9.y - CY)).toBeLessThan(2);
  });

  it('cardinal validation fails when 3 is on the WRONG side (left instead of right)', () => {
    const positions = buildCorrect();
    // Move hour 3 to the left side (mirror it) to simulate a rendering bug
    const mirrored = positions.map((n) =>
      n.hour === 3 ? { ...n, x: CX - (n.x - CX) } : n,
    );
    const r = validateNumeralPositions(mirrored, CX, CY);
    expect(r.valid).toBe(false);
    expect(r.errors.some((e) => e.includes('Hour numeral 3'))).toBe(true);
  });
});

// ─── 11. NUMERAL ↔ HAND ALIGNMENT ────────────────────────────────────────────

describe('Hour numeral position aligns with clock hand angle', () => {
  it('hour 3 numeral and hour hand at 3:00 point in the same direction', () => {
    const { angleDeg: numeralAngle } = getHourNumeralPosition(3, CX, CY, R);
    const { hourAngle: handAngle } = getClockAngles(3, 0);
    // Both should be at 90° (3 o'clock position)
    expect(numeralAngle).toBeCloseTo(90, 1);
    expect(handAngle).toBeCloseTo(90, 1);
  });

  it('hour 12 numeral and hour hand at 12:00 are both at 0°', () => {
    const { angleDeg: numeralAngle } = getHourNumeralPosition(12, CX, CY, R);
    const { hourAngle: handAngle } = getClockAngles(0, 0); // hours=0 = midnight = 12
    expect(numeralAngle % 360).toBeCloseTo(0, 1); // 360 ≡ 0
    expect(handAngle).toBeCloseTo(0, 1);
  });

  it('all 12 hour numerals align with hand angle at each exact hour', () => {
    for (let hour = 1; hour <= 12; hour++) {
      const { angleDeg: numeralAngle } = getHourNumeralPosition(hour, CX, CY, R);
      const h = hour % 12; // 12 → 0 for getClockAngles
      const { hourAngle: handAngle } = getClockAngles(h, 0);
      expect(numeralAngle % 360).toBeCloseTo(handAngle, 1);
    }
  });
});
