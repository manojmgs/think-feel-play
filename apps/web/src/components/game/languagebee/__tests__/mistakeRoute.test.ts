// @languagebee-mode
/**
 * LanguageBee — Mistake → repair-world routing unit tests.
 *
 * Guards that grammar (`word-order`) misses repair in the GRAMMAR engine
 * (Sentence Builder) rather than a vocab game that can't present a grammar
 * concept id, while the vocab-family types keep their Vocabulary Valley routing.
 */
import { describe, it, expect } from 'vitest';
import { routeToWorld, REPAIR_FORMATS_BY_TYPE } from '../engine/mistakes/route';

describe('routeToWorld — repair routing', () => {
  it('routes grammar (word-order) misses to the grammar engine', () => {
    // A grammar concept can only be presented by Sentence Builder; the only
    // grammar engine, so the AC3.7 "different format" preference falls back to
    // the same engine with a different practice item.
    expect(routeToWorld('word-order', 'sentence-builder')).toBe('sentence-builder');
    expect(REPAIR_FORMATS_BY_TYPE['word-order']).toEqual(['sentence-builder']);
  });

  it('keeps vocab-family misses in the Vocabulary Valley engines', () => {
    expect(routeToWorld('recall', 'flashcard')).toBe('meaning-to-word');
    expect(routeToWorld('meaning', 'meaning-to-word')).toBe('flashcard');
  });

  it('keeps pronunciation misses in Sound Hunter', () => {
    expect(routeToWorld('pronunciation', 'flashcard')).toBe('pronunciation');
  });
});
