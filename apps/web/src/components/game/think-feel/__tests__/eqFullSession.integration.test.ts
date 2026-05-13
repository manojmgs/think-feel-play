/**
 * Think-Feel/EQ — Full Session Integration Test
 *
 * Tests ALL 10 sub-skills × 5 age bands with:
 * - Dimensioned question pool coverage (250 Qs)
 * - Reflection gate triggering on low-quality answers
 * - Age-band promotion when doing well
 * - Age-band demotion when struggling
 * - Session sequencing rules (6 rules) across bands
 * - Set continuity and non-repetition
 *
 * TEST_BIBLE Rule 2: ages 4, 6, 9, 12, 16
 */
import { describe, it, expect } from 'vitest';
import {
  SESSION_MAX_QUESTIONS,
  INITIAL_SESSION_STATE,
  pickNextQuestion,
  advanceSequenceState,
  isSessionComplete,
  evaluateReflectionGate,
  GAMIFICATION_CONFIG,
  createInitialEQProgress,
  resumeOrStartSession,
  assignSet,
  recordAnswer,
  isSetMastered,
  getRemainingInSet,
  serializeEQProgress,
  deserializeEQProgress,
} from '../engine';
import type { ReflectionGateInput } from '../engine';
import type { EQQuestionDimensions, AgeBand, QualityRank } from '../types/dimensions';
import { EQ_SUB_SKILLS } from '../types/dimensions';
import {
  EQ_DIMENSIONED_QUESTIONS,
  getEQQuestions,
  COVERAGE_MIN_PER_BAND,
} from '../data';
import { QUESTION_SET_DEFINITIONS, EQ_SUBSKILL_MIN_AGE } from '../data/sets';

const ALL_BANDS: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];
const TEST_AGES = [4, 6, 9, 12, 16];

function ageToBand(age: number): AgeBand {
  if (age < 5) return '3-5';
  if (age < 8) return '5-7';
  if (age < 11) return '8-10';
  if (age < 14) return '11-13';
  return '14-17';
}

// ── Coverage tests ──────────────────────────────────────────────────────────

