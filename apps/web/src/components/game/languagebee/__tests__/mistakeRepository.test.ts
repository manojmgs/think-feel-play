// @languagebee-mode
import { describe, it, expect, beforeEach } from 'vitest';
import {
  loadMistakes,
  getOpenMistakes,
  recordMistake,
  recordSessionMistakes,
  markRepaired,
  applyRepairAttempt,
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
        'repaired', 'repairedAtIso', 'repairSuccesses', 'sessionId', 'targetLanguage',
      ].sort(),
    );
    expect(event.repaired).toBe(false);
    expect(event.failCount).toBe(1);
    expect(event.repairSuccesses).toBe(0);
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

  describe('recordSessionMistakes (session-end wire-up)', () => {
    it('plants only weak attempts and classifies them by game format', async () => {
      const events = await recordSessionMistakes(
        storage,
        {
          profileId: PROFILE,
          sessionId: 'sess-1',
          gameFormat: 'flashcard',
          targetLanguage: 'es',
          attempts: [
            { conceptId: 'water', qualityRank: 0 }, // strong → ignored
            { conceptId: 'fire', qualityRank: 3 },  // weak → planted
            { conceptId: 'leg', qualityRank: 2 },   // weak → planted
          ],
        },
        deps,
      );
      expect(events).toHaveLength(2);
      expect(events.every(e => e.mistakeType === 'meaning')).toBe(true); // flashcard → meaning
      expect(events.map(e => e.conceptId).sort()).toEqual(['fire', 'leg']);
    });

    it('folds a repeated concept within one session into a single plant (D-M4)', async () => {
      const events = await recordSessionMistakes(
        storage,
        {
          profileId: PROFILE,
          sessionId: 'sess-1',
          gameFormat: 'pronunciation',
          targetLanguage: 'es',
          attempts: [
            { conceptId: 'water', qualityRank: 3 },
            { conceptId: 'water', qualityRank: 2 },
          ],
        },
        deps,
      );
      expect(events).toHaveLength(1);
      expect(events[0].failCount).toBe(2);
      expect(events[0].mistakeType).toBe('pronunciation');
    });

    it('records nothing when every attempt is strong', async () => {
      await recordSessionMistakes(
        storage,
        {
          profileId: PROFILE,
          sessionId: 'sess-1',
          gameFormat: 'flashcard',
          targetLanguage: 'es',
          attempts: [{ conceptId: 'water', qualityRank: 0 }],
        },
        deps,
      );
      expect(await getOpenMistakes(storage, PROFILE, 'es')).toHaveLength(0);
    });

    it('explicit mistakeType plants that exact type, bypassing the qualityRank gate', async () => {
      const events = await recordSessionMistakes(
        storage,
        {
          profileId: PROFILE,
          sessionId: 'sess-1',
          gameFormat: 'bee-cafe',
          targetLanguage: 'es',
          attempts: [
            // qualityRank 2 alone is weak, but the explicit type is what plants it.
            { conceptId: 'cafe-cocoa', qualityRank: 2, mistakeType: 'comprehension' },
            { conceptId: 'cafe-greet', qualityRank: 3, mistakeType: 'gender-article' },
          ],
        },
        deps,
      );
      expect(events).toHaveLength(2);
      expect(events.map(e => e.mistakeType).sort()).toEqual(['comprehension', 'gender-article']);
    });

    it('explicit null never plants — a shy but on-target line is not a mistake (Commandment #4)', async () => {
      const events = await recordSessionMistakes(
        storage,
        {
          profileId: PROFILE,
          sessionId: 'sess-1',
          gameFormat: 'bee-cafe',
          targetLanguage: 'es',
          attempts: [
            // qualityRank 2 (shy) WOULD plant under the legacy gate — null suppresses it.
            { conceptId: 'cafe-greet', qualityRank: 2, mistakeType: null },
            { conceptId: 'cafe-order', qualityRank: 0, mistakeType: null },
          ],
        },
        deps,
      );
      expect(events).toHaveLength(0);
      expect(await getOpenMistakes(storage, PROFILE, 'es')).toHaveLength(0);
    });

    it('mixes explicit and legacy attempts in one session', async () => {
      const events = await recordSessionMistakes(
        storage,
        {
          profileId: PROFILE,
          sessionId: 'sess-1',
          gameFormat: 'bee-cafe',
          targetLanguage: 'es',
          attempts: [
            { conceptId: 'cafe-cocoa', qualityRank: 3, mistakeType: 'comprehension' }, // explicit → plant
            { conceptId: 'cafe-greet', qualityRank: 2, mistakeType: null },            // explicit → skip
            { conceptId: 'cafe-thanks', qualityRank: 3 },                              // legacy → plant (false-friend)
          ],
        },
        deps,
      );
      expect(events).toHaveLength(2);
      expect(events.map(e => e.conceptId).sort()).toEqual(['cafe-cocoa', 'cafe-thanks']);
    });
  });

  describe('applyRepairAttempt (D-M6 bloom orchestration)', () => {
    it('8+ band: blooms after 2 good repairs in a different format', async () => {
      const [event] = await recordMistake(storage, input(), deps); // failed format: flashcard
      const first = await applyRepairAttempt(
        storage, PROFILE, 'es', event.id,
        { format: 'meaning-to-word', qualityRank: 1 }, '8-10', deps,
      );
      expect(first.counted).toBe(true);
      expect(first.bloomed).toBe(false);
      expect((await getOpenMistakes(storage, PROFILE, 'es'))).toHaveLength(1);

      const second = await applyRepairAttempt(
        storage, PROFILE, 'es', event.id,
        { format: 'meaning-to-word', qualityRank: 0 }, '8-10', deps,
      );
      expect(second.bloomed).toBe(true);
      expect(await getOpenMistakes(storage, PROFILE, 'es')).toHaveLength(0);
    });

    it('3–7 band: a single good repair blooms the plant', async () => {
      const [event] = await recordMistake(storage, input(), deps);
      const outcome = await applyRepairAttempt(
        storage, PROFILE, 'es', event.id,
        { format: 'meaning-to-word', qualityRank: 1 }, '6-7', deps,
      );
      expect(outcome.bloomed).toBe(true);
      expect(await getOpenMistakes(storage, PROFILE, 'es')).toHaveLength(0);
    });

    it('AC3.7: a weak or same-format attempt does not count toward bloom', async () => {
      const [event] = await recordMistake(storage, input(), deps); // flashcard
      const sameFormat = await applyRepairAttempt(
        storage, PROFILE, 'es', event.id,
        { format: 'flashcard', qualityRank: 0 }, '8-10', deps,
      );
      expect(sameFormat.counted).toBe(false);
      const weak = await applyRepairAttempt(
        storage, PROFILE, 'es', event.id,
        { format: 'meaning-to-word', qualityRank: 2 }, '8-10', deps,
      );
      expect(weak.counted).toBe(false);
      expect(weak.bloomed).toBe(false);
      expect((await loadMistakes(storage, PROFILE, 'es'))[0].repairSuccesses).toBe(0);
    });

    it('is a no-op for unknown ids', async () => {
      await recordMistake(storage, input(), deps);
      const outcome = await applyRepairAttempt(
        storage, PROFILE, 'es', 'nope',
        { format: 'meaning-to-word', qualityRank: 0 }, '8-10', deps,
      );
      expect(outcome.counted).toBe(false);
      expect(outcome.bloomed).toBe(false);
    });
  });
});
