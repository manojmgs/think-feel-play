/**
 * Splash screen domain layer (pure constants + transforms, no React).
 */

export interface Floater {
  emoji: string;
  top: string;
  left?: string;
  right?: string;
  duration: number;
  delay: number;
  size: string;
  opacity: number;
}

export interface PowerModule {
  icon: string;
  key: string;
}

export const FLOATERS: Floater[] = [
  { emoji: '🚀', top: '9%', left: '8%', duration: 4, delay: 0, size: 'text-4xl', opacity: 0.8 },
  { emoji: '🧩', top: '17%', right: '8%', duration: 3.6, delay: 0.3, size: 'text-4xl', opacity: 0.75 },
  { emoji: '⭐', top: '58%', left: '5%', duration: 5, delay: 0.6, size: 'text-3xl', opacity: 0.65 },
  { emoji: '💡', top: '68%', right: '7%', duration: 4.4, delay: 0.2, size: 'text-4xl', opacity: 0.7 },
  { emoji: '🎮', top: '38%', right: '3%', duration: 4.2, delay: 0.9, size: 'text-3xl', opacity: 0.55 },
  { emoji: '🌈', top: '35%', left: '4%', duration: 4.8, delay: 0.5, size: 'text-3xl', opacity: 0.55 },
];

export const POWER_MODULES: PowerModule[] = [
  { icon: '🧠', key: 'focus' },
  { icon: '💛', key: 'feel' },
  { icon: '💡', key: 'imagine' },
  { icon: '🎮', key: 'play' },
];

/** Progress percentage at which tap-to-skip becomes available. */
export const SKIP_THRESHOLD = 80;
/** Percentage added on each progress tick. */
export const PROGRESS_INCREMENT = 2;
/** Number of ticks used to fill the bar from 0 to 100. */
export const PROGRESS_TICKS = 50;
/** Delay before invoking onComplete so the exit animation can play. */
export const FINISH_DELAY_MS = 450;
/** Delay before the splash narration starts. */
export const NARRATION_DELAY_MS = 300;

/** Milliseconds between progress ticks for a given total duration. */
export function progressStepMs(duration: number): number {
  return duration / PROGRESS_TICKS;
}

/** Advance progress by one tick, clamped to 100. */
export function nextProgress(prev: number): number {
  return Math.min(prev + PROGRESS_INCREMENT, 100);
}

/** How many power modules should appear active for the current progress. */
export function computeActiveModuleCount(progress: number, total: number): number {
  return Math.min(total, Math.ceil((progress / 100) * total));
}

/** Whether tap-to-skip is allowed at the current progress. */
export function canSkip(progress: number): boolean {
  return progress >= SKIP_THRESHOLD;
}
