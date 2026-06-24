// @languagebee-mode
/**
 * LanguageBee — Mistake Garden selection (Phase 3, pure).
 *
 * Decides what the child sees, never *whether they should* see busywork:
 *   - D-M5 / AC3.6 the garden appears only when ≥ 1 open plant exists.
 *   - Anti-flood: visible plants are capped by the working-memory band (§17), so
 *     a struggling child is never buried under a wall of corrections.
 *   - Order: most-failed first, then most overdue (oldest unrepaired) — tend the
 *     things that hurt most, first.
 *
 * Pure + total. Input is the open mistakes for one profile × language.
 */
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import type { MistakeEvent } from '../../types/mistakes';

/**
 * How many plants may show at once, by working-memory band (§17). Kept below the
 * on-screen choice caps — repair is a calm corner, not a checklist.
 */
export const GARDEN_PLANT_CAP_BY_BAND: Record<AgeBand, number> = {
  '3-5': 3,
  '5-7': 4,
  '8-10': 5,
  '11-13': 6,
  '14-17': 6,
};

export function gardenPlantCap(ageBand: AgeBand): number {
  return GARDEN_PLANT_CAP_BY_BAND[ageBand];
}

/** D-M5: the garden surfaces only when at least one plant still needs tending. */
export function isGardenVisible(openMistakes: readonly MistakeEvent[]): boolean {
  return openMistakes.some(e => !e.repaired);
}

/**
 * Most-failed first, then most overdue (oldest last-failed). Stable for ties.
 * Shared by the garden and the Revision Queue (DRY: one canonical "what hurts
 * most, first" order).
 */
export function byMistakePriority(a: MistakeEvent, b: MistakeEvent): number {
  if (b.failCount !== a.failCount) return b.failCount - a.failCount;
  return a.lastFailedAt.localeCompare(b.lastFailedAt);
}

/**
 * Select the plants to display: open only, prioritised, capped to the band's
 * working-memory limit (AC3.6).
 */
export function selectGardenPlants(
  openMistakes: readonly MistakeEvent[],
  ageBand: AgeBand,
): MistakeEvent[] {
  return openMistakes
    .filter(e => !e.repaired)
    .slice()
    .sort(byMistakePriority)
    .slice(0, gardenPlantCap(ageBand));
}
