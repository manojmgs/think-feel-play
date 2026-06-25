/**
 * Think-Feel — Question Set Priority & Override Engine
 *
 * Resolves which question set to serve based on:
 *   Priority order: Teacher-created (1) > Parent-created (2) > System (0)
 *
 * When a teacher or parent uploads a set for a specific sub-skill + ageBand + setIndex,
 * it OVERRIDES the system set. System still auto-generates missing sets.
 *
 * Pure functions — no I/O, no React, no side effects.
 *
 * @see doc/modules/THINK_FEEL_OVERRIDE_SYSTEM.md
 * @module think-feel/engine
 */
import type { QuestionSetDefinition } from '@pequemente/pedagogy/question-set/types';

// ── Source Priorities ────────────────────────────────────────────────────────

/** Priority map: higher number = picked first */
const SOURCE_PRIORITY: Record<string, number> = {
  teacher: 3,
  parent: 2,
  system: 1,
} as const;

/**
 * Get the effective priority of a question set.
 * Teacher > Parent > System.
 * If set has an explicit priority, use it; otherwise derive from source.
 */
export function getEffectivePriority(set: QuestionSetDefinition): number {
  if (set.priority !== undefined && set.priority !== null) {
    return set.priority;
  }
  const source = set.source ?? 'system';
  return SOURCE_PRIORITY[source] ?? 1;
}

// ── Override Resolution ──────────────────────────────────────────────────────

/**
 * Given a list of all available sets (system + custom), resolve which sets
 * should actually be served. Custom sets override system sets when they
 * target the same (subSkillId, ageBand, setIndex).
 *
 * Rules:
 * 1. If a custom set has `overridesSetId`, the referenced system set is excluded.
 * 2. If multiple custom sets target the same slot, pick highest priority.
 * 3. Remaining system sets (not overridden) stay in the pool.
 *
 * @returns The resolved set list — no duplicates per slot.
 */
export function resolveSetPriority(
  allSets: readonly QuestionSetDefinition[],
): QuestionSetDefinition[] {
  // Group by slot key: subSkillId:ageBand:setIndex
  const slots = new Map<string, QuestionSetDefinition[]>();

  for (const set of allSets) {
    const key = `${set.subSkillId}:${set.ageBand}:${set.setIndex}`;
    const existing = slots.get(key) ?? [];
    existing.push(set);
    slots.set(key, existing);
  }

  const resolved: QuestionSetDefinition[] = [];

  for (const [, candidates] of slots) {
    if (candidates.length === 1) {
      resolved.push(candidates[0]);
      continue;
    }

    // Sort by effective priority (descending — highest wins)
    const sorted = [...candidates].sort(
      (a, b) => getEffectivePriority(b) - getEffectivePriority(a),
    );

    resolved.push(sorted[0]);
  }

  // Also check overridesSetId: remove any set whose ID is overridden
  const overriddenIds = new Set<string>();
  for (const set of resolved) {
    if (set.overridesSetId) {
      overriddenIds.add(set.overridesSetId);
    }
  }

  return resolved.filter(s => !overriddenIds.has(s.id));
}

// ── Set Selection (Breadth-First) ────────────────────────────────────────────

/**
 * Select the next set for a child, using breadth-first across sub-skills.
 * Skips completed sets. Prefers sets from the earliest uncompleted setIndex.
 *
 * @param resolvedSets - Priority-resolved set pool
 * @param completedSetIds - Sets the child has already mastered
 * @param ageBand - Child's current age band
 * @returns The next set to serve, or null if all complete
 */
export function selectNextSet(
  resolvedSets: readonly QuestionSetDefinition[],
  completedSetIds: readonly string[],
  ageBand: string,
): QuestionSetDefinition | null {
  const completedSet = new Set(completedSetIds);

  // Filter to child's band and not yet completed
  const available = resolvedSets.filter(
    s => s.ageBand === ageBand && !completedSet.has(s.id),
  );

  if (available.length === 0) return null;

  // Breadth-first: pick the set with the lowest setIndex first
  // Among same setIndex, cycle sub-skills (alphabetical for determinism)
  const sorted = [...available].sort((a, b) => {
    if (a.setIndex !== b.setIndex) return a.setIndex - b.setIndex;
    return a.subSkillId.localeCompare(b.subSkillId);
  });

  return sorted[0];
}

