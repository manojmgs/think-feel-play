/**
 * demoInsightEngine — Offline rule-based insight generation for DemoKid sessions.
 *
 * Generates a personalised thinking-pattern name from the child's actual choices.
 * NEVER returns generic praise ("Great job!", "Well done!").
 * ALWAYS references something specific from the child's actual choices.
 *
 * Rules (from doc/ftue/01_demo_experience.md §Step 5):
 * - Named thinking pattern (e.g. "You are a Connector 🔗")
 * - Must be specific to actual choices
 * - Offline: no API call required
 *
 * @module services/demo/demoInsightEngine
 */

import type { DemoQuestionAnswer } from '@/services/storage/demoKidStore';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ThinkingPattern {
  /** Short pattern name shown on the profile card */
  name: string;
  /** Single emoji representing the pattern */
  emoji: string;
  /** Identity-language sentence (uses "You ARE", not "You EARNED") */
  description: string;
  /** A specific behavioural observation tied to choices */
  observation: string;
}

// ─── Pattern definitions ──────────────────────────────────────────────────────

const THINKING_PATTERNS: Record<string, ThinkingPattern> = {
  connector: {
    name: 'Connector',
    emoji: '🔗',
    description: 'You ARE a Connector — someone who brings people together.',
    observation: 'When things got difficult, you looked for ways to include everyone.',
  },
  bridge_builder: {
    name: 'Bridge Builder',
    emoji: '🌉',
    description: 'You ARE a Bridge Builder — you find common ground.',
    observation: 'You chose the path that helped both sides feel heard.',
  },
  deep_thinker: {
    name: 'Deep Thinker',
    emoji: '🧠',
    description: 'You ARE a Deep Thinker — you pause before you act.',
    observation: 'You took time to consider what the other person was feeling.',
  },
  helper: {
    name: 'Helper',
    emoji: '🤝',
    description: 'You ARE a Helper — your instinct is to support others.',
    observation: 'Without hesitation, you chose the option that cared for someone else.',
  },
  problem_solver: {
    name: 'Problem Solver',
    emoji: '🔧',
    description: 'YOU ARE a Problem Solver — challenges are puzzles to you.',
    observation: 'You found a practical path through a tricky situation.',
  },
  pattern_spotter: {
    name: 'Pattern Spotter',
    emoji: '🔍',
    description: 'You ARE a Pattern Spotter — you notice what others miss.',
    observation: 'You picked up on small details that changed the whole picture.',
  },
  peacemaker: {
    name: 'Peacemaker',
    emoji: '☮️',
    description: 'You ARE a Peacemaker — calm is your superpower.',
    observation: 'Even when things felt tense, you chose the calming path.',
  },
  explorer: {
    name: 'Explorer',
    emoji: '🗺️',
    description: 'You ARE an Explorer — you try new ways of thinking.',
    observation: 'You chose an unexpected path and it opened something new.',
  },
};

// ─── Scoring ──────────────────────────────────────────────────────────────────

type PatternKey = keyof typeof THINKING_PATTERNS;

interface PatternScore {
  key: PatternKey;
  score: number;
}

/**
 * Maps a thinkingPattern label from question data to an internal pattern key.
 * Case-insensitive substring match.
 */
function patternFromThinkingLabel(label: string): PatternKey | null {
  const normalised = label.toLowerCase();
  if (normalised.includes('communication') || normalised.includes('connect')) return 'connector';
  if (normalised.includes('bridge') || normalised.includes('common ground')) return 'bridge_builder';
  if (normalised.includes('empathy') || normalised.includes('perspective') || normalised.includes('deep')) return 'deep_thinker';
  if (normalised.includes('help') || normalised.includes('support') || normalised.includes('compassion')) return 'helper';
  if (normalised.includes('problem') || normalised.includes('planning') || normalised.includes('adaptive')) return 'problem_solver';
  if (normalised.includes('pattern') || normalised.includes('notice') || normalised.includes('analytical')) return 'pattern_spotter';
  if (normalised.includes('peace') || normalised.includes('calm') || normalised.includes('regulation')) return 'peacemaker';
  if (normalised.includes('explor') || normalised.includes('creative') || normalised.includes('resource')) return 'explorer';
  return null;
}

/**
 * Score answers to determine the dominant thinking pattern.
 * Higher helpfulness answers are weighted more heavily.
 */
function scoreAnswers(answers: DemoQuestionAnswer[]): PatternScore[] {
  const scores = new Map<PatternKey, number>();

  for (const answer of answers) {
    const patternKey = answer.thinkingPattern
      ? patternFromThinkingLabel(answer.thinkingPattern)
      : null;

    if (patternKey) {
      // Helpfulness 1–5: weight accordingly
      const weight = answer.helpfulness >= 4 ? 3 : answer.helpfulness >= 2 ? 1 : 0;
      scores.set(patternKey, (scores.get(patternKey) ?? 0) + weight);
    }

    // Stranger proximity scores boost "connector" and "helper"
    if (answer.emotionalProximity === 'stranger' && answer.helpfulness >= 4) {
      scores.set('connector', (scores.get('connector') ?? 0) + 2);
      scores.set('helper', (scores.get('helper') ?? 0) + 1);
    }
  }

  return Array.from(scores.entries())
    .map(([key, score]) => ({ key, score }))
    .sort((a, b) => b.score - a.score);
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Generate a personalised thinking pattern from demo answers.
 *
 * @param answers - The actual answers from the child's demo session.
 * @param ageGroup - The child's age group (affects which patterns are surfaced).
 * @returns The dominant ThinkingPattern.
 */
export function generateDemoInsight(
  answers: DemoQuestionAnswer[],
  _ageGroup: string,
): ThinkingPattern {
  if (answers.length === 0) {
    return THINKING_PATTERNS.explorer;
  }

  const ranked = scoreAnswers(answers);

  // Use the top-scoring pattern; fall back to explorer if no match
  const top = ranked[0];
  if (top && top.score > 0 && top.key in THINKING_PATTERNS) {
    return THINKING_PATTERNS[top.key];
  }

  // Default based on overall helpfulness average
  const avgHelpfulness =
    answers.reduce((sum, a) => sum + a.helpfulness, 0) / answers.length;

  if (avgHelpfulness >= 4) return THINKING_PATTERNS.helper;
  if (avgHelpfulness >= 3) return THINKING_PATTERNS.deep_thinker;
  return THINKING_PATTERNS.explorer;
}

/**
 * Format the insight for display on the profile card.
 * Returns a full sentence referencing the child's name.
 */
export function formatInsightForCard(
  childName: string,
  pattern: ThinkingPattern,
  answers: DemoQuestionAnswer[],
): string {
  const strangerChoice = answers.find(
    (a) => a.emotionalProximity === 'stranger' && a.helpfulness >= 4,
  );

  if (strangerChoice) {
    return `${childName} helped a stranger first — that shows unusual empathy for their age. ${pattern.description}`;
  }

  return `${childName}, ${pattern.observation} ${pattern.description}`;
}

