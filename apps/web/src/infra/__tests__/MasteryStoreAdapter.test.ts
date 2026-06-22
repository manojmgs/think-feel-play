/**
 * MasteryStoreAdapter — Unit Test
 *
 * Verifies the adapter correctly reads/writes mastery state via IStoragePort.
 * Uses an in-memory storage double.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { MasteryStoreAdapter } from '../MasteryStoreAdapter';
import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';

class InMemoryStorage implements IStoragePort {
  private data = new Map<string, string>();
  getItem(key: string): string | null { return this.data.get(key) ?? null; }
  setItem(key: string, value: string): void { this.data.set(key, value); }
  removeItem(key: string): void { this.data.delete(key); }
}

describe('MasteryStoreAdapter', () => {
  let storage: InMemoryStorage;
  let store: MasteryStoreAdapter;

  beforeEach(() => {
    storage = new InMemoryStorage();
    store = new MasteryStoreAdapter(storage);
  });

  it('returns null for unknown skill', async () => {
    const result = await store.getSkillMastery('kid-1', 'unknown-skill');
    expect(result).toBeNull();
  });

  it('writes and reads skill mastery', async () => {
    await store.updateSkillMastery('kid-1', 'eq.empathy.perspective-taking', {
      mastery: 'learning',
      accuracy: 0.65,
      totalAttempts: 5,
      consecutiveCorrect: 2,
    });

    const result = await store.getSkillMastery('kid-1', 'eq.empathy.perspective-taking');
    expect(result).not.toBeNull();
    expect(result!.mastery).toBe('learning');
    expect(result!.accuracy).toBe(0.65);
    expect(result!.totalAttempts).toBe(5);
    expect(result!.consecutiveCorrect).toBe(2);
    expect(result!.subSkillId).toBe('eq.empathy.perspective-taking');
  });

  it('merges partial updates', async () => {
    await store.updateSkillMastery('kid-1', 'logic.patterns', {
      mastery: 'novice',
      accuracy: 0.3,
      totalAttempts: 2,
    });

    await store.updateSkillMastery('kid-1', 'logic.patterns', {
      accuracy: 0.5,
      totalAttempts: 4,
      mastery: 'learning',
    });

    const result = await store.getSkillMastery('kid-1', 'logic.patterns');
    expect(result!.accuracy).toBe(0.5);
    expect(result!.totalAttempts).toBe(4);
    expect(result!.mastery).toBe('learning');
  });

  it('returns all mastery for a profile', async () => {
    await store.updateSkillMastery('kid-2', 'eq.empathy', { accuracy: 0.8, mastery: 'proficient', totalAttempts: 10, consecutiveCorrect: 4 });
    await store.updateSkillMastery('kid-2', 'eq.self-reg', { accuracy: 0.4, mastery: 'novice', totalAttempts: 3, consecutiveCorrect: 0 });

    const all = await store.getAllMastery('kid-2');
    expect(all.size).toBe(2);
    expect(all.has('eq.empathy')).toBe(true);
    expect(all.has('eq.self-reg')).toBe(true);
  });

  it('returns weak skills below threshold', async () => {
    await store.updateSkillMastery('kid-3', 'a', { accuracy: 0.3, totalAttempts: 5 });
    await store.updateSkillMastery('kid-3', 'b', { accuracy: 0.9, totalAttempts: 10 });
    await store.updateSkillMastery('kid-3', 'c', { accuracy: 0.55, totalAttempts: 6 });

    const weak = await store.getWeakSkills('kid-3', 0.6);
    expect(weak).toContain('a');
    expect(weak).toContain('c');
    expect(weak).not.toContain('b');
  });

  it('isolates profiles from each other', async () => {
    await store.updateSkillMastery('kid-A', 'skill-1', { accuracy: 1.0, totalAttempts: 5 });
    await store.updateSkillMastery('kid-B', 'skill-1', { accuracy: 0.2, totalAttempts: 3 });

    const a = await store.getSkillMastery('kid-A', 'skill-1');
    const b = await store.getSkillMastery('kid-B', 'skill-1');

    expect(a!.accuracy).toBe(1.0);
    expect(b!.accuracy).toBe(0.2);
  });
});

