// @languagebee-mode
/**
 * SREngine — Unit Tests
 *
 * Mirrors the existing languageBeeEngine.test.ts pattern:
 *   - In-memory storage mock (no I/O)
 *   - Describe/it blocks per function
 *   - No React, no network, no side effects
 *
 * Compliance changes vs original download (2026-04-13):
 *   ✅ isCorrect: boolean → qualityRank: 0|1|2|3  (MODULE_BIBLE P0)
 *   ✅ qualityRank: 1 (near-miss) → promotes      (Decision D1)
 *   ✅ qualityRank: 2 (weak)      → demotes        (Decision D2)
 *   ✅ 'hi' and 'ar' covered as valid TargetLanguage
 *   ✅ CEFR_RECOMMENDED_MIN_AGE_BAND asserted
 *
 * Run:
 *   npx vitest run --reporter=verbose src/components/game/languagebee/__tests__/
 */

import { describe, it, expect } from 'vitest';

import {
  createInitialSRState,
  applyCorrectAnswer,
  applyWrongAnswer,
  buildSessionQueue,
  applySessionResults,
  pickFormat,
  computeMasteryStats,
  getTodayISO,
  addDaysToDate,
  isDateDueOrPast,
} from '../engine/SREngine';

import {
  SR_QUALITY_VERDICT,
  SR_STAGE_TRANSITION_RULES,
  CEFR_RECOMMENDED_MIN_AGE_BAND,
  type ConceptSRState,
  type Concept,
  type SRQualityRank,
  type TargetLanguage,
} from '../types/spacedRepetition';

// ── Test fixtures ─────────────────────────────────────────────────────────────

const PROFILE_ID = 'test-profile-1';
const LANG: TargetLanguage = 'es';
const NOW  = new Date('2025-06-15T10:00:00Z');
const TODAY = '2025-06-15';

function makeConcept(id: string, setId = 'a1-set-01'): Concept {
  return {
    conceptId:  id,
    cefrLevel:  'A1',
    topicTag:   'food-basics',
    setIds:     [setId],
    emoji:      '💧',
    languages: {
      en: { word: id,       definition: `definition of ${id}`,     audioKey: `en_${id}` },
      es: { word: `${id}-es`, definition: `definición de ${id}`,   audioKey: `es_${id}` },
      hi: { word: `${id}-hi`, definition: `${id} की परिभाषा`,     audioKey: `hi_${id}` },
    },
  };
}

function makeSRState(
  conceptId: string,
  overrides: Partial<ConceptSRState> = {},
): ConceptSRState {
  return {
    profileId:      PROFILE_ID,
    conceptId,
    targetLanguage: LANG,
    stage:          'learning',
    nextReviewDate: TODAY,
    correctStreak:  0,
    totalExposures: 1,
    totalCorrect:   0,
    introducedAt:   new Date('2025-06-14').toISOString(),
    lastSeenAt:     new Date('2025-06-14').toISOString(),
    lastCorrectAt:  null,
    seenInFormats:  ['flashcard'],
    _syncStatus:    'synced',
    _lastSyncedAt:  new Date('2025-06-14').toISOString(),
    ...overrides,
  };
}

/** Helper: build one SRConceptResult with a given qualityRank. */
function makeResult(conceptId: string, qualityRank: SRQualityRank, format = 'flashcard' as const) {
  return { conceptId, targetLanguage: LANG, format, qualityRank, timeSpentSeconds: 5, stageAtTime: 'learning' as const };
}

// ── Date helpers ──────────────────────────────────────────────────────────────

describe('getTodayISO', () => {
  it('returns YYYY-MM-DD format', () => {
    expect(getTodayISO(NOW)).toBe('2025-06-15');
  });
});

describe('addDaysToDate', () => {
  it('adds days correctly', () => {
    expect(addDaysToDate('2025-06-15', 1)).toBe('2025-06-16');
    expect(addDaysToDate('2025-06-15', 7)).toBe('2025-06-22');
    expect(addDaysToDate('2025-06-15', 30)).toBe('2025-07-15');
  });
  it('handles month boundaries', () => {
    expect(addDaysToDate('2025-06-30', 1)).toBe('2025-07-01');
  });
  it('handles year boundaries', () => {
    expect(addDaysToDate('2025-12-31', 1)).toBe('2026-01-01');
  });
});

