import type { ClockMasterTimeModel as TimeModel } from '../types/core';

export const CLOCK_FACE_DEGREES = 360;
export const MINUTES_PER_HOUR = 60;
export const HOURS_ON_FACE = 12;

export function normalizeMinutes(minutes: number): number {
  return ((minutes % MINUTES_PER_HOUR) + MINUTES_PER_HOUR) % MINUTES_PER_HOUR;
}

export function normalizeHours24(hours: number): number {
  return ((hours % 24) + 24) % 24;
}

export function toDisplayHour(hours24: number): number {
  const normalized = normalizeHours24(hours24) % HOURS_ON_FACE;
  return normalized === 0 ? 12 : normalized;
}

export function roundToSnap(value: number, snap: number): number {
  if (snap <= 1) return normalizeMinutes(Math.round(value));
  return normalizeMinutes(Math.round(value / snap) * snap);
}

export function getClockAngles(hours: number, minutes: number): { hourAngle: number; minuteAngle: number } {
  const displayHour = normalizeHours24(hours) % HOURS_ON_FACE;
  const minuteAngle = normalizeMinutes(minutes) * 6;
  const hourAngle =
    ((displayHour + normalizeMinutes(minutes) / MINUTES_PER_HOUR) / HOURS_ON_FACE) *
    CLOCK_FACE_DEGREES;
  return { hourAngle, minuteAngle };
}

export function timeToAngle(time: TimeModel, hand: 'hour' | 'minute' | 'second'): number {
  if (hand === 'minute') {
    return normalizeMinutes(time.minutes) * 6;
  }

  if (hand === 'second') {
    return normalizeMinutes(time.seconds) * 6;
  }

  return getClockAngles(time.hours, time.minutes).hourAngle;
}

export function angleToMinute(angle: number, snapMinutes: number): number {
  const rawMinutes = normalizeMinutes(angle / 6);
  return roundToSnap(rawMinutes, snapMinutes);
}

export function angleToHour(angle: number, currentMinutes: number): number {
  const hourWithFraction = ((angle % CLOCK_FACE_DEGREES) + CLOCK_FACE_DEGREES) % CLOCK_FACE_DEGREES / 30;
  const baseHour = Math.round(hourWithFraction - currentMinutes / MINUTES_PER_HOUR);
  const normalized = ((baseHour % HOURS_ON_FACE) + HOURS_ON_FACE) % HOURS_ON_FACE;
  return normalized === 0 ? 0 : normalized;
}

export function angleToTime(angle: number, snapMinutes: number, baseTime: TimeModel, hand: 'hour' | 'minute'): TimeModel {
  if (hand === 'minute') {
    return {
      ...baseTime,
      minutes: angleToMinute(angle, snapMinutes),
    };
  }

  return {
    ...baseTime,
    hours: angleToHour(angle, baseTime.minutes),
  };
}

export function formatTime12(time: TimeModel): string {
  const hours = toDisplayHour(time.hours);
  const minutes = String(normalizeMinutes(time.minutes)).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatTime24(time: TimeModel): string {
  const hours = String(normalizeHours24(time.hours)).padStart(2, '0');
  const minutes = String(normalizeMinutes(time.minutes)).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function getMinuteDifference(expected: TimeModel, actual: TimeModel): number {
  const diff = Math.abs(normalizeMinutes(expected.minutes) - normalizeMinutes(actual.minutes));
  return Math.min(diff, MINUTES_PER_HOUR - diff);
}

export function getHourDifference(expected: TimeModel, actual: TimeModel): number {
  const expectedHour = normalizeHours24(expected.hours) % HOURS_ON_FACE;
  const actualHour = normalizeHours24(actual.hours) % HOURS_ON_FACE;
  const diff = Math.abs(expectedHour - actualHour);
  return Math.min(diff, HOURS_ON_FACE - diff);
}

export function isWithinTolerance(expected: TimeModel, actual: TimeModel, toleranceMinutes: number): boolean {
  return getMinuteDifference(expected, actual) <= toleranceMinutes;
}

export function clampClockPoint(x: number, y: number, radius: number): { x: number; y: number } {
  const distance = Math.sqrt(x * x + y * y);
  if (distance <= radius || distance === 0) {
    return { x, y };
  }

  const scale = radius / distance;
  return { x: x * scale, y: y * scale };
}

export function pointToAngle(x: number, y: number): number {
  const radians = Math.atan2(y, x);
  const degrees = radians * (180 / Math.PI);
  return (degrees + 90 + CLOCK_FACE_DEGREES) % CLOCK_FACE_DEGREES;
}

export function serializeAnswerTime(time: TimeModel): string {
  return `${formatTime24(time)}:${String(normalizeMinutes(time.seconds)).padStart(2, '0')}`;
}

export function getHourNumeralPosition(
  hour: number,
  cx: number,
  cy: number,
  r: number,
): { x: number; y: number; angleDeg: number } {
  const angleDeg = (hour / 12) * 360;
  const rad = (angleDeg - 90) * (Math.PI / 180);
  return {
    x: cx + Math.cos(rad) * r,
    y: cy + Math.sin(rad) * r,
    angleDeg,
  };
}
