// @languagebee-mode
/**
 * Guards authored CEFR grammar selection and compatibility. Age-suitable
 * presentation remains pending authored variants.
 */
import { describe, it, expect } from 'vitest';
import {
  getGrammarByTarget,
  getGrammarConcepts,
  getGrammarByConceptIds,
  getGrammarConceptsByIds,
  effectiveGrammarLevel,
} from '../engine/grammarSelect';

describe('grammarSelect engine', () => {
  const ageBands = ['3-5', '6-7', '8-10', '11-13', '14-18'];

  it('returns playable Spanish A2 grammar for ages 8-10', () => {
    const items = getGrammarByTarget('es', 'A2', '8-10');
    expect(items.length).toBeGreaterThan(0);
    for (const { item } of items) {
      expect(item.answer.length).toBeGreaterThan(0);
      expect(item.distractors.length).toBeGreaterThan(0);
    }
  });

  it('keeps Spanish C2 grammar available in its authored 14-18 band', () => {
    const concepts = getGrammarConcepts('es', 'C2', '14-18');
    expect(concepts.length).toBeGreaterThan(0);
    for (const concept of concepts) expect(concept.cefr).toBe('C2');
  });

  it.todo('selects only age-suitable grammar variants while keeping CEFR outcome identity stable');
  it.todo('distinguishes missing age-suitable presentation from missing authored CEFR grammar');

  it('effectiveGrammarLevel(es, C2) resolves to C2 (authored), not a lower fallback', () => {
    expect(effectiveGrammarLevel('es', 'C2')).toBe('C2');
    expect(effectiveGrammarLevel('es', 'C1')).toBe('C1');
  });

  it('returns no grammar for unauthored target languages', () => {
    for (const ageBand of ageBands) {
      expect(getGrammarByTarget('en', 'A2', ageBand)).toHaveLength(0);
      expect(getGrammarByTarget('hi', 'A2', ageBand)).toHaveLength(0);
    }
  });

  it('serves authored French grammar (A1) via fallback at grammar-eligible ages', () => {
    for (const ageBand of ['8-10', '11-13', '14-18']) {
      expect(getGrammarByTarget('fr', 'A2', ageBand).length).toBeGreaterThan(0);
    }
    expect(effectiveGrammarLevel('fr', 'A2')).toBe('A1');
  });

  it('caps the session to the requested count', () => {
    const five = getGrammarByTarget('es', 'A2', '8-10', 5);
    expect(five.length).toBeLessThanOrEqual(5);
  });

  it('interleaves topics (round-robin) rather than draining one concept first', () => {
    const items = getGrammarByTarget('es', 'A2', '8-10', 4);
    const topics = new Set(items.map((i) => i.topic));
    expect(topics.size).toBeGreaterThan(1);
  });

  it('is deterministic across repeated calls (pure engine)', () => {
    const a = getGrammarByTarget('es', 'A2', '8-10');
    const b = getGrammarByTarget('es', 'A2', '8-10');
    expect(a.map((i) => i.item.id)).toEqual(b.map((i) => i.item.id));
  });
});

describe('grammarSelect — concept-id lookups (Mistake Garden repair)', () => {
  const sampleId = getGrammarByTarget('es', 'A2', '8-10')[0].conceptId;

  it('resolves authored concepts by id (not CEFR/age-gated)', () => {
    const concepts = getGrammarConceptsByIds('es', [sampleId]);
    expect(concepts).toHaveLength(1);
    expect(concepts[0].conceptId).toBe(sampleId);
  });

  it('drills only the focused concept ids', () => {
    const items = getGrammarByConceptIds('es', [sampleId], 5);
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(5);
    for (const item of items) expect(item.conceptId).toBe(sampleId);
  });

  it('skips unknown ids and unauthored target languages', () => {
    expect(getGrammarConceptsByIds('es', ['nope-not-a-concept'])).toHaveLength(0);
    expect(getGrammarByConceptIds('en', [sampleId])).toHaveLength(0);
  });

  it('preserves the requested id order', () => {
    const ids = getGrammarByTarget('es', 'A2', '8-10', 6)
      .map((item) => item.conceptId)
      .filter((id, idx, arr) => arr.indexOf(id) === idx)
      .slice(0, 2);
    const concepts = getGrammarConceptsByIds('es', ids);
    expect(concepts.map((concept) => concept.conceptId)).toEqual(ids);
  });
});