describe('isDateDueOrPast', () => {
  it('returns true for today', ()   => expect(isDateDueOrPast('2025-06-15', NOW)).toBe(true));
  it('returns true for yesterday',  () => expect(isDateDueOrPast('2025-06-14', NOW)).toBe(true));
  it('returns false for tomorrow',  () => expect(isDateDueOrPast('2025-06-16', NOW)).toBe(false));
});

// ── SR_QUALITY_VERDICT — Decision D1/D2 ──────────────────────────────────────

describe('SR_QUALITY_VERDICT (Decision D1/D2)', () => {
  it('qualityRank 0 (perfect) → promote', () => {
    expect(SR_QUALITY_VERDICT[0]).toBe('promote');
  });
  it('qualityRank 1 (near-miss) → promote (growth-mindset)', () => {
    expect(SR_QUALITY_VERDICT[1]).toBe('promote');
  });
  it('qualityRank 2 (weak) → demote', () => {
    expect(SR_QUALITY_VERDICT[2]).toBe('demote');
  });
  it('qualityRank 3 (wrong) → demote', () => {
    expect(SR_QUALITY_VERDICT[3]).toBe('demote');
  });
});

// ── SR_STAGE_TRANSITION_RULES (Strategy pattern integrity) ────────────────────

describe('SR_STAGE_TRANSITION_RULES (Strategy data integrity)', () => {
  it('all 5 stages have a rule', () => {
    const stages = ['new', 'learning', 'practising', 'remembering', 'mastered'] as const;
    for (const stage of stages) {
      expect(SR_STAGE_TRANSITION_RULES[stage]).toBeDefined();
    }
  });
  it('new stage floors — demotedTo is new', () => {
    expect(SR_STAGE_TRANSITION_RULES['new'].demotedTo).toBe('new');
  });
  it('learning stage floors — demotedTo is learning', () => {
    expect(SR_STAGE_TRANSITION_RULES['learning'].demotedTo).toBe('learning');
  });
  it('mastered stage never auto-promotes — threshold is Infinity', () => {
    expect(SR_STAGE_TRANSITION_RULES['mastered'].promotionThreshold).toBe(Infinity);
  });
});

// ── CEFR age gating ───────────────────────────────────────────────────────────

describe('CEFR_RECOMMENDED_MIN_AGE_BAND', () => {
  it('A1 is available from 3-5', () => {
    expect(CEFR_RECOMMENDED_MIN_AGE_BAND['A1']).toBe('3-5');
  });
  it('C1 requires 14-17 (Piaget Formal Ops)', () => {
    expect(CEFR_RECOMMENDED_MIN_AGE_BAND['C1']).toBe('14-17');
  });
  it('all 5 CEFR levels have a min age band', () => {
    const levels = ['A1', 'A2', 'B1', 'B2', 'C1'] as const;
    for (const level of levels) {
      expect(CEFR_RECOMMENDED_MIN_AGE_BAND[level]).toBeDefined();
    }
  });
});

// ── createInitialSRState ──────────────────────────────────────────────────────

describe('createInitialSRState', () => {
  it('starts in new stage', () => {
    const state = createInitialSRState(PROFILE_ID, 'concept-water', LANG, NOW);
    expect(state.stage).toBe('new');
  });
  it('has no next review date (available immediately)', () => {
    const state = createInitialSRState(PROFILE_ID, 'concept-water', LANG, NOW);
    expect(state.nextReviewDate).toBeNull();
  });
  it('starts with zero stats', () => {
    const state = createInitialSRState(PROFILE_ID, 'concept-water', LANG, NOW);
    expect(state.correctStreak).toBe(0);
    expect(state.totalExposures).toBe(0);
    expect(state.totalCorrect).toBe(0);
    expect(state.lastCorrectAt).toBeNull();
  });
  it('marks as pending sync', () => {
    const state = createInitialSRState(PROFILE_ID, 'concept-water', LANG, NOW);
    expect(state._syncStatus).toBe('pending');
  });
  it('works with Hindi target language', () => {
    const state = createInitialSRState(PROFILE_ID, 'concept-water', 'hi', NOW);
    expect(state.targetLanguage).toBe('hi');
  });
  it('works with Arabic target language', () => {
    const state = createInitialSRState(PROFILE_ID, 'concept-water', 'ar', NOW);
    expect(state.targetLanguage).toBe('ar');
  });
});

// ── applyCorrectAnswer ────────────────────────────────────────────────────────

