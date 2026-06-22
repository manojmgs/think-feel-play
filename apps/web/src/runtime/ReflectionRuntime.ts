/**
 * ReflectionRuntime — Standardized reflection lifecycle.
 *
 * Reflection is a CORE PLATFORM FEATURE, not a module-specific concern.
 * Every module configures WHEN reflections trigger, but the runtime
 * handles HOW reflections are delivered, recorded, and acted upon.
 *
 * Reflection types:
 *   - self-awareness: "What did you notice about how you thought?"
 *   - mistake-reframe: "That's interesting data about how your brain works"
 *   - transfer: "Where else could you use this thinking?"
 *   - metacognition: "What strategy did you use?"
 *   - celebration: "You ARE someone who thinks carefully"
 *
 * @module @pequemente/runtime/ReflectionRuntime
 */

import type { AgeGroup } from '@/components/game/_platform/types/ageBands';
import type { ReflectionTrigger, ReflectionPrompt, ReflectionOutcome } from './types';

// ─── REFLECTION TRIGGER ENGINE ────────────────────────────────────────────────

export interface ReflectionTriggerContext {
  /** Number of consecutive low-quality answers (qualityRank 0 or 1). */
  readonly consecutiveLowQuality: number;
  /** Current question index (0-based). */
  readonly currentQuestionIndex: number;
  /** Total questions in session. */
  readonly totalQuestions: number;
  /** Whether the session is ending. */
  readonly isSessionEnd: boolean;
  /** Custom events that have fired. */
  readonly firedEvents: readonly string[];
}

/**
 * Pure function — determines whether a reflection should trigger.
 * Modules provide their ReflectionTrigger config; this function evaluates it.
 */
export function shouldTriggerReflection(
  config: ReflectionTrigger,
  context: ReflectionTriggerContext,
): boolean {
  // After N consecutive low answers
  if (
    config.afterConsecutiveLow != null &&
    context.consecutiveLowQuality >= config.afterConsecutiveLow
  ) {
    return true;
  }

  // At specific question indices
  if (
    config.atQuestionIndices?.includes(context.currentQuestionIndex)
  ) {
    return true;
  }

  // At session end
  if (config.atSessionEnd && context.isSessionEnd) {
    return true;
  }

  // After specific events
  if (config.afterEvents?.some((e) => context.firedEvents.includes(e))) {
    return true;
  }

  return false;
}

// ─── REFLECTION PROMPT SELECTION ──────────────────────────────────────────────

/**
 * Select the appropriate reflection prompt based on context.
 *
 * Priority:
 *   1. If triggered by consecutive failures → mistake-reframe
 *   2. If at session midpoint → metacognition
 *   3. If at session end → self-awareness or celebration
 *   4. Default → metacognition
 */
export function selectReflectionType(
  context: ReflectionTriggerContext,
): ReflectionPrompt['type'] {
  if (context.consecutiveLowQuality >= 2) return 'mistake-reframe';
  if (context.isSessionEnd) return 'self-awareness';

  const midpoint = Math.floor(context.totalQuestions / 2);
  if (context.currentQuestionIndex === midpoint) return 'metacognition';

  return 'metacognition';
}

// ─── AGE-APPROPRIATE REFLECTION PROMPTS ───────────────────────────────────────

