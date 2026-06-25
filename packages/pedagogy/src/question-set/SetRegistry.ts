/**
 * SetRegistry — In-Memory Question Set Registry
 *
 * Central registry for all question set definitions across modules.
 * Merges system sets with custom (teacher/parent) sets and provides
 * query methods for the QuestionSetSelector.
 *
 * Pure logic — no I/O, no storage, no side effects beyond internal state.
 * Instantiated per-session; custom sets loaded from ICustomSetStore at boot.
 *
 * Design principles:
 * - OCP: open for extension (registerCustomSets), closed for algorithm change
 * - SRP: only manages set registration and lookup
 * - DIP: depends on QuestionSetDefinition interface, not concrete modules
 *
 * @module @pequemente/pedagogy/question-set
 */

import type { QuestionSetDefinition } from './types';
import { QUESTIONS_PER_SET, parseSetId } from './types';

/** Default priority values by source */
const SOURCE_PRIORITY: Record<string, number> = {
  system: 0,
  teacher: 1,
  parent: 2,
};

/**
 * Resolve the effective priority of a set definition.
 * Explicit priority takes precedence; otherwise derived from source.
 */
function resolvePriority(set: QuestionSetDefinition): number {
  if (set.priority !== undefined) return set.priority;
  return SOURCE_PRIORITY[set.source ?? 'system'] ?? 0;
}

/**
 * In-memory registry of question set definitions.
 *
 * Usage:
 * ```typescript
 * const registry = new SetRegistry();
 * registry.registerModuleSets('logic-detectives', LOGIC_SETS);
 * registry.registerModuleSets('think-feel', EQ_SETS);
 * registry.registerCustomSets(teacherSets); // from ICustomSetStore
 *
 * const eligible = registry.getEligibleSets('logic-detectives', '6-7', completedIds);
 * ```
 */
export class SetRegistry {
  /** Module → set definitions (system sets) */
  private readonly systemSets = new Map<string, QuestionSetDefinition[]>();

  /** Custom sets (teacher + parent), keyed by moduleId */
  private readonly customSets = new Map<string, QuestionSetDefinition[]>();

  // ── Registration ──────────────────────────────────────────────────────────

  /**
   * Register system-authored sets for a module.
   * Called once per module at app bootstrap.
   *
   * @param moduleId - Module identifier (e.g., 'logic-detectives')
   * @param sets - System set definitions from module's data/sets/index.ts
   */
  registerModuleSets(moduleId: string, sets: readonly QuestionSetDefinition[]): void {
    const tagged = sets.map(s => ({ ...s, source: s.source ?? 'system' as const }));
    this.systemSets.set(moduleId, tagged);
  }

  /**
   * Register custom sets (teacher/parent-authored).
   * Merges with existing custom sets. Can be called multiple times.
   *
   * @param sets - Custom set definitions loaded from ICustomSetStore
   */
  registerCustomSets(sets: readonly QuestionSetDefinition[]): void {
    for (const set of sets) {
      const moduleId = set.moduleId;
      const existing = this.customSets.get(moduleId) ?? [];
      // Replace if same ID exists; append otherwise
      const filtered = existing.filter(s => s.id !== set.id);
      filtered.push({ ...set });
      this.customSets.set(moduleId, filtered);
    }
  }

  // ── Queries ───────────────────────────────────────────────────────────────

  /**
   * Get ALL sets for a module (system + custom), with overrides applied.
   * Custom sets that specify `overridesSetId` will replace that system set.
   */
  getSetsForModule(moduleId: string): QuestionSetDefinition[] {
    const system = this.systemSets.get(moduleId) ?? [];
    const custom = this.customSets.get(moduleId) ?? [];

    // Collect IDs that custom sets override
    const overriddenIds = new Set(
      custom.map(s => s.overridesSetId).filter(Boolean) as string[],
    );

    // Filter out overridden system sets, then merge
    const filtered = system.filter(s => !overriddenIds.has(s.id));
    const combined = [...filtered, ...custom];

    // Sort: priority (asc) → setIndex (asc)
    return combined.sort((a, b) => {
      const pA = resolvePriority(a);
      const pB = resolvePriority(b);
      if (pA !== pB) return pA - pB;
      return a.setIndex - b.setIndex;
    });
  }