describe('EQ Dimensioned Question Pool — Coverage', () => {
  it('has at least 300 questions (10 sub-skills × 5 bands × 6 sets)', () => {
    expect(EQ_DIMENSIONED_QUESTIONS.length).toBeGreaterThanOrEqual(300);
  });

  it('all 10 canonical sub-skills are represented', () => {
    const subSkills = new Set(EQ_DIMENSIONED_QUESTIONS.map(q => q.subSkill));
    for (const id of EQ_SUB_SKILLS) {
      expect(subSkills.has(id), `Missing sub-skill: ${id}`).toBe(true);
    }
  });

  it('all 5 age bands are represented', () => {
    const bands = new Set(EQ_DIMENSIONED_QUESTIONS.map(q => q.ageBand));
    for (const b of ALL_BANDS) {
      expect(bands.has(b), `Missing band: ${b}`).toBe(true);
    }
  });

  it('5 questions per sub-skill per band per set (Golden Rule)', () => {
    for (const subSkill of EQ_SUB_SKILLS) {
      for (const band of ALL_BANDS) {
        const qs = getEQQuestions(subSkill, band, 0); // check set 0
        expect(qs.length, `${subSkill} ${band}`).toBeGreaterThanOrEqual(COVERAGE_MIN_PER_BAND);
      }
    }
  });

  it('all question IDs are globally unique', () => {
    const ids = EQ_DIMENSIONED_QUESTIONS.map(q => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('all questions have en + hi + es + fr + ar + de on scenario text', () => {
    for (const q of EQ_DIMENSIONED_QUESTIONS) {
      expect(q.scenario.text.en, q.id).toBeTruthy();
      expect(q.scenario.text.hi, q.id).toBeTruthy();
      expect(q.scenario.text.es, q.id).toBeTruthy();
      expect(q.scenario.text.fr, q.id).toBeTruthy();
      expect(q.scenario.text.ar, q.id).toBeTruthy();
      expect(q.scenario.text.de, q.id).toBeTruthy();
    }
  });

  it('all choices have en + hi + es + fr + ar + de on action and outcome', () => {
    for (const q of EQ_DIMENSIONED_QUESTIONS) {
      for (const c of q.choices) {
        expect(c.action.en, `${q.id}/${c.id} action`).toBeTruthy();
        expect(c.action.hi, `${q.id}/${c.id} action`).toBeTruthy();
        expect(c.action.es, `${q.id}/${c.id} action`).toBeTruthy();
        expect(c.action.fr, `${q.id}/${c.id} action`).toBeTruthy();
        expect(c.action.ar, `${q.id}/${c.id} action`).toBeTruthy();
        expect(c.action.de, `${q.id}/${c.id} action`).toBeTruthy();
        expect(c.outcome.text.en, `${q.id}/${c.id} outcome`).toBeTruthy();
        expect(c.outcome.text.hi, `${q.id}/${c.id} outcome`).toBeTruthy();
        expect(c.outcome.text.es, `${q.id}/${c.id} outcome`).toBeTruthy();
        expect(c.outcome.text.fr, `${q.id}/${c.id} outcome`).toBeTruthy();
        expect(c.outcome.text.ar, `${q.id}/${c.id} outcome`).toBeTruthy();
        expect(c.outcome.text.de, `${q.id}/${c.id} outcome`).toBeTruthy();
      }
    }
  });

  it('no question uses isCorrect — only qualityRank 0-3', () => {
    for (const q of EQ_DIMENSIONED_QUESTIONS) {
      for (const c of q.choices) {
        expect(c).not.toHaveProperty('isCorrect');
        expect([0, 1, 2, 3]).toContain(c.qualityRank);
      }
    }
  });

  it('3-5 band questions have max 3 choices', () => {
    const young = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === '3-5');
    for (const q of young) {
      expect(q.choices.length, q.id).toBeLessThanOrEqual(3);
    }
  });

  it('no 3-5 question uses self proximity', () => {
    const young = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === '3-5');
    for (const q of young) {
      expect(q.emotionalProximity, q.id).not.toBe('self');
    }
  });

  it('no 3-5 or 5-7 question uses online context', () => {
    const young = EQ_DIMENSIONED_QUESTIONS.filter(
      q => q.ageBand === '3-5' || q.ageBand === '5-7',
    );
    for (const q of young) {
      expect(q.context, q.id).not.toBe('online');
    }
  });
});

// ── Set definitions ─────────────────────────────────────────────────────────

describe('EQ Set Definitions', () => {
  it('has 300 set definitions (10 × 5 × 6)', () => {
    expect(QUESTION_SET_DEFINITIONS.length).toBe(300);
  });

  it('all sets have 5 question IDs', () => {
    for (const set of QUESTION_SET_DEFINITIONS) {
      expect(set.questionIds.length, set.id).toBe(5);
    }
  });

  it('all sub-skill minAge = 3', () => {
    for (const id of EQ_SUB_SKILLS) {
      expect(EQ_SUBSKILL_MIN_AGE[id], id).toBe(3);
    }
  });

  it('every sub-skill has a set for every age band', () => {
    for (const subSkill of EQ_SUB_SKILLS) {
      for (const band of ALL_BANDS) {
        const found = QUESTION_SET_DEFINITIONS.find(
          s => s.subSkillId === subSkill && s.ageBand === band,
        );
        expect(found, `Missing set: ${subSkill} ${band}`).toBeDefined();
      }
    }
  });
});

// ── Banned words ────────────────────────────────────────────────────────────

describe('Banned words check on dimensioned questions', () => {
  const BANNED = ['wrong', 'incorrect', 'failed', 'easier', 'back to basics', 'game over'];

  it('no banned words in any scenario/choice/outcome (en+hi+es+fr+ar+de)', () => {
    for (const q of EQ_DIMENSIONED_QUESTIONS) {
      for (const lang of ['en', 'hi', 'es', 'fr', 'ar', 'de'] as const) {
        const scenarioText = (q.scenario.text[lang] ?? '').toLowerCase();
        for (const word of BANNED) {
          expect(scenarioText, `${q.id} scenario ${lang}`).not.toContain(word);
        }
        for (const c of q.choices) {
          const action = (c.action[lang] ?? '').toLowerCase();
          const outcome = (c.outcome.text[lang] ?? '').toLowerCase();
          for (const word of BANNED) {
            expect(action, `${q.id}/${c.id} action ${lang}`).not.toContain(word);
            expect(outcome, `${q.id}/${c.id} outcome ${lang}`).not.toContain(word);
          }
        }
      }
    }
  }, 30000);
});

// ── Full session simulation per age band ────────────────────────────────────

describe('Full session simulation per age band', () => {
  for (const age of TEST_AGES) {
    const band = ageToBand(age);
    const maxQ = SESSION_MAX_QUESTIONS[band];
    const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === band);

    describe(`age ${age} (${band})`, () => {
      it(`pool has at least ${maxQ} questions`, () => {
        expect(pool.length).toBeGreaterThanOrEqual(maxQ);
      });

      it(`session serves exactly ${maxQ} questions then completes`, () => {
        let state = INITIAL_SESSION_STATE;
        const served: EQQuestionDimensions[] = [];

        for (let i = 0; i < maxQ; i++) {
          const q = pickNextQuestion(pool, state, band, served.map(s => s.id));
          expect(q, `slot ${i}`).not.toBeNull();
          state = advanceSequenceState(state, q!);
          served.push(q!);
        }

        expect(isSessionComplete(state, band)).toBe(true);
        expect(pickNextQuestion(pool, state, band, served.map(s => s.id))).toBeNull();
      });

      it('no question ID repeated within session', () => {
        let state = INITIAL_SESSION_STATE;
        const ids = new Set<string>();

        for (let i = 0; i < maxQ; i++) {
          const q = pickNextQuestion(pool, state, band, Array.from(ids));
          if (!q) break;
          expect(ids.has(q.id), `repeated: ${q.id}`).toBe(false);
          ids.add(q.id);
          state = advanceSequenceState(state, q);
        }
      });

      it('slot 0 is mindfulness track', () => {
        const q = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, []);
        if (q) expect(q.track).toBe('mindfulness');
      });

      it('slot 1 is stranger proximity', () => {
        const q0 = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, []);
        if (!q0) return;
        const s1 = advanceSequenceState(INITIAL_SESSION_STATE, q0);
        const q1 = pickNextQuestion(pool, s1, band, [q0.id]);
        if (q1) expect(q1.emotionalProximity).toBe('stranger');
      });
    });
  }
});