describe('applyCorrectAnswer', () => {
  it('increments exposures and correct count', () => {
    const state = makeSRState('c1', { totalExposures: 3, totalCorrect: 2 });
    const next  = applyCorrectAnswer(state, NOW);
    expect(next.totalExposures).toBe(4);
    expect(next.totalCorrect).toBe(3);
  });
  it('sets lastCorrectAt', () => {
    const state = makeSRState('c1', { lastCorrectAt: null });
    const next  = applyCorrectAnswer(state, NOW);
    expect(next.lastCorrectAt).toBe(NOW.toISOString());
  });
  it('promotes new → learning on first correct', () => {
    const state = makeSRState('c1', { stage: 'new', correctStreak: 0 });
    expect(applyCorrectAnswer(state, NOW).stage).toBe('learning');
  });
  it('promotes learning → practising after 1 correct', () => {
    const state = makeSRState('c1', { stage: 'learning', correctStreak: 0 });
    expect(applyCorrectAnswer(state, NOW).stage).toBe('practising');
  });
  it('does NOT promote practising on first correct (needs 2)', () => {
    const state = makeSRState('c1', { stage: 'practising', correctStreak: 0 });
    const next  = applyCorrectAnswer(state, NOW);
    expect(next.stage).toBe('practising');
    expect(next.correctStreak).toBe(1);
  });
  it('promotes practising → remembering after 2 consecutive', () => {
    const state = makeSRState('c1', { stage: 'practising', correctStreak: 1 });
    expect(applyCorrectAnswer(state, NOW).stage).toBe('remembering');
  });
  it('promotes remembering → mastered after 3 consecutive', () => {
    const state = makeSRState('c1', { stage: 'remembering', correctStreak: 2 });
    expect(applyCorrectAnswer(state, NOW).stage).toBe('mastered');
  });
  it('stays mastered after further correct answers', () => {
    const state = makeSRState('c1', { stage: 'mastered', correctStreak: 5 });
    expect(applyCorrectAnswer(state, NOW).stage).toBe('mastered');
  });
  it('sets correct next review date for learning stage (+1 day)', () => {
    const state = makeSRState('c1', { stage: 'new', correctStreak: 0 });
    expect(applyCorrectAnswer(state, NOW).nextReviewDate).toBe('2025-06-16');
  });
  it('sets correct next review date for mastered stage (+30 days)', () => {
    const state = makeSRState('c1', { stage: 'remembering', correctStreak: 2 });
    expect(applyCorrectAnswer(state, NOW).nextReviewDate).toBe('2025-07-15');
  });
  it('resets streak on stage promotion', () => {
    const state = makeSRState('c1', { stage: 'practising', correctStreak: 1 });
    expect(applyCorrectAnswer(state, NOW).correctStreak).toBe(0);
  });
  it('marks as pending sync', () => {
    const state = makeSRState('c1', { _syncStatus: 'synced' });
    expect(applyCorrectAnswer(state, NOW)._syncStatus).toBe('pending');
  });
});

// ── applyWrongAnswer ──────────────────────────────────────────────────────────

describe('applyWrongAnswer', () => {
  it('increments exposures but NOT correct count', () => {
    const state = makeSRState('c1', { totalExposures: 3, totalCorrect: 2 });
    const next  = applyWrongAnswer(state, NOW);
    expect(next.totalExposures).toBe(4);
    expect(next.totalCorrect).toBe(2);
  });
  it('resets correct streak to 0', () => {
    const state = makeSRState('c1', { correctStreak: 3 });
    expect(applyWrongAnswer(state, NOW).correctStreak).toBe(0);
  });
  it('demotes mastered → remembering', () => {
    expect(applyWrongAnswer(makeSRState('c1', { stage: 'mastered' }), NOW).stage).toBe('remembering');
  });
  it('demotes remembering → practising', () => {
    expect(applyWrongAnswer(makeSRState('c1', { stage: 'remembering' }), NOW).stage).toBe('practising');
  });
  it('demotes practising → learning', () => {
    expect(applyWrongAnswer(makeSRState('c1', { stage: 'practising' }), NOW).stage).toBe('learning');
  });
  it('does NOT demote learning below learning (floor)', () => {
    expect(applyWrongAnswer(makeSRState('c1', { stage: 'learning' }), NOW).stage).toBe('learning');
  });
  it('does NOT demote new below new', () => {
    expect(applyWrongAnswer(makeSRState('c1', { stage: 'new' }), NOW).stage).toBe('new');
  });
  it('sets nextReviewDate to at least tomorrow', () => {
    const state = makeSRState('c1', { stage: 'practising' });
    expect(applyWrongAnswer(state, NOW).nextReviewDate).toBe('2025-06-16');
  });
  it('marks as pending sync', () => {
    const state = makeSRState('c1', { _syncStatus: 'synced' });
    expect(applyWrongAnswer(state, NOW)._syncStatus).toBe('pending');
  });
});

