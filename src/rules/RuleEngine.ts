import presetsJson from '../data/featureDomainWeights.json';

export type Domain = 'Cog' | 'EQ' | 'Beh';

export interface FeatureWeights { [domain: string]: number }
export interface Preset {
  profile: { [K in Domain]?: number };
  features: { [feature: string]: FeatureWeights };
}

export class RuleEngine {
  private presets: { [ageRange: string]: Preset };
  private selected?: { ageRange: string; preset: Preset; aggregates: Record<Domain, number> };

  // teacherOverrides[teacherId][ageRange] = Partial<Preset>
  private teacherOverrides: Record<string, Record<string, Partial<Preset>>> = {};
  private readonly storageKey = 'ruleEngine_teacher_overrides_v1';

  constructor(presetsFile: any) {
    this.presets = (presetsFile && presetsFile.ageGroups) || {};
    this.loadOverrides();
  }

  // -------------------- persistence for overrides --------------------
  private loadOverrides() {
    try {
      const raw = (typeof window !== 'undefined' && window.localStorage) ? window.localStorage.getItem(this.storageKey) : null;
      if (raw) this.teacherOverrides = JSON.parse(raw);
    } catch (e) {
      // ignore parse errors
      this.teacherOverrides = {};
    }
  }

  private saveOverrides() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(this.storageKey, JSON.stringify(this.teacherOverrides));
      }
    } catch (e) {
      // ignore quota errors
    }
  }

  // -------------------- preset access --------------------
  getAgeRanges(): string[] {
    return Object.keys(this.presets);
  }

  getPreset(ageRange: string): Preset | undefined {
    return this.presets[ageRange];
  }

  // Get the effective preset for a teacher (merges override on top of default)
  getPresetForTeacher(ageRange: string, teacherId?: string): Preset | undefined {
    const base = this.getPreset(ageRange);
    if (!base) return undefined;
    if (!teacherId) return base;
    const override = this.getTeacherOverride(teacherId, ageRange);
    if (!override) return base;
    // shallow merge: profile and features
    const merged: Preset = {
      profile: { ...(base.profile || {}), ...(override.profile || {}) } as Preset['profile'],
      features: { ...(base.features || {}) } as Preset['features']
    };
    // if override.features provided, merge each feature entry (replace or merge keys)
    if (override.features) {
      for (const [fname, fval] of Object.entries(override.features)) {
        const existing = merged.features[fname] || {};
        merged.features[fname] = { ...(existing as FeatureWeights), ...(fval as FeatureWeights) };
      }
    }
    return merged;
  }

  computeAggregates(ageRange: string): Record<Domain, number> | undefined {
    const preset = this.getPreset(ageRange);
    if (!preset) return undefined;
    const totals: Record<Domain, number> = { Cog: 0, EQ: 0, Beh: 0 };
    for (const feat of Object.values(preset.features)) {
      for (const d of Object.keys(totals) as Domain[]) {
        const v = (feat as any)[d];
        if (typeof v === 'number') totals[d] += v;
      }
    }
    return totals;
  }

  // teacher-aware compute
  computeAggregatesForTeacher(ageRange: string, teacherId?: string): Record<Domain, number> | undefined {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    if (!preset) return undefined;
    const totals: Record<Domain, number> = { Cog: 0, EQ: 0, Beh: 0 };
    for (const feat of Object.values(preset.features)) {
      for (const d of Object.keys(totals) as Domain[]) {
        const v = (feat as any)[d];
        if (typeof v === 'number') totals[d] += v;
      }
    }
    return totals;
  }

  verifyAgainstProfile(ageRange: string) {
    const preset = this.getPreset(ageRange);
    if (!preset) return undefined;
    const aggregates = this.computeAggregates(ageRange)!;
    const sum = (Object.values(aggregates) as number[]).reduce((a, b) => a + b, 0) || 1;
    const aggPct: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / sum) * 100),
      EQ: Math.round((aggregates.EQ / sum) * 100),
      Beh: Math.round((aggregates.Beh / sum) * 100)
    };
    const diffs: Record<Domain, number> = {
      Cog: (preset.profile.Cog || 0) - aggPct.Cog,
      EQ: (preset.profile.EQ || 0) - aggPct.EQ,
      Beh: (preset.profile.Beh || 0) - aggPct.Beh
    };
    return { profile: preset.profile, aggregates: aggPct, diffs };
  }

  // teacher-aware verify
  verifyAgainstProfileForTeacher(ageRange: string, teacherId?: string) {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    if (!preset) return undefined;
    const aggregates = this.computeAggregatesForTeacher(ageRange, teacherId)!;
    const sum = (Object.values(aggregates) as number[]).reduce((a, b) => a + b, 0) || 1;
    const aggPct: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / sum) * 100),
      EQ: Math.round((aggregates.EQ / sum) * 100),
      Beh: Math.round((aggregates.Beh / sum) * 100)
    };
    const diffs: Record<Domain, number> = {
      Cog: (preset.profile.Cog || 0) - aggPct.Cog,
      EQ: (preset.profile.EQ || 0) - aggPct.EQ,
      Beh: (preset.profile.Beh || 0) - aggPct.Beh
    };
    return { profile: preset.profile, aggregates: aggPct, diffs };
  }

  selectPreset(ageRange: string) {
    const preset = this.getPreset(ageRange);
    if (!preset) return undefined;
    const aggregates = this.computeAggregates(ageRange)!;
    const total = aggregates.Cog + aggregates.EQ + aggregates.Beh || 1;
    const normalized: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / total) * 100),
      EQ: Math.round((aggregates.EQ / total) * 100),
      Beh: Math.round((aggregates.Beh / total) * 100)
    };
    this.selected = { ageRange, preset, aggregates: normalized };
    return this.selected;
  }

  // teacher-aware selection (respects override)
  selectPresetForTeacher(ageRange: string, teacherId?: string) {
    const preset = this.getPresetForTeacher(ageRange, teacherId);
    if (!preset) return undefined;
    const aggregates = this.computeAggregatesForTeacher(ageRange, teacherId)!;
    const total = aggregates.Cog + aggregates.EQ + aggregates.Beh || 1;
    const normalized: Record<Domain, number> = {
      Cog: Math.round((aggregates.Cog / total) * 100),
      EQ: Math.round((aggregates.EQ / total) * 100),
      Beh: Math.round((aggregates.Beh / total) * 100)
    };
    this.selected = { ageRange, preset, aggregates: normalized };
    return this.selected;
  }

  getSelected() {
    return this.selected;
  }

  // -------------------- teacher override API --------------------
  getTeacherOverride(teacherId: string, ageRange: string): Partial<Preset> | undefined {
    return (this.teacherOverrides[teacherId] && this.teacherOverrides[teacherId][ageRange]) || undefined;
  }

  getAllOverridesForTeacher(teacherId: string): Record<string, Partial<Preset>> {
    return this.teacherOverrides[teacherId] || {};
  }

  saveTeacherOverride(teacherId: string, ageRange: string, override: Partial<Preset>) {
    if (!this.teacherOverrides[teacherId]) this.teacherOverrides[teacherId] = {};
    // shallow assign
    this.teacherOverrides[teacherId][ageRange] = override;
    this.saveOverrides();
  }

  clearTeacherOverride(teacherId: string, ageRange: string) {
    if (this.teacherOverrides[teacherId]) {
      delete this.teacherOverrides[teacherId][ageRange];
      if (Object.keys(this.teacherOverrides[teacherId]).length === 0) delete this.teacherOverrides[teacherId];
      this.saveOverrides();
    }
  }
}

export const engine = new RuleEngine(presetsJson);
