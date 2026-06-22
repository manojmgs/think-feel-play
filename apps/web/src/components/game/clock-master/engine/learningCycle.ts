import type {
  ErrorSubType,
  LearningCycleContext,
  LearningCycleEvent,
  LearningCyclePhase,
  SkillTag,
} from '../types/core';

/**
 * LEARNING CYCLE STATE MACHINE  (Phase 5 — PRD §Advanced)
 *
 * Full cycle per concept:
 *
 *   concept ──CONCEPT_SEEN──► evaluate
 *                                │
 *              EVALUATE_CORRECT (streak ≥ masteryStreak)
 *                                │──────────────────────► progress
 *              EVALUATE_INCORRECT
 *                                │──► reflect ──REFLECTION_COMPLETE──► reinforce
 *                                                         │
 *                                              REINFORCE_CORRECT × reinforceTarget
 *                                                         │────────────────────► progress
 *                                              REINFORCE_INCORRECT
 *                                                         │──► reflect (loop)
 *
 * Progress → PROGRESS_ACKNOWLEDGED → concept (next concept) OR end of level
 *
 * Design rules:
 * - mastery streak (3 consecutive correct) bypasses reinforce entirely
 * - After reflection, 2 reinforcement correct answers = progress
 * - Max 2 reinforce→reflect loops before guided solution + forced progress
 */

export const DEFAULT_MASTERY_STREAK = 3;
export const DEFAULT_REINFORCE_TARGET = 2;

export function createLearningCycleContext(
  conceptId: string,
  skillTag: SkillTag,
  options?: { reinforceTarget?: number; masteryStreak?: number },
): LearningCycleContext {
  return {
    phase: 'concept',
    conceptId,
    skillTag,
    reinforceCorrect: 0,
    reinforceTarget: options?.reinforceTarget ?? DEFAULT_REINFORCE_TARGET,
    conceptSeen: false,
    evaluateStreak: 0,
    masteryStreak: options?.masteryStreak ?? DEFAULT_MASTERY_STREAK,
  };
}

export interface LearningCycleTransition {
  context: LearningCycleContext;
  /** Side effect hints for the UI layer (never stored). */
  sideEffects: LearningCycleSideEffect[];
}

export type LearningCycleSideEffect =
  | { type: 'SHOW_CELEBRATION'; conceptId: string }
  | { type: 'SHOW_HINT'; errorSubType?: ErrorSubType }
  | { type: 'ADVANCE_LEVEL' }
  | { type: 'PLAY_SOUND'; sound: 'correct' | 'wrong' | 'mastery' | 'progress' };

export function reduceLearningCycle(
  ctx: LearningCycleContext,
  event: LearningCycleEvent,
): LearningCycleTransition {
  const effects: LearningCycleSideEffect[] = [];

  switch (ctx.phase) {
    // ── concept ────────────────────────────────────────────────────────────────
    case 'concept': {
      if (event.type === 'CONCEPT_SEEN') {
        return {
          context: { ...ctx, phase: 'evaluate', conceptSeen: true, evaluateStreak: 0 },
          sideEffects: [],
        };
      }
      break;
    }

    // ── evaluate ───────────────────────────────────────────────────────────────
    case 'evaluate': {
      if (event.type === 'EVALUATE_CORRECT') {
        const streak = ctx.evaluateStreak + 1;
        effects.push({ type: 'PLAY_SOUND', sound: 'correct' });

        if (streak >= ctx.masteryStreak) {
          // Mastery streak → skip reinforce, go straight to progress
          effects.push({ type: 'SHOW_CELEBRATION', conceptId: ctx.conceptId });
          effects.push({ type: 'PLAY_SOUND', sound: 'mastery' });
          return {
            context: { ...ctx, phase: 'progress', evaluateStreak: streak },
            sideEffects: effects,
          };
        }

        return {
          context: { ...ctx, evaluateStreak: streak },
          sideEffects: effects,
        };
      }

      if (event.type === 'EVALUATE_INCORRECT') {
        effects.push({ type: 'PLAY_SOUND', sound: 'wrong' });
        if (event.errorSubType) {
          effects.push({ type: 'SHOW_HINT', errorSubType: event.errorSubType });
        }
        return {
          context: { ...ctx, phase: 'reflect', evaluateStreak: 0 },
          sideEffects: effects,
        };
      }
      break;
    }

    // ── reflect ────────────────────────────────────────────────────────────────
    case 'reflect': {
      if (event.type === 'REFLECTION_COMPLETE') {
        return {
          context: { ...ctx, phase: 'reinforce', reinforceCorrect: 0 },
          sideEffects: [],
        };
      }
      break;
    }

    // ── reinforce ──────────────────────────────────────────────────────────────
    case 'reinforce': {
      if (event.type === 'REINFORCE_CORRECT') {
        const next = ctx.reinforceCorrect + 1;
        effects.push({ type: 'PLAY_SOUND', sound: 'correct' });

        if (next >= ctx.reinforceTarget) {
          effects.push({ type: 'SHOW_CELEBRATION', conceptId: ctx.conceptId });
          effects.push({ type: 'PLAY_SOUND', sound: 'progress' });
          return {
            context: { ...ctx, phase: 'progress', reinforceCorrect: next },
            sideEffects: effects,
          };
        }

        return {
          context: { ...ctx, reinforceCorrect: next },
          sideEffects: effects,
        };
      }

      if (event.type === 'REINFORCE_INCORRECT') {
        effects.push({ type: 'PLAY_SOUND', sound: 'wrong' });
        // Loop back to reflect for another targeted remediation round
        return {
          context: { ...ctx, phase: 'reflect', reinforceCorrect: 0 },
          sideEffects: effects,
        };
      }
      break;
    }

    // ── progress ───────────────────────────────────────────────────────────────
    case 'progress': {
      if (event.type === 'PROGRESS_ACKNOWLEDGED') {
        effects.push({ type: 'ADVANCE_LEVEL' });
        return {
          context: { ...ctx, phase: 'concept', evaluateStreak: 0, reinforceCorrect: 0 },
          sideEffects: effects,
        };
      }
      break;
    }
  }

  // RESET is universal
  if (event.type === 'RESET') {
    return {
      context: createLearningCycleContext(ctx.conceptId, ctx.skillTag, {
        reinforceTarget: ctx.reinforceTarget,
        masteryStreak: ctx.masteryStreak,
      }),
      sideEffects: [],
    };
  }

  return { context: ctx, sideEffects: [] };
}

/**
 * Returns a human-readable label for the current phase (EN/HI) used by the UI
 * to show progress breadcrumbs.
 */
export const PHASE_LABELS: Record<LearningCyclePhase, { en: string; hi: string }> = {
  concept:   { en: 'Discover',   hi: 'खोजो' },
  evaluate:  { en: 'Try It',     hi: 'कोशिश करो' },
  reflect:   { en: 'Think',      hi: 'सोचो' },
  reinforce: { en: 'Practice',   hi: 'अभ्यास' },
  progress:  { en: '⭐ Unlocked', hi: '⭐ अनलॉक' },
};

