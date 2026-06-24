// @languagebee-mode
import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadMistakes,
  getOpenMistakes,
  recordMistake,
  markRepaired,
  type MistakeRepoDeps,
} from '../domain/mistakeRepository';
import type { MistakeStoragePort, RecordMistakeInput } from '../types/mistakes';

function makeStorage(): MistakeStoragePort {
  const map = new Map<string, unknown>();
  return {
    getItem: async <T,>(k: string) => (map.has(k) ? (map.get(k) as T) : null),
    setItem: async (k, v) => void map.set(k, v),
  };
}

/** Deterministic clock + ids for assertions. */
function makeDeps(): MistakeRepoDeps {
  let n = 0;
  return {
    now: () => '2026-06-24T08:00:00.000Z',
    newId: () => `id-${++n}`,
  };
}

const PROFILE = 'child-1';

function input(overrides: Partial<RecordMistakeInput> = {}): RecordMistakeInput {
  return {
    profileId: PROFILE,
    conceptId: 'concept-water',
    targetLanguage: 'es',
    mistakeType: 'recall',
    gameFormat: 'flashcard',
    qualityRank: 2,
    sessionId: 'sess-1',
    ...overrides,
  };
}

describe('mistakeRepository', () => {
  let storage: MistakeStoragePort;
  let deps: MistakeRepoDeps;

  beforeEach(() => {
    storage = makeStorage();
    deps = makeDeps();
  });

  it('returns an empty list for an unknown profile/language', async () => {
    expect(await loadMistakes(storage, PROFILE, 'es')).toEqual([]);
    expect(await getOpenMistakes(storage, PROFILE, 'es')).toEqual([]);
  });

  it('records a new mistake with data-minimized shape (no free text / audio)', async () => {
    const [event] = await recordMistake(storage, input(), deps);
    expect(Object.keys(event).sort()).toEqual(
      [
        'conceptId', 'createdAtIso', 'failCount', 'gameFormat', 'id',
        'lastFailedAt', 'mistakeType', 'profileId', 'qualityRank',
        'repaired', 'repairedAtIso', 'sessionId', 'targetLanguage',
      ].sort(),
    );
    expect(event.repaired).toBe(false);
    expect(event.failCount).toBe(1);
  });

  it('D-M4 anti-flood: a repeat (concept × type) bumps failCount, not a new plant', async () => {
    await recordMistake(storage, input(), deps);
    const after = await recordMistake(storage, input({ sessionId: 'sess-2' }), deps);
    expect(after).toHaveLength(1);
    expect(after[0].failCount).toBe(2);
  });

  it('different mistake type on the same concept opens a separate plant', async () => {
    await recordMistake(storage, input({ mistakeType: 'recall' }), deps);
    const after = await recordMistake(storage, input({ mistakeType: 'pronunciation' }), deps);
    expect(after).toHaveLength(2);
  });

  it('different concept opens a separate plant', async () => {
    await recordMistake(storage, input({ conceptId: 'concept-water' }), deps);
    const after = await recordMistake(storage, input({ conceptId: 'concept-fire' }), deps);
    expect(after).toHaveLength(2);
  });

  it('isolates mistakes per target language', async () => {
    await recordMistake(storage, input({ targetLanguage: 'es' }), deps);
    await recordMistake(storage, input({ targetLanguage: 'fr' }), deps);
    expect(await loadMistakes(storage, PROFILE, 'es')).toHaveLength(1);
    expect(await loadMistakes(storage, PROFILE, 'fr')).toHaveLength(1);
  });

  it('markRepaired closes the plant and removes it from the open set', async () => {
    const [event] = await recordMistake(storage, input(), deps);
    await markRepaired(storage, PROFILE, 'es', event.id, deps);
    const open = await getOpenMistakes(storage, PROFILE, 'es');
    expect(open).toHaveLength(0);
    const all = await loadMistakes(storage, PROFILE, 'es');
    expect(all[0].repaired).toBe(true);
    expect(all[0].repairedAtIso).toBe('2026-06-24T08:00:00.000Z');
  });

  it('markRepaired is idempotent and a no-op for unknown ids', async () => {
    const [event] = await recordMistake(storage, input(), deps);
    await markRepaired(storage, PROFILE, 'es', event.id, deps);
    const again = await markRepaired(storage, PROFILE, 'es', event.id, deps);
    expect(again.filter(e => e.repaired)).toHaveLength(1);
    const unknown = await markRepaired(storage, PROFILE, 'es', 'nope', deps);
    expect(unknown).toHaveLength(1);
  });

  it('after repair, the same concept × type can open a fresh plant again', async () => {
    const [event] = await recordMistake(storage, input(), deps);
    await markRepaired(storage, PROFILE, 'es', event.id, deps);
    const after = await recordMistake(storage, input(), deps);
    expect(after.filter(e => !e.repaired)).toHaveLength(1);
    expect(after).toHaveLength(2); // one closed + one fresh
  });
});