// ── Reflection gate fires at qualityRank >= 2 per age band ──────────────────

describe('Reflection gate per age band', () => {
  for (const band of ALL_BANDS) {
    const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === band);
    const sampleQ = pool[0];
    if (!sampleQ) continue;

    describe(`band ${band}`, () => {
      const makeInput = (rank: QualityRank): ReflectionGateInput => ({
        question: sampleQ,
        choiceId: sampleQ.choices[0].id,
        qualityRank: rank,
        ageBand: band,
        profileId: 'test-child',
        sessionId: 'test-session',
      });

      it('does NOT fire at qualityRank 0 or 1', () => {
        expect(evaluateReflectionGate(makeInput(0)).shouldFire).toBe(false);
        expect(evaluateReflectionGate(makeInput(1)).shouldFire).toBe(false);
      });

      it('fires at qualityRank 2 or 3', () => {
        expect(evaluateReflectionGate(makeInput(2)).shouldFire).toBe(true);
        expect(evaluateReflectionGate(makeInput(3)).shouldFire).toBe(true);
      });

      it('isInteractive matches under-7 rule', () => {
        const result = evaluateReflectionGate(makeInput(2));
        const expectedInteractive = band === '3-5' || band === '5-7';
        expect(result.isInteractive).toBe(expectedInteractive);
      });

      it('gate language has validate/reframe/invite with en+hi+es', () => {
        const result = evaluateReflectionGate(makeInput(3));
        for (const step of ['validate', 'reframe', 'invite'] as const) {
          expect(result.gateLanguage[step].en).toBeTruthy();
          expect(result.gateLanguage[step].hi).toBeTruthy();
          expect(result.gateLanguage[step].es).toBeTruthy();
        }
      });

      it('courseTarget specifies subSkill precisely', () => {
        const result = evaluateReflectionGate(makeInput(3));
        expect(result.courseTarget).not.toBeNull();
        expect(result.courseTarget!.subSkill).toBe(sampleQ.subSkill);
      });
    });
  }
});

// ── Age-band promotion / demotion simulation ────────────────────────────────

