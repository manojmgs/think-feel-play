/**
 * Port: System Clock
 *
 * Adapter pattern — makes timestamps testable by injecting a fake clock.
 */
export interface IClockPort {
  now(): number;
}

