/**
 * Adapter: IMasteryStore — Persists mastery state via IStoragePort
 *
 * Implements the IMasteryStore port from @pequemente/pedagogy.
 * Uses IStoragePort (DI-resolved) for persistence — no direct localStorage.
 *
 * Storage layout:
 *   Key: "mastery:{profileId}"
 *   Value: JSON map of subSkillId → SkillMastery
 */

import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';
import type { SkillMastery } from '@pequemente/pedagogy';
import type { IMasteryStore } from '@pequemente/pedagogy';

const MASTERY_KEY_PREFIX = 'pq_mastery:';

function storageKey(profileId: string): string {
  return `${MASTERY_KEY_PREFIX}${profileId}`;
}

/** Merge partial update into existing mastery, applying defaults for missing fields. */
function mergeMastery(
  subSkillId: string,
  existing: SkillMastery | null,
  update: Partial<SkillMastery>,
): SkillMastery {
  const defaultSkillId = subSkillId.split('.')[0] || subSkillId;
  return {
    skillId: update.skillId ?? existing?.skillId ?? defaultSkillId,
    subSkillId,
    mastery: update.mastery ?? existing?.mastery ?? 'novice',
    accuracy: update.accuracy ?? existing?.accuracy ?? 0,
    totalAttempts: update.totalAttempts ?? existing?.totalAttempts ?? 0,
    consecutiveCorrect: update.consecutiveCorrect ?? existing?.consecutiveCorrect ?? 0,
    lastPracticedAt: update.lastPracticedAt ?? existing?.lastPracticedAt ?? Date.now(),
    lastDifficulty: update.lastDifficulty ?? existing?.lastDifficulty ?? 'easy',
  };
}

export class MasteryStoreAdapter implements IMasteryStore {
  constructor(private readonly storage: IStoragePort) {}

  // ── Read ──

  async getSkillMastery(profileId: string, subSkillId: string): Promise<SkillMastery | null> {
    const map = this.loadMap(profileId);
    return map.get(subSkillId) ?? null;
  }

  async getAllMastery(profileId: string): Promise<Map<string, SkillMastery>> {
    return this.loadMap(profileId);
  }

  async getWeakSkills(profileId: string, threshold: number): Promise<string[]> {
    const map = this.loadMap(profileId);
    const weak: string[] = [];
    for (const [id, mastery] of map) {
      if (mastery.accuracy < threshold) {
        weak.push(id);
      }
    }
    return weak;
  }

  // ── Write ──

  async updateSkillMastery(
    profileId: string,
    subSkillId: string,
    update: Partial<SkillMastery>,
  ): Promise<void> {
    const map = this.loadMap(profileId);
    const existing = map.get(subSkillId) ?? null;
    map.set(subSkillId, mergeMastery(subSkillId, existing, update));
    this.saveMap(profileId, map);
  }

  // ── Internal ──

  private loadMap(profileId: string): Map<string, SkillMastery> {
    const raw = this.storage.getItem(storageKey(profileId));
    if (!raw) return new Map();

    try {
      const parsed = JSON.parse(raw) as Record<string, SkillMastery>;
      return new Map(Object.entries(parsed));
    } catch {
      return new Map();
    }
  }

  private saveMap(profileId: string, map: Map<string, SkillMastery>): void {
    const obj: Record<string, SkillMastery> = {};
    for (const [k, v] of map) {
      obj[k] = v;
    }
    this.storage.setItem(storageKey(profileId), JSON.stringify(obj));
  }
}

