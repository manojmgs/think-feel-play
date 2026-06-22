/**
 * Domain constants (Blueprint v3.1 canonical)
 */

export const DOMAINS = {
  'critical-thinking': {
    subDomains: ['logic-puzzles', 'social-emotional', 'ethical-reasoning', 'decision-making'],
    tokenMultiplier: 1.0,
    icon: '🧠',
    color: '#6366F1',
    description: 'Baseline cognitive load',
  },
  math: {
    subDomains: ['arithmetic', 'geometry', 'patterns', 'measurement', 'data-analysis'],
    tokenMultiplier: 1.2,
    icon: '🔢',
    color: '#10B981',
    description: 'Higher precision required, reward accordingly',
  },
  science: {
    subDomains: ['physics', 'biology', 'chemistry', 'earth-science', 'scientific-method'],
    tokenMultiplier: 1.1,
    icon: '🔬',
    color: '#8B5CF6',
    description: 'Hypothesis-testing and multi-variable planning',
  },
  language: {
    subDomains: ['vocabulary', 'grammar', 'reading-comprehension', 'writing', 'communication'],
    tokenMultiplier: 0.9,
    icon: '📚',
    color: '#F59E0B',
    description: 'More forgiving, encourages exploration',
  },
  creativity: {
    subDomains: ['art', 'music', 'storytelling', 'design-thinking'],
    tokenMultiplier: 0.8,
    icon: '🎨',
    color: '#EC4899',
    description: 'Process over precision, no wrong answers',
  },
} as const;

export type DomainKey = keyof typeof DOMAINS;

/** Canonical multiplier rounding policy used by token earnings. */
export const MULTIPLIER_ROUNDING = 'floor' as const;

export const applyMultiplierRounding = (value: number): number => {
  // Blueprint v3.1: floor rounding
  return Math.floor(value);
};