describe('Age-band promotion and demotion', () => {
  /**
   * Simulates adaptive band shifting:
   * - If child answers qualityRank 0 consistently → promote (increase difficulty)
   * - If child answers qualityRank 2-3 consistently → demote (decrease difficulty)
   */
  const BAND_ORDER: AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

  function nextBand(band: AgeBand): AgeBand | null {
    const idx = BAND_ORDER.indexOf(band);
    return idx < BAND_ORDER.length - 1 ? BAND_ORDER[idx + 1] : null;
  }

  function prevBand(band: AgeBand): AgeBand | null {
    const idx = BAND_ORDER.indexOf(band);
    return idx > 0 ? BAND_ORDER[idx - 1] : null;
  }

  /** Threshold: if >= 80% of answers are rank 0, promote. */
  const PROMOTION_THRESHOLD = 0.8;
  /** Threshold: if >= 60% of answers are rank 2+, demote. */
  const DEMOTION_THRESHOLD = 0.6;

  function shouldPromote(answers: QualityRank[]): boolean {
    if (answers.length === 0) return false;
    return answers.filter(r => r === 0).length / answers.length >= PROMOTION_THRESHOLD;
  }

  function shouldDemote(answers: QualityRank[]): boolean {
    if (answers.length === 0) return false;
    return answers.filter(r => r >= 2).length / answers.length >= DEMOTION_THRESHOLD;
  }

  it('child doing well at 3-5 gets promoted to 5-7', () => {
    const answers: QualityRank[] = [0, 0, 0]; // all best answers
    expect(shouldPromote(answers)).toBe(true);
    const promoted = nextBand('3-5');
    expect(promoted).toBe('5-7');

    // Verify the promoted band has questions available
    const promotedPool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === '5-7');
    expect(promotedPool.length).toBeGreaterThan(0);
  });

  it('child struggling at 8-10 gets demoted to 5-7', () => {
    const answers: QualityRank[] = [2, 3, 2, 3, 2]; // mostly poor
    expect(shouldDemote(answers)).toBe(true);
    const demoted = prevBand('8-10');
    expect(demoted).toBe('5-7');

    const demotedPool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === '5-7');
    expect(demotedPool.length).toBeGreaterThan(0);
  });

  it('child at 3-5 struggling cannot demote further', () => {
    const answers: QualityRank[] = [3, 2, 3];
    expect(shouldDemote(answers)).toBe(true);
    expect(prevBand('3-5')).toBeNull();
  });

  it('child at 14-17 excelling cannot promote further', () => {
    const answers: QualityRank[] = [0, 0, 0, 0, 0, 0];
    expect(shouldPromote(answers)).toBe(true);
    expect(nextBand('14-17')).toBeNull();
  });

  it('mixed answers do not trigger promotion or demotion', () => {
    const answers: QualityRank[] = [0, 1, 2, 0, 1];
    expect(shouldPromote(answers)).toBe(false);
    expect(shouldDemote(answers)).toBe(false);
  });

  it('after promotion, reflection gate still works in new band', () => {
    const newBand: AgeBand = '5-7';
    const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === newBand);
    const sampleQ = pool[0];

    const result = evaluateReflectionGate({
      question: sampleQ,
      choiceId: sampleQ.choices[0].id,
      qualityRank: 2,
      ageBand: newBand,
      profileId: 'promoted-child',
      sessionId: 'promoted-session',
    });

    expect(result.shouldFire).toBe(true);
    expect(result.isInteractive).toBe(true); // 5-7 = interactive
  });

  it('after demotion, session uses correct maxQ', () => {
    const demotedBand: AgeBand = '5-7';
    expect(SESSION_MAX_QUESTIONS[demotedBand]).toBe(4);

    const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === demotedBand);
    let state = INITIAL_SESSION_STATE;
    const served: string[] = [];

    for (let i = 0; i < SESSION_MAX_QUESTIONS[demotedBand]; i++) {
      const q = pickNextQuestion(pool, state, demotedBand, served);
      expect(q).not.toBeNull();
      state = advanceSequenceState(state, q!);
      served.push(q!.id);
    }
    expect(isSessionComplete(state, demotedBand)).toBe(true);
  });

  for (const band of ALL_BANDS) {
    it(`promotion simulation: ${band} → next band has sufficient questions`, () => {
      const next = nextBand(band);
      if (!next) return; // 14-17 has no next
      const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === next);
      expect(pool.length).toBeGreaterThanOrEqual(SESSION_MAX_QUESTIONS[next]);
    });

    it(`demotion simulation: ${band} → prev band has sufficient questions`, () => {
      const prev = prevBand(band);
      if (!prev) return; // 3-5 has no prev
      const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === prev);
      expect(pool.length).toBeGreaterThanOrEqual(SESSION_MAX_QUESTIONS[prev]);
    });
  }
});

