// @languagebee-mode
import { describe, it, expect, beforeEach } from 'vitest';
import { srRepository } from '../domain/srBootstrap';
import { langWordsToConcepts } from '../domain/conceptAdapter';
import { getWordsByTarget } from '../data/words';
import type { Concept, SRConceptResult } from '../types/spacedRepetition';

function esConcepts(): Concept[] {
  return langWordsToConcepts(getWordsByTarget('es', 'A1', '8-10'));
}

describe('srBootstrap (offline-first SR wiring)', () => {
  beforeEach(() => {
    // Isolate each test — SR cache lives in localStorage via BrowserLocalStorageAdapter.
    if (typeof window !== 'undefined') window.localStorage.clear();
  });

  it('builds a Learn session from adapter-sourced concepts (fresh profile = all new)', async () => {
    const concepts = esConcepts();
    expect(concepts.length).toBeGreaterThan(0);

    const { queue, summary } = await srRepository.buildSession('p-fresh', '8-10', 'es', concepts);

    expect(queue.length).toBeGreaterThan(0);
    expect(summary.totalItems).toBe(queue.length);
    // A brand-new profile has no due reviews — every introduced item is new.
    expect(summary.reviewCount).toBe(0);
    expect(queue.every(item => item.reason !== 'review')).toBe(true);
  });

  it('persists results to local cache with pending sync status (server stubbed)', async () => {
    const concepts = esConcepts();
    const target = concepts[0];
    const results: SRConceptResult[] = [
      {
        conceptId: target.conceptId,
        targetLanguage: 'es',
        format: 'flashcard',
        qualityRank: 0,
        timeSpentSeconds: 2,
        stageAtTime: 'new',
      },
    ];

    await srRepository.recordSessionResults('p-record', 'es', results);
    const stats = srRepository.getLocalMasteryStats('p-record', 'es');

    const saved = stats.find(s => s.conceptId === target.conceptId);
    expect(saved).toBeDefined();
    // No backend yet → state stays pending in local cache for later flush.
    expect(saved?._syncStatus).toBe('pending');
  });
});