// ── Merging System + Custom Sets ─────────────────────────────────────────────

/**
 * Merge system-generated sets with custom (teacher/parent) sets.
 * System sets come from the static QUESTION_SET_DEFINITIONS.
 * Custom sets come from the API (persisted in DB).
 *
 * @returns Combined set list, ready for resolveSetPriority().
 */
export function mergeSystemAndCustomSets(
  systemSets: readonly QuestionSetDefinition[],
  customSets: readonly QuestionSetDefinition[],
): QuestionSetDefinition[] {
  return [...systemSets, ...customSets];
}

// ── Validation ───────────────────────────────────────────────────────────────

/** Minimum questions per set */
const MIN_QUESTIONS_PER_SET = 5;
/** Maximum choices per question for 3-5 age band */
const MAX_CHOICES_3_5 = 3;
/** Maximum choices for other bands */
const MAX_CHOICES_DEFAULT = 4;

/** Result of validating a custom question set */
export interface SetValidationResult {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

/**
 * Validate a custom question set before saving.
 * Checks structure, content rules, and age-band constraints.
 */
export function validateCustomSet(
  set: QuestionSetDefinition,
  questionCount: number,
): SetValidationResult {
  const errors: string[] = [];

  validateQuestionCount(questionCount, errors);
  validateSetMetadata(set, errors);
  validateSetIndices(set, errors);

  return {
    valid: errors.length === 0,
    errors,
  };
}

/** Validate question count. */
function validateQuestionCount(count: number, errors: string[]): void {
  if (count < MIN_QUESTIONS_PER_SET) {
    errors.push(`Set must have exactly ${MIN_QUESTIONS_PER_SET} questions, got ${count}`);
  }
}

/** Validate set metadata fields. */
function validateSetMetadata(set: QuestionSetDefinition, errors: string[]): void {
  const themeText = typeof set.theme === 'string' ? set.theme : (set.theme?.en ?? '');
  if (!themeText || themeText.trim().length === 0) {
    errors.push('Set must have a theme');
  }
  if (!set.subSkillId || !set.subSkillId.startsWith('EQ_')) {
    errors.push('subSkillId must be a valid EQ_* identifier');
  }
  const validBands = ['3-5', '6-7', '8-10', '11-13', '14-18'];
  if (!validBands.includes(set.ageBand)) {
    errors.push(`ageBand must be one of: ${validBands.join(', ')}`);
  }
  if (set.source && !['system', 'teacher', 'parent'].includes(set.source)) {
    errors.push('source must be system, teacher, or parent');
  }
  // cognitiveObjective can be LocalizedString or string
  const cogText = typeof (set as any).cognitiveObjective === 'string'
    ? (set as any).cognitiveObjective
    : ((set as any).cognitiveObjective?.en ?? '');
  if (!cogText || cogText.trim().length === 0) {
    errors.push('Set must have a cognitiveObjective');
  }
}

/** Validate set index range. */
function validateSetIndices(set: QuestionSetDefinition, errors: string[]): void {
  if (set.setIndex < 0 || set.setIndex > 5) {
    errors.push('setIndex must be between 0 and 5');
  }
}

/**
 * Validate question choice count per age band.
 * 3-5: max 3 choices. Others: max 4. Never > 6.
 */
export function validateChoiceCount(
  ageBand: string,
  choiceCount: number,
): string | null {
  const max = ageBand === '3-5' ? MAX_CHOICES_3_5 : MAX_CHOICES_DEFAULT;
  if (choiceCount > max) {
    return `Age band ${ageBand} allows max ${max} choices, got ${choiceCount}`;
  }
  if (choiceCount > 6) {
    return `Never more than 6 choices, got ${choiceCount}`;
  }
  return null;
}