// ── pickFormat ────────────────────────────────────────────────────────────────

describe('pickFormat', () => {
  it('picks first in rotation when no formats seen', () => {
    const state = makeSRState('c1', { seenInFormats: [] });
    expect(pickFormat(state, '8-10')).toBe('flashcard');
  });
  it('picks different format from recently seen', () => {
    const state = makeSRState('c1', { seenInFormats: ['flashcard'] });
    expect(pickFormat(state, '8-10')).not.toBe('flashcard');
  });
  it('respects age band restrictions for 3-5', () => {
    const state = makeSRState('c1', { seenInFormats: [] });
    expect(['flashcard', 'pronunciation']).toContain(pickFormat(state, '3-5'));
  });
  it('never picks sentence-to-word for age 5-7', () => {
    const state = makeSRState('c1', { seenInFormats: ['flashcard', 'meaning-to-word', 'pronunciation'] });
    expect(pickFormat(state, '5-7')).not.toBe('sentence-to-word');
  });
  it('falls back gracefully when all formats recently seen for 3-5', () => {
    const state = makeSRState('c1', { seenInFormats: ['flashcard', 'pronunciation'] });
    expect(['flashcard', 'pronunciation']).toContain(pickFormat(state, '3-5'));
  });
});

// ── buildSessionQueue ─────────────────────────────────────────────────────────

describe('buildSessionQueue', () => {
  const concepts = Array.from({ length: 10 }, (_, i) => makeConcept(`word-${i}`));

  it('returns empty queue when no states and no concepts', () => {
    const result = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: [], availableConcepts: [], now: NOW,
    });
    expect(result.queue).toHaveLength(0);
    expect(result.summary.setFullyMastered).toBe(false);
  });

  it('introduces new concepts when no states exist', () => {
    const result = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: [], availableConcepts: concepts, now: NOW,
    });
    const newItems = result.queue.filter(q => q.reason === 'new-introduction');
    expect(newItems.length).toBeGreaterThan(0);
    expect(newItems.length).toBeLessThanOrEqual(3); // maxNewPerSession for 8-10
  });

  it('respects maxItems for age band 3-5', () => {
    const states = concepts.map(c => makeSRState(c.conceptId, { stage: 'learning', nextReviewDate: TODAY }));
    const result = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '3-5', targetLanguage: LANG,
      allSRStates: states, availableConcepts: concepts, now: NOW,
    });
    expect(result.queue.length).toBeLessThanOrEqual(8); // 4 maxItems + re-shows
  });

  it('puts reviews before new introductions', () => {
    const dueState = makeSRState('word-0', { stage: 'learning', nextReviewDate: TODAY });
    const result   = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: [dueState], availableConcepts: concepts, now: NOW,
    });
    const firstNew    = result.queue.findIndex(q => q.reason === 'new-introduction');
    const lastReview  = result.queue.map((q, i) => q.reason === 'review' ? i : -1).filter(i => i >= 0).pop() ?? -1;
    if (firstNew >= 0 && lastReview >= 0) {
      expect(lastReview).toBeLessThan(firstNew);
    }
  });

  it('puts re-shows after new introductions', () => {
    const result = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: [], availableConcepts: concepts.slice(0, 3), now: NOW,
    });
    const firstReshow = result.queue.findIndex(q => q.reason === 'new-reshow');
    const lastNew     = result.queue.map((q, i) => q.reason === 'new-introduction' ? i : -1).filter(i => i >= 0).pop() ?? -1;
    if (firstReshow >= 0 && lastNew >= 0) {
      expect(firstReshow).toBeGreaterThan(lastNew);
    }
  });

  it('does not include concepts with future review dates', () => {
    const futureState = makeSRState('word-0', { stage: 'remembering', nextReviewDate: '2025-06-22' });
    const result      = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: [futureState], availableConcepts: concepts, now: NOW,
    });
    const reviewsForWord0 = result.queue.filter(q => q.concept.conceptId === 'word-0' && q.reason === 'review');
    expect(reviewsForWord0).toHaveLength(0);
  });

  it('detects set fully mastered', () => {
    const singleConcept = [makeConcept('word-0')];
    const masteredState = makeSRState('word-0', { stage: 'mastered' });
    const result        = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: [masteredState], availableConcepts: singleConcept, now: NOW,
    });
    expect(result.summary.setFullyMastered).toBe(true);
  });

  it('summary counts match actual queue items', () => {
    const states = concepts.slice(0, 4).map(c =>
      makeSRState(c.conceptId, { stage: 'learning', nextReviewDate: TODAY }),
    );
    const result = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: LANG,
      allSRStates: states, availableConcepts: concepts, now: NOW,
    });
    expect(result.summary.reviewCount).toBe(result.queue.filter(q => q.reason === 'review').length);
    expect(result.summary.newCount).toBe(result.queue.filter(q => q.reason === 'new-introduction').length);
  });

  it('works correctly with Hindi as target language', () => {
    const result = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: 'hi',
      allSRStates: [], availableConcepts: concepts, now: NOW,
    });
    expect(result.queue.length).toBeGreaterThan(0);
    result.queue.filter(q => q.reason === 'new-introduction').forEach(q => {
      expect(q.srState.targetLanguage).toBe('hi');
    });
  });
});

