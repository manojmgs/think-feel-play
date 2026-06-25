import type { AgeBand } from '@/config/skillsConfig';

export function getAgeBandLabel(ageBand: AgeBand): string {
  const labels: Record<AgeBand, string> = {
    '3-5': 'Explorer',
    '6-7': 'Causal Thinker',
    '8-10': 'Strategic Planner',
    '11-13': 'Systems Thinker',
    '14-18': 'Mastery',
  };
  return labels[ageBand] || ageBand;
}

export const AVAILABLE_AVATARS = [
  // Young kids (3-5)
  '🐰', '🐻', '🦊', '🐱', '🐶', '🐼',
  // Kids (6-9)
  '🧒', '👧', '👦', '🧒🏽', '👧🏾', '👦🏻',
  // Tweens (10-13)
  '🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻',
  // Teens (14-17)
  '🧑‍💻', '👩‍🎨', '👨‍🔬', '🧑‍🎤', '👩‍💼', '👨‍🎓',
  // Universal favorites
  '🦁', '🐯', '🦄', '🐉', '🦖', '🚀', '⭐', '🌟', '💫', '🎨', '🎮', '🎯'
] as const;

export function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}
