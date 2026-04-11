/**
 * clockValidation.ts
 *
 * Stand-alone validation utilities for the HoraAnalogClock component.
 * Run via: npx ts-node clock/clockValidation.ts
 *   or import in tests for programmatic checks.
 *
 * Detects:
 *   1. Incorrect angle calculations
 *   2. Improper use of CSS transform-origin (should not be used — we use coordinates)
 *   3. Equal hand lengths (hour must be shorter than minute)
 *   4. Hour hand coinciding with minute hand when minutes ≠ 0 (regression guard)
 */

export interface ClockValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// ─── 1. ANGLE VALIDATION ─────────────────────────────────────────────────────

export interface AngleSet {
  hourAngle: number;
  minuteAngle: number;
}

/**
 * Validate that computed angles match the canonical formulas:
 *   minuteAngle = minutes × 6                   (0–354, step 6)
 *   hourAngle   = (hours % 12) × 30 + min × 0.5 (0–359.5)
 */
export function validateAngles(
  hours: number,
  minutes: number,
  angles: AngleSet,
): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const h = ((hours % 12) + 12) % 12;
  const m = ((minutes % 60) + 60) % 60;

  const expectedMinuteAngle = m * 6;
  const expectedHourAngle = h * 30 + m * 0.5;

  if (Math.abs(angles.minuteAngle - expectedMinuteAngle) > 0.01) {
    errors.push(
      `minuteAngle incorrect at ${hours}:${String(minutes).padStart(2, '0')}: ` +
      `got ${angles.minuteAngle.toFixed(2)}°, expected ${expectedMinuteAngle.toFixed(2)}°`,
    );
  }

  if (Math.abs(angles.hourAngle - expectedHourAngle) > 0.01) {
    errors.push(
      `hourAngle incorrect at ${hours}:${String(minutes).padStart(2, '0')}: ` +
      `got ${angles.hourAngle.toFixed(2)}°, expected ${expectedHourAngle.toFixed(2)}°`,
    );
  }

  // Guard: hour hand must NOT sit exactly on an hour mark unless minutes = 0
  if (m !== 0 && angles.hourAngle % 30 === 0) {
    errors.push(
      `hourAngle is exactly on an hour mark (${angles.hourAngle}°) but minutes = ${m} ≠ 0. ` +
      `Hour hand must have a fractional offset when minutes ≠ 0.`,
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ─── 2. HAND LENGTH VALIDATION ───────────────────────────────────────────────

/**
 * Validate that the hour hand is strictly shorter than the minute hand.
 */
export function validateHandLengths(
  hourHandLength: number,
  minuteHandLength: number,
): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (hourHandLength >= minuteHandLength) {
    errors.push(
      `Hour hand length (${hourHandLength}) must be strictly less than ` +
      `minute hand length (${minuteHandLength}). ` +
      `Children learn to distinguish hands by length.`,
    );
  }

  if (hourHandLength <= 0) {
    errors.push(`Hour hand length must be positive, got ${hourHandLength}.`);
  }
  if (minuteHandLength <= 0) {
    errors.push(`Minute hand length must be positive, got ${minuteHandLength}.`);
  }

  const ratio = minuteHandLength / hourHandLength;
  if (ratio < 1.2) {
    warnings.push(
      `Minute hand is only ${ratio.toFixed(2)}× longer than hour hand. ` +
      `A ratio of at least 1.3 is recommended for readability.`,
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ─── 3. CSS TRANSFORM-ORIGIN VALIDATION ──────────────────────────────────────

/**
 * This component does NOT use CSS transform/rotate — it computes SVG line
 * endpoints directly. Call this to assert that no transform-related attributes
 * have crept into the rendered SVG.
 *
 * Pass the serialised SVG markup (e.g. from element.outerHTML).
 */
export function validateNoTransformOriginUsed(svgMarkup: string): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Detect CSS rotation on clock hands
  if (/transform-origin/.test(svgMarkup)) {
    errors.push(
      'Found "transform-origin" in SVG markup. ' +
      'HoraAnalogClock uses coordinate-based lines, not CSS rotation. ' +
      'Remove transform-origin to prevent rotation-centre drift.',
    );
  }

  if (/rotate\s*\(/.test(svgMarkup) && /data-testid="(hour|minute)-hand"/.test(svgMarkup)) {
    errors.push(
      'Found CSS/SVG rotate() on a clock hand. ' +
      'Use x2/y2 coordinate computation instead to guarantee the rotation centre is exactly (CENTER, CENTER).',
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ─── 4. COINCIDENCE GUARD ────────────────────────────────────────────────────

/**
 * Returns true when the hour and minute hands are genuinely coincident
 * (they overlap naturally at ~12:00, ~1:05, ~2:10, etc.).
 * A false positive here indicates a calculation bug.
 */
export function handsAreCoincident(hourAngle: number, minuteAngle: number): boolean {
  return Math.abs(hourAngle - minuteAngle) < 0.1 ||
    Math.abs(hourAngle - minuteAngle - 360) < 0.1 ||
    Math.abs(hourAngle - minuteAngle + 360) < 0.1;
}

/**
 * Validate that for a given time the hands are NOT coincident unless the time
 * is one of the genuine overlap times.
 *
 * Genuine overlaps occur at:
 *   12:00:00, 1:05:27, 2:10:54, 3:16:21, 4:21:49, 5:27:16,
 *   6:32:43, 7:38:10, 8:43:38, 9:49:05, 10:54:32, (11:60 = 12:00)
 *
 * For pedagogical purposes we only flag cases where minutes = 0 and hours ≠ 0,
 * which would be an obvious rendering bug.
 */
export function validateHandsNotFalselyCoincident(
  hours: number,
  minutes: number,
  angles: AngleSet,
): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const h = ((hours % 12) + 12) % 12;
  const m = ((minutes % 60) + 60) % 60;

  const isGenuineCoincidence = h === 0 && m === 0; // 12:00

  if (!isGenuineCoincidence && m === 0 && handsAreCoincident(angles.hourAngle, angles.minuteAngle)) {
    errors.push(
      `Hour and minute hands are coincident at ${hours}:00 but should not be. ` +
      `Hour hand should be at ${h * 30}°, minute hand at 0°. ` +
      `This is a rendering bug.`,
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

// ─── 5. FULL SUITE ────────────────────────────────────────────────────────────

/**
 * Run all validations for a given time and set of computed angles.
 * Call this in CI or as part of a pre-render assertion.
 */
export function validateClockRender(
  hours: number,
  minutes: number,
  angles: AngleSet,
  handLengths: { hourHandLength: number; minuteHandLength: number },
  svgMarkup?: string,
): ClockValidationResult {
  const all: ClockValidationResult[] = [
    validateAngles(hours, minutes, angles),
    validateHandLengths(handLengths.hourHandLength, handLengths.minuteHandLength),
    validateHandsNotFalselyCoincident(hours, minutes, angles),
    svgMarkup ? validateNoTransformOriginUsed(svgMarkup) : { valid: true, errors: [], warnings: [] },
  ];

  return {
    valid: all.every((r) => r.valid),
    errors: all.flatMap((r) => r.errors),
    warnings: all.flatMap((r) => r.warnings),
  };
}

// ─── 6. NUMERAL POSITION VALIDATION ──────────────────────────────────────────

export interface NumeralPosition {
  hour: number;   // 1–12
  x: number;
  y: number;
}

/**
 * Validate that each hour numeral is at the correct angular position.
 *
 * Correct formula: angleDeg = (hour / 12) × 360
 *   12 → 0°   (top)
 *    3 → 90°  (right)
 *    6 → 180° (bottom)
 *    9 → 270° (left)
 *
 * Off-by-one error: using (hour - 1) / 12 × 360 shifts every numeral
 * one position counter-clockwise — this is the bug we're guarding against.
 *
 * @param numerals  Array of { hour, x, y } read from the rendered SVG
 * @param cx        SVG centre x
 * @param cy        SVG centre y
 * @param toleranceDeg  Maximum allowed angular error in degrees (default 1°)
 */
export function validateNumeralPositions(
  numerals: NumeralPosition[],
  cx: number,
  cy: number,
  toleranceDeg: number = 1,
): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const { hour, x, y } of numerals) {
    // Expected angle (clockwise from top)
    const expectedAngleDeg = (hour / 12) * 360;

    // Compute actual angle from SVG coordinates
    const dx = x - cx;
    const dy = y - cy;
    const actualAngleDeg = (Math.atan2(dy, dx) * (180 / Math.PI) + 90 + 360) % 360;

    const diff = Math.abs(actualAngleDeg - expectedAngleDeg);
    const wrappedDiff = Math.min(diff, 360 - diff);

    if (wrappedDiff > toleranceDeg) {
      errors.push(
        `Hour numeral ${hour} is misplaced: ` +
        `expected ${expectedAngleDeg.toFixed(1)}° but found ${actualAngleDeg.toFixed(1)}° ` +
        `(off by ${wrappedDiff.toFixed(1)}°). ` +
        `Likely cause: using (hour-1)/12 instead of hour/12 in the angle formula.`,
      );
    }
  }

  // Spot-check the cardinal positions
  const by = (h: number) => numerals.find((n) => n.hour === h);
  const n12 = by(12);
  const n3 = by(3);
  const n6 = by(6);
  const n9 = by(9);

  if (n12) {
    const actualY = n12.y - cy;
    const actualX = n12.x - cx;
    if (Math.abs(actualX) > 2 || actualY >= 0) {
      warnings.push(`Hour 12 should be at the top of the clock face (x≈${cx}, y<${cy}), got (${n12.x.toFixed(1)}, ${n12.y.toFixed(1)}).`);
    }
  }
  if (n3) {
    const dx = n3.x - cx;
    if (dx <= 0) {
      errors.push(`Hour 3 should be on the RIGHT side (x > ${cx}), but x=${n3.x.toFixed(1)}.`);
    }
  }
  if (n6) {
    const dy = n6.y - cy;
    if (dy <= 0) {
      errors.push(`Hour 6 should be at the BOTTOM (y > ${cy}), but y=${n6.y.toFixed(1)}.`);
    }
  }
  if (n9) {
    const dx = n9.x - cx;
    if (dx >= 0) {
      errors.push(`Hour 9 should be on the LEFT side (x < ${cx}), but x=${n9.x.toFixed(1)}.`);
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}



if (typeof process !== 'undefined' && process.argv[1]?.endsWith('clockValidation.ts')) {
  const testCases: Array<[number, number]> = [
    [0, 0], [3, 0], [3, 15], [3, 30], [4, 45], [12, 0], [11, 59], [2, 55], [7, 35],
  ];

  const HOUR_HAND_LENGTH = 62;
  const MINUTE_HAND_LENGTH = 92;

  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { getClockAngles } = require('./timeMath') as { getClockAngles: (h: number, m: number) => AngleSet };

  let allValid = true;
  for (const [h, m] of testCases) {
    const angles = getClockAngles(h, m);
    const result = validateClockRender(h, m, angles, { hourHandLength: HOUR_HAND_LENGTH, minuteHandLength: MINUTE_HAND_LENGTH });
    if (!result.valid) {
      allValid = false;
      console.error(`\n❌ FAIL ${h}:${String(m).padStart(2, '0')}`);
      result.errors.forEach((e) => console.error(`   ERROR: ${e}`));
    } else {
      console.log(`✅ PASS ${h}:${String(m).padStart(2, '0')}`);
    }
    result.warnings.forEach((w) => console.warn(`   WARN: ${w}`));
  }

  if (!allValid) process.exit(1);
  console.log('\n✅ All clock validation checks passed.');
}