/** Default reflection prompts per type and age band. */
export const REFLECTION_PROMPT_BANK: ReadonlyArray<ReflectionPrompt> = [
  // Mistake reframe — ages 3-5
  { id: 'mr-3-5-1', type: 'mistake-reframe', ageGroup: '3-5', prompt: 'Your brain just learned something new! What did it learn?' },
  { id: 'mr-3-5-2', type: 'mistake-reframe', ageGroup: '3-5', prompt: 'Ooh, that was a tricky one! Your brain is getting stronger.' },

  // Mistake reframe — ages 5-7
  { id: 'mr-5-7-1', type: 'mistake-reframe', ageGroup: '5-7', prompt: 'That\'s interesting! Your brain tried a different path. What do you think happened?' },
  { id: 'mr-5-7-2', type: 'mistake-reframe', ageGroup: '5-7', prompt: 'You tried something brave! What would you do differently next time?' },

  // Mistake reframe — ages 8-10
  { id: 'mr-8-10-1', type: 'mistake-reframe', ageGroup: '8-10', prompt: 'That answer tells me something about your thinking. What strategy were you using?' },
  { id: 'mr-8-10-2', type: 'mistake-reframe', ageGroup: '8-10', prompt: 'Scientists make mistakes too — that\'s how they learn. What did this teach you?' },

  // Mistake reframe — ages 11-13
  { id: 'mr-11-13-1', type: 'mistake-reframe', ageGroup: '11-13', prompt: 'This is valuable data. What pattern do you notice in your thinking?' },
  { id: 'mr-11-13-2', type: 'mistake-reframe', ageGroup: '11-13', prompt: 'Your brain chose a path. Let\'s examine why. What assumption did you make?' },

  // Mistake reframe — ages 14-17
  { id: 'mr-14-17-1', type: 'mistake-reframe', ageGroup: '14-17', prompt: 'Interesting cognitive choice. What bias might have influenced your thinking here?' },
  { id: 'mr-14-17-2', type: 'mistake-reframe', ageGroup: '14-17', prompt: 'Let\'s analyze this: what was your reasoning process, and where did it diverge?' },

  // Metacognition — ages 5-7
  { id: 'mc-5-7-1', type: 'metacognition', ageGroup: '5-7', prompt: 'How did you figure that out?' },
  { id: 'mc-5-7-2', type: 'metacognition', ageGroup: '5-7', prompt: 'What helped you think about that?' },

  // Metacognition — ages 8-10
  { id: 'mc-8-10-1', type: 'metacognition', ageGroup: '8-10', prompt: 'What strategy did you use to solve that?' },
  { id: 'mc-8-10-2', type: 'metacognition', ageGroup: '8-10', prompt: 'If you were teaching a friend, how would you explain your thinking?' },

  // Metacognition — ages 11-13
  { id: 'mc-11-13-1', type: 'metacognition', ageGroup: '11-13', prompt: 'What thinking tool worked best for you in this session?' },
  { id: 'mc-11-13-2', type: 'metacognition', ageGroup: '11-13', prompt: 'Rate your confidence: how sure were you of your answers? What made you more or less sure?' },

  // Self-awareness — ages 8-10
  { id: 'sa-8-10-1', type: 'self-awareness', ageGroup: '8-10', prompt: 'What did you notice about yourself during this session?' },

  // Self-awareness — ages 11-13
  { id: 'sa-11-13-1', type: 'self-awareness', ageGroup: '11-13', prompt: 'How did your emotional state affect your thinking today?' },

  // Self-awareness — ages 14-17
  { id: 'sa-14-17-1', type: 'self-awareness', ageGroup: '14-17', prompt: 'What patterns do you notice in how you approach challenges? Is that serving you?' },

  // Celebration (identity-building) — all ages
  { id: 'cel-3-5-1', type: 'celebration', ageGroup: '3-5', prompt: 'You ARE a careful thinker!' },
  { id: 'cel-5-7-1', type: 'celebration', ageGroup: '5-7', prompt: 'You kept trying even when it was hard. That makes you a strong thinker!' },
  { id: 'cel-8-10-1', type: 'celebration', ageGroup: '8-10', prompt: 'You showed real persistence today. That\'s a sign of a growing mind.' },
  { id: 'cel-11-13-1', type: 'celebration', ageGroup: '11-13', prompt: 'Your willingness to think deeply is building real cognitive strength.' },
  { id: 'cel-14-17-1', type: 'celebration', ageGroup: '14-17', prompt: 'You engaged with complexity today. That\'s rare and valuable.' },

  // Transfer — ages 8+
  { id: 'tr-8-10-1', type: 'transfer', ageGroup: '8-10', prompt: 'Where else in your life could you use this kind of thinking?' },
  { id: 'tr-11-13-1', type: 'transfer', ageGroup: '11-13', prompt: 'How might this thinking skill help you at school or with friends?' },
  { id: 'tr-14-17-1', type: 'transfer', ageGroup: '14-17', prompt: 'How does this cognitive pattern connect to challenges outside this platform?' },
];

/**
 * Get a reflection prompt appropriate for the given type and age band.
 * Falls back to the nearest younger age band if no exact match.
 */
export function getReflectionPrompt(
  type: ReflectionPrompt['type'],
  ageGroup: AgeGroup,
): ReflectionPrompt | null {
  const AGE_PRIORITY: readonly AgeGroup[] = ['14-17', '11-13', '8-10', '5-7', '3-5'];
  const startIdx = AGE_PRIORITY.indexOf(ageGroup);

  // Try exact match first, then fall back to younger bands
  for (let i = startIdx; i < AGE_PRIORITY.length; i++) {
    const match = REFLECTION_PROMPT_BANK.find(
      (p) => p.type === type && p.ageGroup === AGE_PRIORITY[i],
    );
    if (match) return match;
  }

  return null;
}

// ─── REFLECTION OUTCOME SCORING ───────────────────────────────────────────────

/**
 * Score a reflection outcome for the parent dashboard.
 * Returns a qualitative assessment, not a numeric grade.
 */
export type ReflectionQuality = 'engaged' | 'brief' | 'skipped';

export function scoreReflectionOutcome(outcome: ReflectionOutcome): ReflectionQuality {
  if (outcome.skipped) return 'skipped';
  if (outcome.durationMs < 2000) return 'brief';
  return 'engaged';
}