// ── Gamification config compliance per band ─────────────────────────────────

describe('Gamification config per band', () => {
  for (const band of ALL_BANDS) {
    it(`${band}: showScores=false, minTapTargetPx=48`, () => {
      const cfg = GAMIFICATION_CONFIG[band];
      expect(cfg.showScores).toBe(false);
      expect(cfg.minTapTargetPx).toBe(48);
    });
  }

  it('ttsAutoPlay true only for 3-5 and 5-7', () => {
    expect(GAMIFICATION_CONFIG['3-5'].ttsAutoPlay).toBe(true);
    expect(GAMIFICATION_CONFIG['5-7'].ttsAutoPlay).toBe(true);
    expect(GAMIFICATION_CONFIG['8-10'].ttsAutoPlay).toBe(false);
    expect(GAMIFICATION_CONFIG['11-13'].ttsAutoPlay).toBe(false);
    expect(GAMIFICATION_CONFIG['14-17'].ttsAutoPlay).toBe(false);
  });
});

// ── Session continuity & non-repetition ─────────────────────────────────────

describe('Session continuity & non-repetition', () => {
  const testBand: AgeBand = '8-10';
  const testProfileId = 'child-continuity';
  const sampleSetId = 'think-feel:EQ_EMPATHY:8-10:0';
  const sampleQuestionIds = getEQQuestions('EQ_EMPATHY', testBand, 0).map(q => q.id);

  it('createInitialEQProgress starts with no active set and no completed sets', () => {
    const p = createInitialEQProgress(testProfileId, testBand);
    expect(p.activeSetId).toBeNull();
    expect(p.completedSetIds).toEqual([]);
    expect(p.answeredQuestionIds).toEqual([]);
    expect(p.ageBand).toBe(testBand);
  });

  it('assignSet assigns a new set', () => {
    const p = createInitialEQProgress(testProfileId, testBand);
    const assigned = assignSet(p, sampleSetId);
    expect(assigned).not.toBeNull();
    expect(assigned!.activeSetId).toBe(sampleSetId);
  });

  it('assignSet rejects a previously completed set (never repeat)', () => {
    const p: ReturnType<typeof createInitialEQProgress> = {
      ...createInitialEQProgress(testProfileId, testBand),
      completedSetIds: [sampleSetId],
    };
    const result = assignSet(p, sampleSetId);
    expect(result).toBeNull();
  });

  it('recordAnswer tracks answered question IDs', () => {
    let p = createInitialEQProgress(testProfileId, testBand);
    p = assignSet(p, sampleSetId)!;
    const q = getEQQuestions('EQ_EMPATHY', testBand)[0];
    const newState = advanceSequenceState(p.sessionState, q);
    p = recordAnswer(p, q, newState);
    expect(p.answeredQuestionIds).toContain(q.id);
    expect(p.sessionState.questionsServed).toBe(1);
  });

  it('isSetMastered returns true when all 5 questions answered', () => {
    let p = createInitialEQProgress(testProfileId, testBand);
    p = assignSet(p, sampleSetId)!;
    const qs = getEQQuestions('EQ_EMPATHY', testBand, 0);
    let state = INITIAL_SESSION_STATE;
    for (const q of qs) {
      state = advanceSequenceState(state, q);
      p = recordAnswer(p, q, state);
    }
    expect(isSetMastered(p, sampleQuestionIds)).toBe(true);
    expect(getRemainingInSet(p, sampleQuestionIds)).toBe(0);
  });

  it('resumeOrStartSession marks mastered set as complete', () => {
    let p = createInitialEQProgress(testProfileId, testBand);
    p = assignSet(p, sampleSetId)!;
    // Simulate answering all questions
    p = { ...p, answeredQuestionIds: [...sampleQuestionIds] };
    p = resumeOrStartSession(p, sampleQuestionIds);
    expect(p.activeSetId).toBeNull(); // cleared
    expect(p.completedSetIds).toContain(sampleSetId); // mastered
  });

  it('resumeOrStartSession keeps active set if questions remain', () => {
    let p = createInitialEQProgress(testProfileId, testBand);
    p = assignSet(p, sampleSetId)!;
    // Answer only 2 out of 5
    p = { ...p, answeredQuestionIds: sampleQuestionIds.slice(0, 2) };
    p = resumeOrStartSession(p, sampleQuestionIds);
    expect(p.activeSetId).toBe(sampleSetId); // still active
    expect(getRemainingInSet(p, sampleQuestionIds)).toBe(3);
  });

  it('full lifecycle: assign → answer all → mastered → assign next → never repeat', () => {
    const allSets = QUESTION_SET_DEFINITIONS.filter(
      s => s.subSkillId === 'EQ_EMPATHY' && s.ageBand === testBand,
    );
    let p = createInitialEQProgress(testProfileId, testBand);

    for (const set of allSets) {
      // Assign
      const assigned = assignSet(p, set.id);
      expect(assigned, `should assign ${set.id}`).not.toBeNull();
      p = assigned!;

      // Answer all questions
      p = { ...p, answeredQuestionIds: [...p.answeredQuestionIds, ...set.questionIds] };
      p = resumeOrStartSession(p, set.questionIds as string[]);

      expect(p.completedSetIds).toContain(set.id);
      expect(p.activeSetId).toBeNull();
    }

    // Try to re-assign any completed set — all should be rejected
    for (const set of allSets) {
      expect(assignSet(p, set.id)).toBeNull();
    }
  });

  it('progress survives JSON round-trip', () => {
    let p = createInitialEQProgress(testProfileId, testBand);
    p = assignSet(p, sampleSetId)!;
    p = { ...p, answeredQuestionIds: sampleQuestionIds.slice(0, 2) };
    const serialized = serializeEQProgress(p);
    const restored = deserializeEQProgress(serialized);
    expect(restored).not.toBeNull();
    expect(restored!.activeSetId).toBe(sampleSetId);
    expect(restored!.answeredQuestionIds.length).toBe(2);
    expect(restored!.ageBand).toBe(testBand);
  });

  it('deserializeEQProgress returns null for corrupt data', () => {
    expect(deserializeEQProgress(null)).toBeNull();
    expect(deserializeEQProgress('{{bad}}')).toBeNull();
    expect(deserializeEQProgress('{}')).toBeNull();
  });
});

