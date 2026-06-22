/**
 * Parent setup domain layer (pure, no React/browser APIs).
 */

export interface ParentSettings {
  email: string;
  screenTimeLimit: number; // minutes per day, 0 = unlimited
  ageAppropriateOnly: boolean;
  allowCompetitive: boolean;
  allowSocial: boolean;
  parentAge?: number;
}

export interface ScreenTimeOption {
  value: number;
  label: string;
  description: string;
}

/** Minutes-per-day choices, index-aligned with copy.screenTimeOptions (0 = unlimited). */
export const SCREEN_TIME_VALUES = [30, 60, 120, 0] as const;

const PLACEHOLDER_CHILD_NAME = 'Your child';

/** Build the initial parent settings, seeding the email when known. */
export function createInitialSettings(initialEmail?: string): ParentSettings {
  return {
    email: initialEmail || '',
    screenTimeLimit: 60,
    ageAppropriateOnly: true,
    allowCompetitive: false,
    allowSocial: false,
    parentAge: undefined,
  };
}

/** Localize the placeholder child name without leaking it into copy. */
export function resolveDisplayChildName(childName: string, language: string): string {
  if (childName !== PLACEHOLDER_CHILD_NAME) {
    return childName;
  }
  return language === 'hi' ? 'आपके बच्चे' : childName;
}

/** Map localized screen-time copy onto concrete minute values. */
export function buildScreenTimeOptions(
  options: ReadonlyArray<{ label: string; description: string }>,
): ScreenTimeOption[] {
  return options.map((option, index) => ({
    value: SCREEN_TIME_VALUES[index] ?? 0,
    label: option.label,
    description: option.description,
  }));
}

/** Parse a free-text parent age input into a number or undefined. */
export function parseParentAge(raw: string): number | undefined {
  return raw ? Number(raw) : undefined;
}