// ── applySessionResults — qualityRank compliance ──────────────────────────────

describe('applySessionResults — qualityRank', () => {
  it('qualityRank 0 (perfect) promotes stage', () => {
    const state   = makeSRState('water', { stage: 'learning', correctStreak: 0 });
    const updated = applySessionResults([makeResult('water', 0)], [state], NOW);
    expect(updated.find(s => s.conceptId === 'water')?.stage).toBe('practising');
  });

  it('qualityRank 1 (near-miss) ALSO promotes stage — Decision D1', () => {
    const state   = makeSRState('water', { stage: 'learning', correctStreak: 0 });
    const updated = applySessionResults([makeResult('water', 1)], [state], NOW);
    // near-miss = same behavior as correct — stage advances
    expect(updated.find(s => s.conceptId === 'water')?.stage).toBe('practising');
  });

  it('qualityRank 2 (weak) demotes stage — Decision D2', () => {
    const state   = makeSRState('water', { stage: 'remembering', correctStreak: 1 });
    const updated = applySessionResults([makeResult('water', 2)], [state], NOW);
    expect(updated.find(s => s.conceptId === 'water')?.stage).toBe('practising');
  });

  it('qualityRank 3 (wrong) demotes stage', () => {
    const state   = makeSRState('water', { stage: 'remembering', correctStreak: 1 });
    const updated = applySessionResults([makeResult('water', 3)], [state], NOW);
    expect(updated.find(s => s.conceptId === 'water')?.stage).toBe('practising');
  });

  it('qualityRank 1 increments totalCorrect (counted as correct)', () => {
    const state   = makeSRState('water', { totalCorrect: 2 });
    const updated = applySessionResults([makeResult('water', 1)], [state], NOW);
    expect(updated.find(s => s.conceptId === 'water')?.totalCorrect).toBe(3);
  });

  it('qualityRank 2 does NOT increment totalCorrect', () => {
    const state   = makeSRState('water', { totalCorrect: 2 });
    const updated = applySessionResults([makeResult('water', 2)], [state], NOW);
    expect(updated.find(s => s.conceptId === 'water')?.totalCorrect).toBe(2);
  });

  it('handles multiple results for same concept (re-shows)', () => {
    const state   = makeSRState('water', { stage: 'new', correctStreak: 0 });
    const updated = applySessionResults(
      [
        { conceptId: 'water', targetLanguage: LANG, format: 'flashcard',      qualityRank: 0, timeSpentSeconds: 4, stageAtTime: 'new'      },
        { conceptId: 'water', targetLanguage: LANG, format: 'pronunciation',  qualityRank: 0, timeSpentSeconds: 6, stageAtTime: 'learning' },
      ],
      [state],
      NOW,
    );
    // new → learning (first 0) → practising (second 0)
    expect(updated.find(s => s.conceptId === 'water')?.stage).toBe('practising');
  });

  it('tracks formats seen in session', () => {
    const state   = makeSRState('water', { seenInFormats: [] });
    const updated = applySessionResults(
      [{ conceptId: 'water', targetLanguage: LANG, format: 'meaning-to-word', qualityRank: 0, timeSpentSeconds: 5, stageAtTime: 'learning' }],
      [state],
      NOW,
    );
    expect(updated.find(s => s.conceptId === 'water')?.seenInFormats).toContain('meaning-to-word');
  });

  it('ignores results for unknown concept IDs', () => {
    const state   = makeSRState('water');
    const updated = applySessionResults(
      [makeResult('unknown-concept', 0)],
      [state],
      NOW,
    );
    expect(updated).toHaveLength(1);
    expect(updated[0].conceptId).toBe('water');
  });

  it('state survives JSON round-trip (serialization safety)', () => {
    const state   = makeSRState('water', { stage: 'practising' });
    const updated = applySessionResults([makeResult('water', 0)], [state], NOW);
    const roundTripped = JSON.parse(JSON.stringify(updated)) as typeof updated;
    expect(roundTripped[0].stage).toBe(updated[0].stage);
    expect(roundTripped[0].nextReviewDate).toBe(updated[0].nextReviewDate);
  });
});

