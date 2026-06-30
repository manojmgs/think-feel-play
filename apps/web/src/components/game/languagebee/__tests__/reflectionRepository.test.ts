// @languagebee-mode
import { describe, it, expect, beforeEach } from 'vitest';
import {
  saveReflection,
  loadReflections,
  getReflectionCount,
  toMetadataOnlyReflectionResult,
  type ReflectionStoragePort,
} from '../domain/reflectionRepository';
import type { ReflectionResult } from '../engine/reflection';

function makeStorage(): ReflectionStoragePort {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => void map.set(k, v),
  };
}

function result(overrides: Partial<ReflectionResult> = {}): ReflectionResult {
  return {
    mode: 'strategy',
    ageBand: '8-10',
    responseId: 'remember',
    engaged: true,
    skipped: false,
    reflectionTimeMs: 1200,
    createdAtIso: '2026-06-01T10:00:00.000Z',
    ...overrides,
  };
}

const PROFILE = 'child-1';

describe('reflectionRepository', () => {
  let storage: ReflectionStoragePort;
  beforeEach(() => {
    storage = makeStorage();
  });

  it('returns an empty list for an unknown profile', () => {
    expect(loadReflections(storage, PROFILE)).toEqual([]);
  });

  it('appends reflections most-recent-last', () => {
    saveReflection(storage, PROFILE, result({ responseId: 'a' }));
    saveReflection(storage, PROFILE, result({ responseId: 'b' }));
    const all = loadReflections(storage, PROFILE);
    expect(all.map((r) => r.responseId)).toEqual(['a', 'b']);
  });

  it('isolates reflections per profile', () => {
    saveReflection(storage, PROFILE, result());
    expect(loadReflections(storage, 'other')).toEqual([]);
  });

  it('counts only engaged reflections', () => {
    saveReflection(storage, PROFILE, result({ engaged: true, skipped: false }));
    saveReflection(storage, PROFILE, result({ engaged: false, skipped: true }));
    expect(getReflectionCount(storage, PROFILE)).toBe(1);
  });

  it('counts engaged reflections at/after a since date', () => {
    saveReflection(storage, PROFILE, result({ createdAtIso: '2026-05-01T00:00:00.000Z' }));
    saveReflection(storage, PROFILE, result({ createdAtIso: '2026-06-15T00:00:00.000Z' }));
    expect(getReflectionCount(storage, PROFILE, '2026-06-01T00:00:00.000Z')).toBe(1);
  });

  it('tolerates corrupt stored JSON', () => {
    storage.setItem('languagebee_reflections_v1:child-1', '{not json');
    expect(loadReflections(storage, PROFILE)).toEqual([]);
  });
});

describe('reflectionRepository — free-text never reaches localStorage', () => {
  let storage: ReflectionStoragePort;
  beforeEach(() => {
    storage = makeStorage();
  });

  it('toMetadataOnlyReflectionResult strips responseText', () => {
    const safe = toMetadataOnlyReflectionResult(
      result({ mode: 'text', responseText: 'a private thought', engaged: true }),
    );
    expect('responseText' in safe).toBe(false);
    expect(safe.mode).toBe('text');
    expect(safe.engaged).toBe(true);
  });

  it('toMetadataOnlyReflectionResult is a no-op when there is no text', () => {
    const original = result({ responseId: 'reread' });
    expect(toMetadataOnlyReflectionResult(original)).toBe(original);
  });

  it('saveReflection persists metadata but never the free text', () => {
    saveReflection(storage, PROFILE, result({ mode: 'text', responseText: 'secret', engaged: true }));
    const stored = storage.getItem('languagebee_reflections_v1:child-1') ?? '';
    expect(stored).not.toContain('secret');
    expect(stored).not.toContain('responseText');
    const [persisted] = loadReflections(storage, PROFILE);
    expect(persisted.responseText).toBeUndefined();
    expect(persisted.engaged).toBe(true);
  });

  it('non-text reflections still persist their tap-option metadata', () => {
    saveReflection(storage, PROFILE, result({ mode: 'strategy', responseId: 'reread' }));
    const [persisted] = loadReflections(storage, PROFILE);
    expect(persisted.responseId).toBe('reread');
    expect(persisted.responseText).toBeUndefined();
  });
});
