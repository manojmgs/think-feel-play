// @languagebee-mode
import { describe, it, expect } from 'vitest';
import type { MistakeEvent } from '../types/mistakes';
import {
  buildMistakeMap,
  buildRevisionQueue,
  MISTAKE_CATEGORY_ORDER,
  MISTAKE_TYPE_TO_CATEGORY,
} from '../engine/mistakes';
import type { MistakeType } from '@pequemente/shared/types/languagebee';

function plant(overrides: Partial<MistakeEvent> = {}): MistakeEvent {
  return {
    id: 'p1',
    profileId: 'child-1',
    conceptId: 'concept-water',
    targetLanguage: 'es',
    mistakeType: 'meaning',
    gameFormat: 'flashcard',
    qualityRank: 2,
    failCount: 1,
    repairSuccesses: 0,
    lastFailedAt: '2026-06-24T08:00:00.000Z',
    createdAtIso: '2026-06-24T08:00:00.000Z',
    sessionId: 'sess-1',
    repaired: false,
    repairedAtIso: null,
    ...overrides,
  };
}

const ALL_TYPES: readonly MistakeType[] = [
  'recall',
  'meaning',
  'pronunciation',
  'word-order',
  'gender-article',
  'false-friend',
  'comprehension',
];

describe('MISTAKE_TYPE_TO_CATEGORY', () => {
  it('maps every mistake type to one of the four buckets (PRD §9.3)', () => {
    for (const type of ALL_TYPES) {
      expect(MISTAKE_CATEGORY_ORDER).toContain(MISTAKE_TYPE_TO_CATEGORY[type]);
    }
  });

  it('folds vocabulary types into "Words I forget"', () => {
    expect(MISTAKE_TYPE_TO_CATEGORY.recall).toBe('words-i-forget');
    expect(MISTAKE_TYPE_TO_CATEGORY.meaning).toBe('words-i-forget');
    expect(MISTAKE_TYPE_TO_CATEGORY['false-friend']).toBe('words-i-forget');
  });

  it('folds sounds / grammar / sentences to their own buckets', () => {
    expect(MISTAKE_TYPE_TO_CATEGORY.pronunciation).toBe('sounds-i-confuse');
    expect(MISTAKE_TYPE_TO_CATEGORY['gender-article']).toBe('grammar-i-miss');
    expect(MISTAKE_TYPE_TO_CATEGORY['word-order']).toBe('sentences-i-rebuild');
    expect(MISTAKE_TYPE_TO_CATEGORY.comprehension).toBe('sentences-i-rebuild');
  });
});

describe('buildMistakeMap (Mistake Map Lite)', () => {
  it('returns no buckets when there are no open mistakes', () => {
    expect(buildMistakeMap([])).toEqual([]);
  });

  it('keeps only buckets with open plants, in canonical order', () => {
    const map = buildMistakeMap([
      plant({ id: 'a', mistakeType: 'word-order', conceptId: 'c-order' }),
      plant({ id: 'b', mistakeType: 'recall', conceptId: 'c-recall' }),
    ]);
    expect(map.map(m => m.category)).toEqual(['words-i-forget', 'sentences-i-rebuild']);
  });

  it('counts open events, distinct concepts, and total fails per bucket', () => {
    const map = buildMistakeMap([
      plant({ id: 'a', mistakeType: 'recall', conceptId: 'c1', failCount: 3 }),
      plant({ id: 'b', mistakeType: 'meaning', conceptId: 'c1', failCount: 2 }),
      plant({ id: 'c', mistakeType: 'false-friend', conceptId: 'c2', failCount: 1 }),
    ]);
    expect(map).toHaveLength(1);
    const words = map[0];
    expect(words.category).toBe('words-i-forget');
    expect(words.openCount).toBe(3);
    expect(words.conceptCount).toBe(2); // c1 appears twice
    expect(words.totalFails).toBe(6);
  });

  it('ignores already-repaired (bloomed) plants', () => {
    const map = buildMistakeMap([
      plant({ id: 'a', mistakeType: 'recall', repaired: true, repairedAtIso: 'x' }),
      plant({ id: 'b', mistakeType: 'pronunciation' }),
    ]);
    expect(map.map(m => m.category)).toEqual(['sounds-i-confuse']);
  });
});

describe('buildRevisionQueue (Revision Queue)', () => {
  it('is empty when there are no open mistakes', () => {
    expect(buildRevisionQueue([])).toEqual([]);
  });

  it('orders most-failed first, then most overdue', () => {
    const queue = buildRevisionQueue([
      plant({ id: 'low', conceptId: 'c1', failCount: 1, lastFailedAt: '2026-06-24T10:00:00.000Z' }),
      plant({ id: 'high', conceptId: 'c2', failCount: 5, lastFailedAt: '2026-06-24T09:00:00.000Z' }),
      plant({ id: 'old', conceptId: 'c3', failCount: 1, lastFailedAt: '2026-06-24T08:00:00.000Z' }),
    ]);
    expect(queue.map(i => i.event.id)).toEqual(['high', 'old', 'low']);
  });

  it('routes each item to a repair format different from the one that failed (AC3.7)', () => {
    const queue = buildRevisionQueue([
      plant({ id: 'a', mistakeType: 'meaning', gameFormat: 'flashcard' }),
    ]);
    expect(queue[0].repairFormat).toBe('meaning-to-word');
    expect(queue[0].repairFormat).not.toBe(queue[0].event.gameFormat);
    expect(queue[0].category).toBe('words-i-forget');
  });

  it('excludes repaired plants from the queue', () => {
    const queue = buildRevisionQueue([
      plant({ id: 'done', repaired: true, repairedAtIso: 'x' }),
      plant({ id: 'open' }),
    ]);
    expect(queue.map(i => i.event.id)).toEqual(['open']);
  });
});