// ── computeMasteryStats ───────────────────────────────────────────────────────

describe('computeMasteryStats', () => {
  it('returns zeros for empty states', () => {
    const stats = computeMasteryStats([], 10, NOW);
    expect(stats.masteryPercent).toBe(0);
    expect(stats.averageAccuracy).toBe(0);
  });

  it('computes mastery percent correctly', () => {
    const states = [
      makeSRState('a', { stage: 'mastered' }),
      makeSRState('b', { stage: 'mastered' }),
      makeSRState('c', { stage: 'learning' }),
      makeSRState('d', { stage: 'practising' }),
    ];
    expect(computeMasteryStats(states, 4, NOW).masteryPercent).toBe(50);
  });

  it('counts concepts due today', () => {
    const states = [
      makeSRState('a', { nextReviewDate: TODAY }),
      makeSRState('b', { nextReviewDate: TODAY }),
      makeSRState('c', { nextReviewDate: '2025-06-20' }),
    ];
    expect(computeMasteryStats(states, 3, NOW).conceptsDueToday).toBe(2);
  });

  it('counts overdue concepts', () => {
    const states = [
      makeSRState('a', { nextReviewDate: '2025-06-10' }),
      makeSRState('b', { nextReviewDate: '2025-06-14' }),
      makeSRState('c', { nextReviewDate: '2025-06-16' }),
    ];
    expect(computeMasteryStats(states, 3, NOW).conceptsOverdue).toBe(2);
  });

  it('computes average accuracy correctly', () => {
    const states = [
      makeSRState('a', { totalExposures: 4, totalCorrect: 3 }),
      makeSRState('b', { totalExposures: 4, totalCorrect: 1 }),
    ];
    // (3+1)/(4+4) = 50%
    expect(computeMasteryStats(states, 2, NOW).averageAccuracy).toBe(50);
  });

  it('reports all 5 stages in byStage', () => {
    const stats = computeMasteryStats([], 0, NOW);
    expect(Object.keys(stats.byStage)).toHaveLength(5);
  });
});

// ── Language coverage ─────────────────────────────────────────────────────────

describe('Language coverage — hi and ar', () => {
  it('createInitialSRState accepts hi', () => {
    const s = createInitialSRState('p1', 'concept-water', 'hi', NOW);
    expect(s.targetLanguage).toBe('hi');
  });
  it('createInitialSRState accepts ar', () => {
    const s = createInitialSRState('p1', 'concept-water', 'ar', NOW);
    expect(s.targetLanguage).toBe('ar');
  });
  it('applySessionResults works for ar target language', () => {
    const state = { ...makeSRState('water'), targetLanguage: 'ar' as const };
    const result = {
      conceptId: 'water', targetLanguage: 'ar' as const, format: 'flashcard' as const,
      qualityRank: 0 as const, timeSpentSeconds: 3, stageAtTime: 'learning' as const,
    };
    const updated = applySessionResults([result], [state], NOW);
    expect(updated[0].targetLanguage).toBe('ar');
  });
  it('buildSessionQueue works for hi target language', () => {
    const concepts = [makeConcept('water'), makeConcept('fire')];
    const result   = buildSessionQueue({
      profileId: PROFILE_ID, ageBand: '8-10', targetLanguage: 'hi',
      allSRStates: [], availableConcepts: concepts, now: NOW,
    });
    expect(result.queue.length).toBeGreaterThan(0);
  });
});

