import { describe, expect, it } from 'vitest';
import { getConceptCard, getConceptCardsForLevel, CONCEPT_CARDS } from '../engine/conceptIntro';
import { createLevel9Questions, getQuestionsForConcept } from '../engine/generators/level9';
import { evaluateAnswer } from '../engine/evaluator';

// ─── conceptIntro — ALL levels ───────────────────────────────────────────────

describe('conceptIntro — CONCEPT_CARDS (all levels)', () => {
  it('every level L0–L9 has at least 2 concept cards', () => {
    for (let level = 0; level <= 9; level++) {
      const cards = getConceptCardsForLevel(level);
      expect(cards.length, `Level ${level} should have ≥ 2 cards`).toBeGreaterThanOrEqual(2);
    }
  });

  it('total card count is 25 (20 new L0-L8 + 5 existing L9)', () => {
    expect(CONCEPT_CARDS.length).toBe(25);
  });

  it('all card IDs are unique across all levels', () => {
    const ids = CONCEPT_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every card has non-empty EN + HI for title, summary, analogy, demoHint', () => {
    for (const card of CONCEPT_CARDS) {
      expect(card.title.en.length, `${card.id} title.en`).toBeGreaterThan(0);
      expect(card.title.hi.length, `${card.id} title.hi`).toBeGreaterThan(0);
      expect(card.summary.en.length).toBeGreaterThan(0);
      expect(card.summary.hi.length).toBeGreaterThan(0);
      expect(card.analogy.en.length).toBeGreaterThan(0);
      expect(card.analogy.hi.length).toBeGreaterThan(0);
      expect(card.demoHint.en.length).toBeGreaterThan(0);
      expect(card.demoHint.hi.length).toBeGreaterThan(0);
    }
  });

  it('every card has at least 2 discoverPoints with EN and HI', () => {
    for (const card of CONCEPT_CARDS) {
      expect(card.discoverPoints.length, `${card.id}`).toBeGreaterThanOrEqual(2);
      for (const pt of card.discoverPoints) {
        expect(pt.en.length).toBeGreaterThan(0);
        expect(pt.hi.length).toBeGreaterThan(0);
      }
    }
  });
});

// ─── conceptIntro — Level 9 specific ─────────────────────────────────────────

describe('conceptIntro — Level 9 cards', () => {
  it('all 5 Level 9 concept cards are defined', () => {
    const cards = getConceptCardsForLevel(9);
    expect(cards).toHaveLength(5);
  });

  it('every card has a non-empty id, title (en+hi), summary, analogy, and demoHint', () => {
    for (const card of CONCEPT_CARDS) {
      expect(card.id.length).toBeGreaterThan(0);
      expect(card.title.en.length).toBeGreaterThan(0);
      expect(card.title.hi.length).toBeGreaterThan(0);
      expect(card.summary.en.length).toBeGreaterThan(0);
      expect(card.analogy.en.length).toBeGreaterThan(0);
      expect(card.demoHint.en.length).toBeGreaterThan(0);
    }
  });

  it('every card has at least 2 discoverPoints with EN and HI', () => {
    for (const card of CONCEPT_CARDS) {
      expect(card.discoverPoints.length).toBeGreaterThanOrEqual(2);
      for (const pt of card.discoverPoints) {
        expect(pt.en.length).toBeGreaterThan(0);
        expect(pt.hi.length).toBeGreaterThan(0);
      }
    }
  });

  it('getConceptCard returns the correct card by ID', () => {
    const card = getConceptCard('L9-C1-second-hand-identity');
    expect(card).not.toBeNull();
    expect(card?.skillTag).toBe('seconds-read-advanced');
    expect(card?.level).toBe(9);
  });

  it('getConceptCard returns null for unknown ID', () => {
    expect(getConceptCard('UNKNOWN')).toBeNull();
  });

  it('concept card IDs are unique', () => {
    const ids = CONCEPT_CARDS.map((c) => c.id);
    const unique = new Set(ids);
    expect(unique.size).toBe(ids.length);
  });
});

// ─── level9 questions ────────────────────────────────────────────────────────

