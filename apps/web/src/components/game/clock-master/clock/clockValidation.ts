export interface ClockValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface AngleSet {
  hourAngle: number;
  minuteAngle: number;
}

export function validateAngles(hours: number, minutes: number, angles: AngleSet): ClockValidationResult {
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

  if (m !== 0 && angles.hourAngle % 30 === 0) {
    errors.push(
      `hourAngle is exactly on an hour mark (${angles.hourAngle}°) but minutes = ${m} ≠ 0. ` +
      `Hour hand must have a fractional offset when minutes ≠ 0.`,
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function validateHandLengths(hourHandLength: number, minuteHandLength: number): ClockValidationResult {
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

export function validateNoTransformOriginUsed(svgMarkup: string): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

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

export function handsAreCoincident(hourAngle: number, minuteAngle: number): boolean {
  return Math.abs(hourAngle - minuteAngle) < 0.1 ||
    Math.abs(hourAngle - minuteAngle - 360) < 0.1 ||
    Math.abs(hourAngle - minuteAngle + 360) < 0.1;
}

export function validateHandsNotFalselyCoincident(hours: number, minutes: number, angles: AngleSet): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  const h = ((hours % 12) + 12) % 12;
  const m = ((minutes % 60) + 60) % 60;

  const isGenuineCoincidence = h === 0 && m === 0;

  if (!isGenuineCoincidence && m === 0 && handsAreCoincident(angles.hourAngle, angles.minuteAngle)) {
    errors.push(
      `Hour and minute hands are coincident at ${hours}:00 but should not be. ` +
      `Hour hand should be at ${h * 30}°, minute hand at 0°. ` +
      `This is a rendering bug.`,
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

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

export interface NumeralPosition {
  hour: number;
  x: number;
  y: number;
}

export function validateNumeralPositions(
  numerals: NumeralPosition[],
  cx: number,
  cy: number,
  toleranceDeg: number = 1,
): ClockValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const { hour, x, y } of numerals) {
    const expectedAngleDeg = (hour / 12) * 360;
    const dx = x - cx;
    const dy = y - cy;
    const actualAngleDeg = (Math.atan2(dy, dx) * (180 / Math.PI) + 90 + 360) % 360;

    const diff = Math.abs(actualAngleDeg - expectedAngleDeg);
    const wrappedDiff = Math.min(diff, 360 - diff);

    if (wrappedDiff > toleranceDeg) {
      errors.push(
        `Hour numeral ${hour} at (${x.toFixed(1)}, ${y.toFixed(1)}) has angle ${actualAngleDeg.toFixed(2)}°, ` +
        `expected ${expectedAngleDeg.toFixed(2)}° (Δ=${wrappedDiff.toFixed(2)}°).`,
      );
    }
  }

  return { valid: errors.length === 0, errors, warnings };
}
