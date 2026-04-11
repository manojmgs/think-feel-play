/**
 * Strategy: Preset Manager
 *
 * SRP — manages age-range presets and teacher overrides.
 * Extracted from RuleEngine God Class (Phase 2, Step 2.1).
 *
 * SOLID-D: Depends on IStoragePort (injected), not on window.localStorage.
 * This makes it testable with InMemoryStorageAdapter.
 */

import type { Domain, Preset, FeatureWeights } from '../types/ruleEngine';

/**
 * Minimal storage port — matches @pequemente/shared/ports/IStoragePort.
 * Defined locally to avoid cross-package path resolution issues.
 * Any implementation of IStoragePort from the shared package satisfies this.
 */
export interface StoragePort {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const STORAGE_KEY = 'ruleEngine_teacher_overrides_v1';

export class PresetManager {
  private readonly presets: Record<string, Preset>;
  private teacherOverrides: Record<string, Record<string, Partial<Preset>>> = {};
  private selected?: { ageRange: string; preset: Preset; aggregates: Record<Domain, number> };

  constructor(
    presetsFile: unknown,
    private readonly storage: StoragePort,
  ) {
    const file = presetsFile as { ageGroups?: Record<string, Preset> } | null;
    this.presets = file?.ageGroups ?? {};
    this.loadOverrides();
  }

  // ── Preset access ──

  getAgeRanges(): string[] {
    return Object.keys(this.presets);
  }

  getPreset(ageRange: string): Preset | undefined {
    return this.presets[ageRange];
  }

  getPresetForTeacher(ageRange: string, teacherId?: string): Preset | undefined {
    const base = this.getPreset(ageRange);
    if (!base || !teacherId) return base;

    const override = this.getTeacherOverride(teacherId, ageRange);
    if (!override) return base;

    return this.mergePreset(base, override);
  }

  computeAggregates(ageRange: string): Record<Domain, number> | undefined {
    const preset = this.getPreset(ageRange);
    return preset ? this.sumDomains(preset) : undefined;
  }

  computeAggregatesForTeacher(ageRange: string, teacherId?: string): Record<Domain, number> | undefined {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    return preset ? this.sumDomains(preset) : undefined;
  }

  verifyAgainstProfile(ageRange: string, teacherId?: string): { profile: Preset['profile']; aggregates: Record<Domain, number>; diffs: Record<Domain, number> } | undefined {
    const preset = teacherId ? this.getPresetForTeacher(ageRange, teacherId) : this.getPreset(ageRange);
    if (!preset) return undefined;

    const aggregates = this.sumDomains(preset);
    const sum = (aggregates.Cog + aggregates.EQ + aggregates.Beh) || 1;

    const aggPct: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / sum) * 100),
      EQ: Math.round((aggregates.EQ / sum) * 100),
      Beh: Math.round((aggregates.Beh / sum) * 100),
    };

    const diffs: Record<Domain, number> = {
      Cog: (preset.profile.Cog ?? 0) - aggPct.Cog,
      EQ: (preset.profile.EQ ?? 0) - aggPct.EQ,
      Beh: (preset.profile.Beh ?? 0) - aggPct.Beh,
    };

    return { profile: preset.profile, aggregates: aggPct, diffs };
  }

  selectPreset(ageRange: string, teacherId?: string): typeof this.selected {
    const preset = teacherId ? this.getPresetForTeacher(ageRange, teacherId) : this.getPreset(ageRange);
    if (!preset) return undefined;

    const aggregates = this.sumDomains(preset);
    const total = (aggregates.Cog + aggregates.EQ + aggregates.Beh) || 1;

    const normalized: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / total) * 100),
      EQ: Math.round((aggregates.EQ / total) * 100),
      Beh: Math.round((aggregates.Beh / total) * 100),
    };

    this.selected = { ageRange, preset, aggregates: normalized };
    return this.selected;
  }

  getSelected() {
    return this.selected;
  }

  // ── Teacher override CRUD ──

  getTeacherOverride(teacherId: string, ageRange: string): Partial<Preset> | undefined {
    return this.teacherOverrides[teacherId]?.[ageRange];
  }

  getAllOverridesForTeacher(teacherId: string): Record<string, Partial<Preset>> {
    return this.teacherOverrides[teacherId] ?? {};
  }

  saveTeacherOverride(teacherId: string, ageRange: string, override: Partial<Preset>): void {
    if (!this.teacherOverrides[teacherId]) this.teacherOverrides[teacherId] = {};
    this.teacherOverrides[teacherId][ageRange] = override;
    this.persistOverrides();
  }

  clearTeacherOverride(teacherId: string, ageRange: string): void {
    if (!this.teacherOverrides[teacherId]) return;
    delete this.teacherOverrides[teacherId][ageRange];
    if (Object.keys(this.teacherOverrides[teacherId]).length === 0) {
      delete this.teacherOverrides[teacherId];
    }
    this.persistOverrides();
  }

  // ── Private helpers ──

  private loadOverrides(): void {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (raw) this.teacherOverrides = JSON.parse(raw);
    } catch {
      this.teacherOverrides = {};
    }
  }

  private persistOverrides(): void {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(this.teacherOverrides));
    } catch {
      // Ignore quota errors
    }
  }

  private mergePreset(base: Preset, override: Partial<Preset>): Preset {
    const merged: Preset = {
      profile: { ...base.profile, ...(override.profile ?? {}) } as Preset['profile'],
      features: { ...base.features },
    };

    if (override.features) {
      for (const [fname, fval] of Object.entries(override.features)) {
        merged.features[fname] = { ...(merged.features[fname] ?? {}), ...(fval as FeatureWeights) };
      }
    }

    return merged;
  }

  private sumDomains(preset: Preset): Record<Domain, number> {
    const totals: Record<Domain, number> = { Cog: 0, EQ: 0, Beh: 0 };
    for (const feat of Object.values(preset.features)) {
      for (const d of ['Cog', 'EQ', 'Beh'] as Domain[]) {
        const v = (feat as Record<string, number>)[d];
        if (typeof v === 'number') totals[d] += v;
      }
    }
    return totals;
  }
}

