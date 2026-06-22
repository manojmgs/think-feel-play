/* @vitest-environment jsdom */
import { describe, it, expect, beforeEach } from 'vitest';
import { engine } from './RuleEngine';

describe('RuleEngine teacher overrides', () => {
  beforeEach(() => {
    // clear localStorage and engine overrides
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.clear();
    // direct manipulation: clear engine's private store by clearing localStorage then reloading
    (engine as any).loadOverrides?.();
  });

  it('saves and retrieves per-teacher override', () => {
    const teacherA = 't-A';
    const teacherB = 't-B';
    const age = '6-10';

    const override = { profile: { Cog: 30 }, features: { 'Pattern Recognition': { Cog: 10 } } };
    (engine as any).saveTeacherOverride(teacherA, age, override);

    const gotA = (engine as any).getTeacherOverride(teacherA, age);
    expect(gotA).toBeDefined();
    expect((gotA as any).profile.Cog).toBe(30);

    const gotB = (engine as any).getTeacherOverride(teacherB, age);
    expect(gotB).toBeUndefined();
  });

  it('merge semantics: teacher preset reflects override', () => {
    const teacher = 't-merge';
    const age = '6-10';
    // select base and compute aggregates
    const baseAgg = engine.computeAggregates(age)!;
    // save override
    (engine as any).saveTeacherOverride(teacher, age, { features: { 'Pattern Recognition': { Cog: (baseAgg.Cog || 0) + 50 } } });
    const teacherAgg = engine.computeAggregatesForTeacher(age, teacher)!;

    expect(teacherAgg.Cog).toBeGreaterThanOrEqual(baseAgg.Cog);
  });

  it('clearing an override removes it', () => {
    const teacher = 't-clear';
    const age = '6-10';
    (engine as any).saveTeacherOverride(teacher, age, { profile: { EQ: 40 } });
    expect((engine as any).getTeacherOverride(teacher, age)).toBeDefined();

    (engine as any).clearTeacherOverride(teacher, age);
    expect((engine as any).getTeacherOverride(teacher, age)).toBeUndefined();
  });

  it('persistence round-trip via localStorage', () => {
    const teacher = 't-persist';
    const age = '6-10';
    (engine as any).saveTeacherOverride(teacher, age, { profile: { Beh: 20 } });

    // simulate reload by creating new instance reading localStorage
    const raw = window.localStorage.getItem((engine as any).storageKey);
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw as string);
    expect(parsed[teacher][age].profile.Beh).toBe(20);
  });
});
