import { describe, it, expect, beforeEach } from 'vitest';
import presetsJson from '../data/featureDomainWeights.json';
import { RuleEngine } from './RuleEngine';

describe('RuleEngine teacher override behavior', () => {
  let engine: RuleEngine;

  beforeEach(() => {
    // clear localStorage to ensure clean state
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.clear();
    engine = new RuleEngine(presetsJson as any);
  });

  it('applies teacher override for profile and feature weights', () => {
    const age = '6-10';
    const baseAgg = engine.computeAggregates(age);
    expect(baseAgg).toBeDefined();
    const baseSum = baseAgg!.Cog + baseAgg!.EQ + baseAgg!.Beh;
    expect(baseSum).toBeGreaterThan(0);

    const teacherId = 'teacher-xyz';
    // override profile and a single feature
    const override = {
      profile: { Cog: 10, EQ: 80, Beh: 10 },
      features: {
        'Life Stories': { Cog: 100 }
      }
    } as any;

    engine.saveTeacherOverride(teacherId, age, override);

    const fetched = engine.getTeacherOverride(teacherId, age);
    expect(fetched).toBeDefined();
    expect((fetched as any).profile.Cog).toBe(10);

    const mergedPreset = engine.getPresetForTeacher(age, teacherId)!;
    expect(mergedPreset.profile.Cog).toBe(10);

    const aggForTeacher = engine.computeAggregatesForTeacher(age, teacherId);
    expect(aggForTeacher).toBeDefined();
    // Since we boosted 'Life Stories' Cog to 100, Cog aggregate should increase vs base
    expect(aggForTeacher!.Cog).toBeGreaterThanOrEqual(baseAgg!.Cog);

    // clear override
    engine.clearTeacherOverride(teacherId, age);
    const cleared = engine.getTeacherOverride(teacherId, age);
    expect(cleared).toBeUndefined();
  });

  it('selectPresetForTeacher uses merged preset and sets selected', () => {
    const age = '11-14';
    const teacherId = 't2';
    const override = { profile: { Cog: 30, EQ: 50, Beh: 20 } } as any;
    engine.saveTeacherOverride(teacherId, age, override);

    const sel = engine.selectPresetForTeacher(age, teacherId);
    expect(sel).toBeDefined();
    expect(sel!.ageRange).toBe(age);
    expect(sel!.preset.profile.Cog).toBe(30);
    // engine.getSelected should now reflect this
    const got = engine.getSelected();
    expect(got).toBeDefined();
    expect(got!.ageRange).toBe(age);
  });
});