describe('level9 generator — structure', () => {
  const all = createLevel9Questions();

  it('returns at least 14 questions', () => {
    expect(all.length).toBeGreaterThanOrEqual(14);
  });

  it('all questions are level 9', () => {
    for (const q of all) {
      expect(q.level).toBe(9);
    }
  });

  it('all questions have unique IDs', () => {
    const ids = all.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all questions have EN + HI prompts', () => {
    for (const q of all) {
      expect(q.localizedPrompt.en.length).toBeGreaterThan(0);
      expect(q.localizedPrompt.hi.length).toBeGreaterThan(0);
    }
  });

  it('all questions use seconds-read-advanced or seconds-elapsed skill tags', () => {
    for (const q of all) {
      expect(['seconds-read-advanced', 'seconds-elapsed']).toContain(q.skillTag);
    }
  });

  it('MCQ questions have at least 2 options with exactly 1 correct', () => {
    const mcq = all.filter((q) => q.interactionType === 'MCQ');
    for (const q of mcq) {
      expect(q.options).toBeDefined();
      const correct = q.options!.filter((o) => o.isCorrect);
      expect(correct.length).toBe(1);
      expect(q.options!.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('DRAG_CLOCK questions have checkSecond or checkMinute set', () => {
    const drag = all.filter((q) => q.interactionType === 'DRAG_CLOCK');
    for (const q of drag) {
      expect(q.evaluationConfig.checkSecond || q.evaluationConfig.checkMinute).toBe(true);
    }
  });
});

// ─── getQuestionsForConcept ───────────────────────────────────────────────────

describe('level9 — getQuestionsForConcept', () => {
  const CONCEPT_IDS = [
    'L9-C1-second-hand-identity',
    'L9-C2-second-marks',
    'L9-C3-read-exact-seconds',
    'L9-C4-elapsed-seconds',
    'L9-C5-full-time-reading',
  ];

  it('each concept ID returns a non-empty question pool', () => {
    for (const id of CONCEPT_IDS) {
      const pool = getQuestionsForConcept(id);
      expect(pool.length).toBeGreaterThan(0);
    }
  });

  it('unknown concept ID returns empty array (no crash)', () => {
    expect(getQuestionsForConcept('UNKNOWN')).toEqual([]);
  });
});

// ─── evaluator integration — second evaluation ───────────────────────────────

describe('level9 evaluator — second-hand evaluation', () => {
  it('correct seconds (within ±2) evaluates as correct', () => {
    const drag = createLevel9Questions().find(
      (q) => q.interactionType === 'DRAG_CLOCK' && q.evaluationConfig.checkSecond,
    );
    if (!drag || !drag.canonicalTime) return;

    const result = evaluateAnswer(drag, {
      type: 'time',
      value: { ...drag.canonicalTime, seconds: drag.canonicalTime.seconds + 1 }, // 1 sec off
    });
    expect(result.secondCorrect).toBe(true);
  });

  it('wrong seconds (more than ±2) evaluates as incorrect with second error subtype', () => {
    const drag = createLevel9Questions().find(
      (q) => q.interactionType === 'DRAG_CLOCK' && q.evaluationConfig.checkSecond,
    );
    if (!drag || !drag.canonicalTime) return;

    // 10 seconds off — should fail
    const result = evaluateAnswer(drag, {
      type: 'time',
      value: { ...drag.canonicalTime, seconds: (drag.canonicalTime.seconds + 10) % 60 },
    });
    expect(result.secondCorrect).toBe(false);
    expect(result.correct).toBe(false);
    expect(['second_off_by_5', 'second_off_by_1', 'second_hand_confusion']).toContain(result.errorSubType);
  });

  it('classifies 5-second boundary error as second_off_by_5', () => {
    const drag = createLevel9Questions().find(
      (q) =>
        q.interactionType === 'DRAG_CLOCK' &&
        q.evaluationConfig.checkSecond &&
        q.canonicalTime?.seconds === 20,
    );
    if (!drag || !drag.canonicalTime) return;

    // Off by 5 seconds
    const result = evaluateAnswer(drag, {
      type: 'time',
      value: { ...drag.canonicalTime, seconds: 15 },
    });
    expect(result.errorSubType).toBe('second_off_by_5');
  });

  it('supportMessage for second-only error shows secondWrong message', () => {
    const drag = createLevel9Questions().find(
      (q) => q.interactionType === 'DRAG_CLOCK' && q.evaluationConfig.checkSecond,
    );
    if (!drag || !drag.canonicalTime) return;

    const result = evaluateAnswer(drag, {
      type: 'time',
      value: { ...drag.canonicalTime, seconds: (drag.canonicalTime.seconds + 10) % 60 },
    });
    expect(result.supportMessage.en).toContain('second hand');
  });
});

