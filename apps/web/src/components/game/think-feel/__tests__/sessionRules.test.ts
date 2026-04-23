/**
 * Think-Feel — Session Rules + Reflection Gate + Gamification tests.
 *
 * Focused unit tests for Phases 1-3 of THINK_FEEL_BUILD_PROMPT.md.
 * Companion to the existing legacy engine tests.
 */
import { describe, it, expect } from 'vitest';
import {
  SESSION_MAX_QUESTIONS,
  INITIAL_SESSION_STATE,
  isEligibleForSlot,
  pickNextQuestion,
  advanceSequenceState,
  isSessionComplete,
  evaluateReflectionGate,
  buildGateLanguage,
  captureReflectionEvent,
  GAMIFICATION_CONFIG,
} from '../engine';
import type {
  EQQuestionDimensions,
  AgeBand,
  QuestionContext,
  Perspective,
  EmotionalProximity,
  RegulationRequired,
  QuestionTrack,
  QualityRank,
} from '../types/dimensions';

// ── Test factory ────────────────────────────────────────────────────────────

interface QOpts {
  id?: string;
  subSkill?: string;
  ageBand?: AgeBand;
  context?: QuestionContext;
  perspective?: Perspective;
  emotionalProximity?: EmotionalProximity;
  regulationRequired?: RegulationRequired;
  track?: QuestionTrack;
}

function makeQuestion(opts: QOpts = {}): EQQuestionDimensions {
  return {
    id: opts.id ?? 'q-1',
    subSkill: opts.subSkill ?? 'EQ_EMPATHY',
    ageBand: opts.ageBand ?? '8-10',
    context: opts.context ?? 'classroom',
    perspective: opts.perspective ?? 'actor',
    emotionalProximity: opts.emotionalProximity ?? 'friend',
    regulationRequired: opts.regulationRequired ?? 1,
    track: opts.track ?? 'EQ',
    scenario: { text: { en: 'a', hi: 'अ', es: 'a' } },
    choices: [
      {
        id: 'c1',
        action: { en: 'choose', hi: 'चुनो', es: 'elige' },
        qualityRank: 0,
        outcome: { text: { en: 'good', hi: 'अच्छा', es: 'bien' } },
      },
    ],
  };
}

const ALL_BANDS: readonly AgeBand[] = ['3-5', '5-7', '8-10', '11-13', '14-17'];

// ── SESSION_MAX_QUESTIONS ────────────────────────────────────────────────────

describe('SESSION_MAX_QUESTIONS', () => {
  it('has all 5 age bands', () => {
    ALL_BANDS.forEach(b => expect(SESSION_MAX_QUESTIONS[b]).toBeGreaterThan(0));
  });
  it('respects AGE_COGNITIVE_PROFILES limits', () => {
    expect(SESSION_MAX_QUESTIONS['3-5']).toBe(3);
    expect(SESSION_MAX_QUESTIONS['5-7']).toBe(4);
    expect(SESSION_MAX_QUESTIONS['8-10']).toBe(5);
    expect(SESSION_MAX_QUESTIONS['11-13']).toBe(6);
    expect(SESSION_MAX_QUESTIONS['14-17']).toBe(6);
  });
});

// ── Age-band gates ──────────────────────────────────────────────────────────

describe('age-band gates', () => {
  it('blocks online context for 3-5', () => {
    const q = makeQuestion({ context: 'online', track: 'mindfulness' });
    expect(isEligibleForSlot(q, INITIAL_SESSION_STATE, '3-5')).toBe(false);
  });
  it('blocks online context for 5-7', () => {
    const q = makeQuestion({ context: 'online', track: 'mindfulness' });
    expect(isEligibleForSlot(q, INITIAL_SESSION_STATE, '5-7')).toBe(false);
  });
  it('allows online context for 8-10', () => {
    // Use slot 0 mindfulness so slot constraint is satisfied
    const q = makeQuestion({ context: 'online', track: 'mindfulness' });
    expect(isEligibleForSlot(q, INITIAL_SESSION_STATE, '8-10')).toBe(true);
  });
  it('blocks self proximity for 3-5', () => {
    const q = makeQuestion({
      emotionalProximity: 'self',
      track: 'mindfulness',
    });
    expect(isEligibleForSlot(q, INITIAL_SESSION_STATE, '3-5')).toBe(false);
  });
});

// ── Sequencing rules ────────────────────────────────────────────────────────

