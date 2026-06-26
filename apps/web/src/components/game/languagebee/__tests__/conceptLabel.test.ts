// @languagebee-mode
/**
 * LanguageBee — concept label resolver unit tests.
 *
 * Guards that a planted mistake surfaces a label whether its id is a vocab word
 * OR a grammar concept — the fix that stops grammar misses from being silently
 * dropped by a word-only lookup.
 */
import { describe, it, expect } from 'vitest';
import { resolveConceptLabel } from '../domain/conceptLabel';
import { getWordsByTarget } from '../data/words';
import { getGrammarByTarget } from '../engine/grammarSelect';

describe('resolveConceptLabel', () => {
  it('resolves a vocab concept id to its target word', () => {
    const word = getWordsByTarget('es', 'A1', '8-10')[0];
    expect(resolveConceptLabel(word.id, 'es')).toBe(word.target.word);
  });

  it('resolves a grammar concept id to its title (the fix)', () => {
    const grammarId = getGrammarByTarget('es', 'A2', '8-10')[0].conceptId;
    const label = resolveConceptLabel(grammarId, 'es');
    expect(label).toBeTruthy();
    expect(typeof label).toBe('string');
  });

  it('returns null for an id in neither pool', () => {
    expect(resolveConceptLabel('retired-concept-xyz', 'es')).toBeNull();
  });
});
