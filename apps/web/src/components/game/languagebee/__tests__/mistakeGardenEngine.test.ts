// @languagebee-mode
import { describe, it, expect } from 'vitest';
import type { MistakeEvent } from '../types/mistakes';
import {
  classify,
  isMistake,
  routeToWorld,
  GENERIC_REVIEW_FORMAT,
  repairThreshold,
  isGoodRepair,
  repairOutcome,
  isGardenVisible,
  selectGardenPlants,
  gardenPlantCap,
} from '../engine/mistakes';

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

describe('classify (AC3.4)', () => {
  it('is a mistake only for weak attempts (qualityRank >= 2)', () => {
    expect(isMistake({ gameFormat: 'flashcard', qualityRank: 2 })).toBe(true);
    expect(isMistake({ gameFormat: 'flashcard', qualityRank: 1 })).toBe(false);
  });

  it('maps each V1 game format to its mistake type', () => {
    expect(classify({ gameFormat: 'flashcard', qualityRank: 2 })).toBe('meaning');
    expect(classify({ gameFormat: 'meaning-to-word', qualityRank: 3 })).toBe('recall');
    expect(classify({ gameFormat: 'pronunciation', qualityRank: 2 })).toBe('pronunciation');
  });

  it('classifies not-yet-routable formats without throwing (data captured)', () => {
    expect(classify({ gameFormat: 'sentence-builder', qualityRank: 2 })).toBe('word-order');
    expect(classify({ gameFormat: 'emotion-matching', qualityRank: 2 })).toBe('comprehension');
  });
});

describe('routeToWorld (AC3.1 / AC3.7 / AC3.4)', () => {
  it('AC3.1: a vocab miss routes to Vocabulary Valley (Word Garden)', () => {
    // recall miss that failed in meaning-to-word → repaired in Word Garden (flashcard)
    expect(routeToWorld('recall', 'meaning-to-word')).toBe('flashcard');
  });

  it('AC3.1: a pronunciation miss routes to Sound Hunter (pronunciation)', () => {
    expect(routeToWorld('pronunciation', 'flashcard')).toBe('pronunciation');
  });

  it('AC3.7: the repair format differs from the format that failed', () => {
    // meaning miss that failed in flashcard → repaired in a *different* vocab format
    expect(routeToWorld('meaning', 'flashcard')).toBe('meaning-to-word');
  });

  it('falls back to the same available format when no different one exists', () => {
    // pronunciation only has one engine today
    expect(routeToWorld('pronunciation', 'pronunciation')).toBe('pronunciation');
  });

  it('AC3.4: unclassifiable-into-engine types fall back to generic vocab review', () => {
    expect(routeToWorld('comprehension', 'flashcard')).toBe('meaning-to-word');
    expect(GENERIC_REVIEW_FORMAT).toBe('flashcard');
  });
});

describe('repair / bloom (AC3.7)', () => {
  it('threshold is 2 for 8+ and 1 for 3-7', () => {
    expect(repairThreshold('5-7')).toBe(1);
    expect(repairThreshold('8-10')).toBe(2);
    expect(repairThreshold('14-17')).toBe(2);
  });

  it('a repair counts only when strong AND in a different format', () => {
    const event = plant({ gameFormat: 'flashcard' });
    expect(isGoodRepair(event, { format: 'meaning-to-word', qualityRank: 1 })).toBe(true);
    expect(isGoodRepair(event, { format: 'flashcard', qualityRank: 0 })).toBe(false);
    expect(isGoodRepair(event, { format: 'meaning-to-word', qualityRank: 2 })).toBe(false);
  });

  it('8+ blooms on the second good repair', () => {
    const event = plant({ gameFormat: 'flashcard', repairSuccesses: 1 });
    const out = repairOutcome(event, { format: 'meaning-to-word', qualityRank: 0 }, '8-10');
    expect(out.counted).toBe(true);
    expect(out.repairSuccesses).toBe(2);
    expect(out.bloomed).toBe(true);
  });

  it('3-7 blooms on the first good repair', () => {
    const event = plant({ gameFormat: 'flashcard' });
    const out = repairOutcome(event, { format: 'meaning-to-word', qualityRank: 1 }, '5-7');
    expect(out.bloomed).toBe(true);
  });

  it('an already-bloomed plant is idempotent', () => {
    const event = plant({ repaired: true, repairSuccesses: 2 });
    const out = repairOutcome(event, { format: 'meaning-to-word', qualityRank: 0 }, '8-10');
    expect(out.counted).toBe(false);
    expect(out.bloomed).toBe(true);
  });
});

describe('garden selection (AC3.6)', () => {
  it('is hidden when there are no open plants', () => {
    expect(isGardenVisible([])).toBe(false);
    expect(isGardenVisible([plant({ repaired: true })])).toBe(false);
    expect(isGardenVisible([plant()])).toBe(true);
  });

  it('never shows more than the working-memory band cap', () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      plant({ id: `p${i}`, conceptId: `c${i}`, failCount: 1 }),
    );
    expect(selectGardenPlants(many, '3-5')).toHaveLength(gardenPlantCap('3-5'));
    expect(selectGardenPlants(many, '14-17')).toHaveLength(gardenPlantCap('14-17'));
  });

  it('orders most-failed first, then most overdue (oldest last-failed)', () => {
    const a = plant({ id: 'a', conceptId: 'ca', failCount: 1, lastFailedAt: '2026-06-24T10:00:00.000Z' });
    const b = plant({ id: 'b', conceptId: 'cb', failCount: 3, lastFailedAt: '2026-06-24T09:00:00.000Z' });
    const c = plant({ id: 'c', conceptId: 'cc', failCount: 1, lastFailedAt: '2026-06-24T08:00:00.000Z' });
    const ordered = selectGardenPlants([a, b, c], '11-13').map(e => e.id);
    expect(ordered).toEqual(['b', 'c', 'a']); // b most-failed; c older than a
  });

  it('excludes repaired plants from the selection', () => {
    const open = plant({ id: 'open', conceptId: 'co' });
    const done = plant({ id: 'done', conceptId: 'cd', repaired: true });
    expect(selectGardenPlants([open, done], '8-10').map(e => e.id)).toEqual(['open']);
  });
});