describe('sequencing rules', () => {
  it('Rule 5: slot 0 must be mindfulness', () => {
    const eq = makeQuestion({ track: 'EQ' });
    expect(isEligibleForSlot(eq, INITIAL_SESSION_STATE, '8-10')).toBe(false);
    const m = makeQuestion({ track: 'mindfulness' });
    expect(isEligibleForSlot(m, INITIAL_SESSION_STATE, '8-10')).toBe(true);
  });

  it('Rule 5: slot 1 must be stranger proximity', () => {
    const stateAfter1 = advanceSequenceState(
      INITIAL_SESSION_STATE,
      makeQuestion({ track: 'mindfulness', context: 'home', subSkill: 'EQ_SELF_REGULATION' }),
    );
    const stranger = makeQuestion({
      id: 'q2',
      emotionalProximity: 'stranger',
      track: 'EQ',
      context: 'classroom',
      subSkill: 'EQ_EMPATHY',
    });
    expect(isEligibleForSlot(stranger, stateAfter1, '8-10')).toBe(true);
    const friend = makeQuestion({
      id: 'q3',
      emotionalProximity: 'friend',
      track: 'EQ',
      context: 'classroom',
      subSkill: 'EQ_EMPATHY',
    });
    expect(isEligibleForSlot(friend, stateAfter1, '8-10')).toBe(false);
  });

  it('Rule 1: context never repeats back-to-back', () => {
    const state = {
      ...INITIAL_SESSION_STATE,
      questionsServed: 2,
      lastContext: 'classroom' as QuestionContext,
      lastTrack: 'EQ' as QuestionTrack,
    };
    const same = makeQuestion({ context: 'classroom', track: 'LOGICAL' });
    expect(isEligibleForSlot(same, state, '8-10')).toBe(false);
    const diff = makeQuestion({ context: 'home', track: 'LOGICAL' });
    expect(isEligibleForSlot(diff, state, '8-10')).toBe(true);
  });

  it('Rule 3: regulationRequired=3 blocked when score<3', () => {
    const state = {
      ...INITIAL_SESSION_STATE,
      questionsServed: 2,
      childRegulationScore: 2,
      lastTrack: 'EQ' as QuestionTrack,
    };
    const high = makeQuestion({ regulationRequired: 3, track: 'LOGICAL' });
    expect(isEligibleForSlot(high, state, '8-10')).toBe(false);
  });

  it('Rule 4: last 2 sub-skills excluded', () => {
    const state = {
      ...INITIAL_SESSION_STATE,
      questionsServed: 2,
      lastSubSkills: ['EQ_EMPATHY', 'EQ_ETHICS'],
      lastTrack: 'EQ' as QuestionTrack,
    };
    const blocked = makeQuestion({ subSkill: 'EQ_EMPATHY', track: 'LOGICAL' });
    expect(isEligibleForSlot(blocked, state, '8-10')).toBe(false);
    const ok = makeQuestion({ subSkill: 'EQ_RESILIENCE', track: 'LOGICAL' });
    expect(isEligibleForSlot(ok, state, '8-10')).toBe(true);
  });

  it('Rule 6: tracks alternate', () => {
    const state = {
      ...INITIAL_SESSION_STATE,
      questionsServed: 2,
      lastTrack: 'EQ' as QuestionTrack,
    };
    const sameTrack = makeQuestion({ track: 'EQ' });
    expect(isEligibleForSlot(sameTrack, state, '8-10')).toBe(false);
    const altTrack = makeQuestion({ track: 'LOGICAL' });
    expect(isEligibleForSlot(altTrack, state, '8-10')).toBe(true);
  });
});

// ── advanceSequenceState ────────────────────────────────────────────────────

describe('advanceSequenceState', () => {
  it('keeps lastSubSkills as sliding window of 2', () => {
    let s = INITIAL_SESSION_STATE;
    s = advanceSequenceState(s, makeQuestion({ subSkill: 'A' }));
    s = advanceSequenceState(s, makeQuestion({ subSkill: 'B' }));
    s = advanceSequenceState(s, makeQuestion({ subSkill: 'C' }));
    expect(s.lastSubSkills).toEqual(['B', 'C']);
  });

  it('is pure (returns new object)', () => {
    const next = advanceSequenceState(INITIAL_SESSION_STATE, makeQuestion());
    expect(next).not.toBe(INITIAL_SESSION_STATE);
    expect(INITIAL_SESSION_STATE.questionsServed).toBe(0);
  });

  it('survives JSON round-trip', () => {
    const s = advanceSequenceState(INITIAL_SESSION_STATE, makeQuestion());
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });
});

// ── pickNextQuestion + isSessionComplete ────────────────────────────────────

