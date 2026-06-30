// @languagebee-mode
/**
 * LanguageBee — Grammar selection engine unit tests.
 *
 * Guards the wiring of orphaned Spanish grammar content into gameplay:
 * data-driven age gating (A2 grammar is 8+), CEFR ceiling per age band,
 * topic variety, determinism, and target-language fallback.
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
  it('returns playable Spanish A2 grammar for ages 8-10', () => {
    const items = getGrammarByTarget('es', 'A2', '8-10');
    expect(items.length).toBeGreaterThan(0);
    for (const { item } of items) {
      expect(item.answer.length).toBeGreaterThan(0);
      expect(item.distractors.length).toBeGreaterThan(0);
    }
  });

  it('serves Spanish A1 grammar to learners who can access A1', () => {
    const items = getGrammarByTarget('es', 'A1', '8-10');
    expect(items.length).toBeGreaterThan(0);
  });

  it('gates A2 grammar away from young learners (3-5 and 6-7)', () => {
    expect(getGrammarByTarget('es', 'A2', '3-5')).toHaveLength(0);
    expect(getGrammarByTarget('es', 'A2', '6-7')).toHaveLength(0);
  });

  it('serves distinct authored content per CEFR level for advanced learners (B1, C1, C2)', () => {
    // Spanish grammar is authored A1–C2, so each level returns its OWN content
    // (no more A2-ceiling fallback). A B1 learner gets B1 grammar, a C2 learner
    // gets C2 grammar — the authored mastery tier is reachable.
    const b1 = getGrammarByTarget('es', 'B1', '14-18');
    const c1 = getGrammarByTarget('es', 'C1', '14-18');
    const c2 = getGrammarByTarget('es', 'C2', '14-18');
    expect(b1.length).toBeGreaterThan(0);
    expect(c1.length).toBeGreaterThan(0);
    expect(c2.length).toBeGreaterThan(0);
    // Each level is genuinely different content, not a shared fallback.
    expect(b1.map((i) => i.item.id)).not.toEqual(c1.map((i) => i.item.id));
    expect(c1.map((i) => i.item.id)).not.toEqual(c2.map((i) => i.item.id));
  });

  it('returns the authored C2 concepts for getGrammarConcepts(es, C2, 14-18)', () => {
    const concepts = getGrammarConcepts('es', 'C2', '14-18');
    expect(concepts.length).toBeGreaterThan(0);
    for (const c of concepts) expect(c.cefr).toBe('C2');
  });

  it('effectiveGrammarLevel(es, C2) resolves to C2 (authored), not a lower fallback', () => {
    expect(effectiveGrammarLevel('es', 'C2')).toBe('C2');
    expect(effectiveGrammarLevel('es', 'C1')).toBe('C1');
  });

  it('respects the CEFR access ceiling by age band', () => {
    // 3-5 can only access A1, so A2 concepts must be empty.
    expect(getGrammarConcepts('es', 'A2', '3-5')).toHaveLength(0);
  });

  it('returns no grammar for unauthored target languages', () => {
    expect(getGrammarByTarget('en', 'A2', '8-10')).toHaveLength(0);
    expect(getGrammarByTarget('hi', 'A2', '8-10')).toHaveLength(0);
  });

  it('serves authored French grammar (A1) via fallback for ages 8+', () => {
    // French A1 is authored; an A2 request falls back to the highest authored
    // level at/below A2 (A1), so 8-10 learners get a playable French slice.
    expect(getGrammarByTarget('fr', 'A2', '8-10').length).toBeGreaterThan(0);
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
  // Borrow real ids from the authored pool so the test tracks content, not magic strings.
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
    for (const si of items) expect(si.conceptId).toBe(sampleId);
  });

  it('skips unknown ids and unauthored target languages', () => {
    expect(getGrammarConceptsByIds('es', ['nope-not-a-concept'])).toHaveLength(0);
    expect(getGrammarByConceptIds('en', [sampleId])).toHaveLength(0);
  });

  it('preserves the requested id order', () => {
    const ids = getGrammarByTarget('es', 'A2', '8-10', 6)
      .map((i) => i.conceptId)
      .filter((id, idx, arr) => arr.indexOf(id) === idx)
      .slice(0, 2);
    const concepts = getGrammarConceptsByIds('es', ids);
    expect(concepts.map((c) => c.conceptId)).toEqual(ids);
  });
});