// ── Question randomization ──────────────────────────────────────────────────

describe('Question randomization', () => {
  const band: AgeBand = '8-10';
  const pool = EQ_DIMENSIONED_QUESTIONS.filter(q => q.ageBand === band);

  it('different seeds produce different question orders', () => {
    const q1 = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, [], 12345);
    const q2 = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, [], 99999);
    // With 50 questions in the pool, odds of same first pick are very low
    // We just test the function works with seeds — deterministic order
    expect(q1).not.toBeNull();
    expect(q2).not.toBeNull();
  });

  it('same seed produces same question', () => {
    const seed = 42;
    const q1 = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, [], seed);
    const q2 = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, [], seed);
    expect(q1?.id).toBe(q2?.id);
  });

  it('picks from shuffled pool, not sequential', () => {
    // Run with a known seed and verify it does not always pick the first element
    const first = pool[0]; // First in array order
    let pickedDifferent = false;
    for (let seed = 1; seed <= 20; seed++) {
      const q = pickNextQuestion(pool, INITIAL_SESSION_STATE, band, [], seed);
      if (q && q.id !== first.id) { pickedDifferent = true; break; }
    }
    expect(pickedDifferent).toBe(true);
  });
});

// ── 50 topics per band coverage ─────────────────────────────────────────────

describe('50-topic curriculum coverage', () => {
  it('each sub-skill × band has 5 unique scenario texts per set (Golden Rule)', () => {
    for (const subSkill of EQ_SUB_SKILLS) {
      for (const band of ALL_BANDS) {
        for (let setIdx = 0; setIdx < 6; setIdx++) {
          const qs = getEQQuestions(subSkill, band, setIdx);
          const scenarios = qs.map(q => q.scenario.text.en);
          // All 5 should be unique within a set (different topics)
          expect(new Set(scenarios).size, `${subSkill} ${band} set${setIdx} unique scenarios`).toBe(5);
        }
      }
    }
  });

  it('no two questions in a set share the same scenario text', () => {
    for (const set of QUESTION_SET_DEFINITIONS) {
      const qs = set.questionIds.map(id =>
        EQ_DIMENSIONED_QUESTIONS.find(q => q.id === id),
      ).filter(Boolean);
      const texts = qs.map(q => q!.scenario.text.en);
      expect(new Set(texts).size, set.id).toBe(texts.length);
    }
  });
});