  /**
   * Get eligible sets for a child's age band, excluding already-completed sets.
   * Only returns sets with the required number of questions (complete sets).
   *
   * @param moduleId - Module to query
   * @param ageBand - Child's resolved age band
   * @param completedSetIds - Set IDs already completed by this child
   * @returns Eligible, complete, uncompleted sets sorted by priority
   */
  getEligibleSets(
    moduleId: string,
    ageBand: string,
    completedSetIds: readonly string[],
  ): QuestionSetDefinition[] {
    const completedSet = new Set(completedSetIds);
    return this.getSetsForModule(moduleId).filter(s =>
      s.ageBand === ageBand &&
      s.questionIds.length >= QUESTIONS_PER_SET &&
      !completedSet.has(s.id),
    );
  }

  /**
   * Select next set using "least-practiced breadth-first" strategy.
   *
   * Algorithm:
   * 1. Get all eligible sets (correct ageBand, complete, not yet done)
   * 2. Group by subSkillId
   * 3. Pick the subSkill with fewest completed sets (breadth-first)
   * 4. Within that subSkill, pick lowest setIndex
   * 5. Tie-break: prefer teacher > parent > system
   *
   * @returns The next set to assign, or null if all sets exhausted
   */
  selectNextSetBreadthFirst(
    moduleId: string,
    ageBand: string,
    completedSetIds: readonly string[],
  ): QuestionSetDefinition | null {
    const eligible = this.getEligibleSets(moduleId, ageBand, completedSetIds);
    if (eligible.length === 0) return null;

    // Count completed sets per subSkill
    const completedCountBySubSkill = new Map<string, number>();
    for (const setId of completedSetIds) {
      const parsed = parseSetId(setId);
      if (parsed && parsed.moduleId === moduleId) {
        const count = completedCountBySubSkill.get(parsed.subSkillId) ?? 0;
        completedCountBySubSkill.set(parsed.subSkillId, count + 1);
      }
    }

    // Group eligible by subSkill
    const bySubSkill = new Map<string, QuestionSetDefinition[]>();
    for (const set of eligible) {
      const group = bySubSkill.get(set.subSkillId) ?? [];
      group.push(set);
      bySubSkill.set(set.subSkillId, group);
    }

    // Pick subSkill with fewest completed (breadth-first rotation)
    let bestSubSkill: string | null = null;
    let bestCount = Infinity;
    for (const [subSkill] of bySubSkill) {
      const count = completedCountBySubSkill.get(subSkill) ?? 0;
      if (count < bestCount) {
        bestCount = count;
        bestSubSkill = subSkill;
      }
    }

    if (!bestSubSkill) return null;

    const candidates = bySubSkill.get(bestSubSkill)!;
    // Already sorted by priority then setIndex from getSetsForModule
    return candidates[0];
  }

  // ── Audit ─────────────────────────────────────────────────────────────────

  /**
   * Coverage audit: count sets per sub-skill per age-band for a module.
   * Useful for compliance checks and content gap detection.
   */
  getCoverageAudit(moduleId: string): Record<string, Record<string, { total: number; complete: number }>> {
    const sets = this.getSetsForModule(moduleId);
    const audit: Record<string, Record<string, { total: number; complete: number }>> = {};

    for (const set of sets) {
      if (!audit[set.subSkillId]) audit[set.subSkillId] = {};
      if (!audit[set.subSkillId][set.ageBand]) {
        audit[set.subSkillId][set.ageBand] = { total: 0, complete: 0 };
      }
      audit[set.subSkillId][set.ageBand].total += 1;
      if (set.questionIds.length >= QUESTIONS_PER_SET) {
        audit[set.subSkillId][set.ageBand].complete += 1;
      }
    }

    return audit;
  }

  /**
   * Get all registered module IDs.
   */
  getRegisteredModules(): string[] {
    const modules = new Set([
      ...this.systemSets.keys(),
      ...this.customSets.keys(),
    ]);
    return [...modules];
  }

  /**
   * Clear all registrations. Useful for testing.
   */
  clear(): void {
    this.systemSets.clear();
    this.customSets.clear();
  }
}