describe('pickNextQuestion / isSessionComplete', () => {
  it('returns null when session is complete', () => {
    const done = { ...INITIAL_SESSION_STATE, questionsServed: 3 };
    expect(isSessionComplete(done, '3-5')).toBe(true);
    expect(pickNextQuestion([makeQuestion()], done, '3-5', [])).toBeNull();
  });

  it('skips already-completed IDs', () => {
    const pool = [makeQuestion({ id: 'q1', track: 'mindfulness' })];
    expect(pickNextQuestion(pool, INITIAL_SESSION_STATE, '8-10', ['q1'])).toBeNull();
  });

  it('returns first eligible question', () => {
    const pool = [
      makeQuestion({ id: 'eq1', track: 'EQ' }),
      makeQuestion({ id: 'm1', track: 'mindfulness' }),
    ];
    const got = pickNextQuestion(pool, INITIAL_SESSION_STATE, '8-10', []);
    expect(got?.id).toBe('m1');
  });
});

// ── Reflection gate ─────────────────────────────────────────────────────────

const baseGateInput = {
  question: makeQuestion(),
  choiceId: 'c1',
  qualityRank: 0 as QualityRank,
  ageBand: '8-10' as AgeBand,
  profileId: 'p1',
  sessionId: 's1',
};

describe('reflection gate', () => {
  it('does NOT fire when qualityRank <= 1', () => {
    expect(evaluateReflectionGate({ ...baseGateInput, qualityRank: 0 }).shouldFire).toBe(false);
    expect(evaluateReflectionGate({ ...baseGateInput, qualityRank: 1 }).shouldFire).toBe(false);
  });

  it('fires when qualityRank >= 2', () => {
    expect(evaluateReflectionGate({ ...baseGateInput, qualityRank: 2 }).shouldFire).toBe(true);
    expect(evaluateReflectionGate({ ...baseGateInput, qualityRank: 3 }).shouldFire).toBe(true);
  });

  it('isInteractive true for under-7 bands', () => {
    expect(
      evaluateReflectionGate({ ...baseGateInput, ageBand: '3-5', qualityRank: 2 }).isInteractive,
    ).toBe(true);
    expect(
      evaluateReflectionGate({ ...baseGateInput, ageBand: '5-7', qualityRank: 2 }).isInteractive,
    ).toBe(true);
    expect(
      evaluateReflectionGate({ ...baseGateInput, ageBand: '8-10', qualityRank: 2 }).isInteractive,
    ).toBe(false);
  });

  it('courseTarget specifies subSkill, not just skill', () => {
    const out = evaluateReflectionGate({ ...baseGateInput, qualityRank: 3 });
    expect(out.courseTarget).not.toBeNull();
    expect(out.courseTarget!.subSkill).toBe('EQ_EMPATHY');
  });

  it('gate language has validate / reframe / invite for all bands (en+hi+es)', () => {
    ALL_BANDS.forEach(band => {
      const lang = buildGateLanguage(band, makeQuestion());
      (['validate', 'reframe', 'invite'] as const).forEach(step => {
        (['en', 'hi', 'es'] as const).forEach(loc => {
          expect(lang[step][loc]).toBeTruthy();
        });
      });
    });
  });

  it('captureReflectionEvent stamps timestamp + exit', () => {
    const ev = captureReflectionEvent({ ...baseGateInput, qualityRank: 2 }, 'micro');
    expect(ev.timestamp).toBeGreaterThan(0);
    expect(ev.exitChosen).toBe('micro');
    expect(ev.subSkillId).toBe('EQ_EMPATHY');
  });
});

// ── Gamification config ─────────────────────────────────────────────────────

describe('GAMIFICATION_CONFIG', () => {
  it('has all 5 age bands', () => {
    ALL_BANDS.forEach(b => expect(GAMIFICATION_CONFIG[b]).toBeDefined());
  });

  it('showScores is false everywhere (Commandment #4)', () => {
    Object.values(GAMIFICATION_CONFIG).forEach(c => expect(c.showScores).toBe(false));
  });

  it('minTapTargetPx is 48 everywhere', () => {
    Object.values(GAMIFICATION_CONFIG).forEach(c => expect(c.minTapTargetPx).toBe(48));
  });

  it('ttsAutoPlay true for 3-5 and 5-7', () => {
    expect(GAMIFICATION_CONFIG['3-5'].ttsAutoPlay).toBe(true);
    expect(GAMIFICATION_CONFIG['5-7'].ttsAutoPlay).toBe(true);
  });

  it('maxChoices respects AGE_COGNITIVE_PROFILES (3 for 3-5, 4 for 5-7)', () => {
    expect(GAMIFICATION_CONFIG['3-5'].maxChoices).toBe(3);
    expect(GAMIFICATION_CONFIG['5-7'].maxChoices).toBe(4);
  });
});

