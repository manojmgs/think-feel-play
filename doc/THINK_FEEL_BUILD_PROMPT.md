# Think-Feel (EQ) Module Build Prompt
## Complete Implementation: Dimensions → Session Rules → Reflection Gate → Gamification → Tests
**Version:** 2.0 — April 2026  
**Scope:** One-shot implementation of all 4 phases + 6 mandatory test files

---

## ⚠️ READ BEFORE WRITING A SINGLE LINE

This is a **pnpm monorepo**. All architecture decisions are already made.
**Read these files first — do not invent alternatives:**

| What you need | File to read |
|---------------|-------------|
| Engineering law | `doc/ARCHITECT.md` (v4.0) |
| Module development law | `.github/MODULE_BIBLE.md` |
| Pedagogy rules | `doc/PEDAGOGY_REFERENCE.md` |
| Age cognitive limits | `doc/AGE_COGNITIVE_PROFILES.md` |
| Test rules | `.github/TEST_BIBLE.md` |
| **Think-Feel functional + technical spec** | `doc/modules/THINK_FEEL_MODULE.md` ← START HERE for EQ |
| EQ canonical sub-skill taxonomy | `doc/skill-taxonomy.master.json` (EQ section) |
| EQ 50-topic curriculum map | `doc/modules/THINK_FEEL_MODULE.md` §10 |
| Existing EQ types | `apps/web/src/components/game/think-feel/types/core.ts` |
| Existing EQ engine | `apps/web/src/components/game/think-feel/engine/ageBand.ts` |
| Existing EQ sets | `apps/web/src/components/game/think-feel/data/sets/index.ts` |
| Session types | `packages/pedagogy/src/session-engine/types.ts` |
| Adaptive engine | `packages/pedagogy/src/adaptive-engine/AdaptiveEngine.ts` |
| Age-band advisor | `packages/pedagogy/src/strategies/AgeBandAdvisor.ts` |
| Set progression | `packages/pedagogy/src/question-set/QuestionSetSelector.ts` |
| Set types | `packages/pedagogy/src/question-set/types.ts` |
| Rule engine types | `packages/pedagogy/src/types/ruleEngine.ts` |
| Reference module | `apps/web/src/components/game/clock-master/` |

---

## Canonical EQ Sub-Skill IDs (ALL minAge = 3 — DO NOT CHANGE)

```typescript
// These are the ONLY valid EQ sub-skill IDs.
// All start at age 3. Source: doc/skill-taxonomy.master.json
// NEVER use legacy IDs: EQ_EMOTION_RECOGNITION, EQ_COMMUNICATION,
// EQ_PROBLEM_SOLVING, EQ_SOCIAL_AWARENESS, EQ_PERSPECTIVE_TAKING
const EQ_SUB_SKILLS = [
  'EQ_EMOTION_AWARENESS',    // feelings recognition, emotion expression, vocabulary
  'EQ_SELF_AWARENESS',       // gentle self-talk, confidence, identity, self-worth
  'EQ_EMOTION_UNDERSTANDING',// cause-effect of feelings, mixed feelings, triggers
  'EQ_SELF_REGULATION',      // calm-down, patience, impulse control, stress regulation
  'EQ_EMPATHY',              // kindness, inclusion, perspective-taking, digital kindness
  'EQ_SOCIAL_SKILLS',        // sharing, turn-taking, gratitude, peer pressure, leadership
  'EQ_CONFLICT_RESOLUTION',  // apology, repair, mediation, negotiation
  'EQ_RELATIONSHIPS',        // friendship, boundaries, trust, consent, romantic (14-17)
  'EQ_ETHICS',               // fairness, responsibility, honesty, values, advocacy
  'EQ_RESILIENCE',           // mistakes & repair, growth mindset, help-seeking, mental health
] as const;
```

**50-topic → sub-skill map:** See `doc/modules/THINK_FEEL_MODULE.md` §10 for which topic belongs to which sub-skill at each age band.

---

## Mandatory Conventions (Non-Negotiable)

### Age Bands — string literals only, never enums
```typescript
type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
// Use existing helper — DO NOT create getAgeBand() or new enums:
import { resolveAgeBand } from '@pequemente/pedagogy/question-set';
// resolveAgeBand(3) → '3-5', resolveAgeBand(8) → '8-10'
```

### Session Max Questions — use constants, never hardcode
```typescript
const SESSION_MAX_QUESTIONS: Record<AgeBand, number> = {
  '3-5': 3, '5-7': 4, '8-10': 5, '11-13': 6, '14-17': 6,
};
```

### qualityRank — NEVER `isCorrect`
```typescript
// BANNED: isCorrect: boolean
// REQUIRED: qualityRank: 0 | 1 | 2 | 3  (0 = most empathic/helpful, 3 = least)
```

### LocalizedString — en + hi + es ALL REQUIRED
```typescript
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
// Every user-facing text field: { en: '...', hi: '...', es: '...' }
// Missing hi or es = compliance failure = DO NOT SHIP
```

### Difficulty levels — use existing type
```typescript
import type { DifficultyLevel } from '@pequemente/pedagogy/types/ruleEngine';
// 'easy' | 'medium' | 'hard' | 'expert'
```

---

## Build Order (strictly sequential — compile after each phase)

```
Phase 0: dimensions.ts        → types only, no logic
Phase 1: sessionRules.ts      → pure functions, no I/O
Phase 2: reflectionGate.ts    → pure functions, no I/O
Phase 3: gamificationConfig.ts → pure data constants
Phase 4: 6 test files         → compliance tests FIRST (P0)
```

Zero TypeScript errors required before moving to the next phase.

---

## Phase 0 — Question Dimension Types

**File:** `apps/web/src/components/game/think-feel/types/dimensions.ts`

```typescript
/**
 * Think-Feel Question Dimensions
 *
 * Session-sequencing metadata added to every EQ question.
 * These types are module-local — they do NOT replace anything in
 * @pequemente/pedagogy or @pequemente/shared.
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §3 (question schema)
 * @see doc/PEDAGOGY_REFERENCE.md §EQ Session Rules
 * @module think-feel
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

/** Social context of the scenario. 'online' is gated to ages 8+ only. */
export type QuestionContext =
  | 'playground' | 'classroom' | 'home' | 'new-place' | 'online';

/** Whose perspective the child takes in the scenario. */
export type Perspective =
  | 'actor' | 'observer' | 'recipient' | 'bystander';

/**
 * Social distance of the other person.
 * 'self' MUST NOT be served to ages '3-5' (AGE_COGNITIVE_PROFILES constraint).
 */
export type EmotionalProximity =
  | 'stranger' | 'friend' | 'family' | 'self';

/**
 * Emotional load required to engage.
 * 3 = HIGH. Never serve HIGH when childRegulationScore < 3.
 */
export type RegulationRequired = 1 | 2 | 3;

/**
 * Question pool source. EQ and LOGICAL are fully separate pools.
 * 'mindfulness' questions appear in Slot 1 only.
 */
export type QuestionTrack = 'EQ' | 'LOGICAL' | 'mindfulness';

/**
 * Full EQ question schema with session-sequencing dimensions.
 * Extends the base EQ scenario type with rotation metadata.
 */
export interface EQQuestionDimensions {
  /** Globally unique across ALL modules */
  readonly id: string;
  /** Canonical EQ_* sub-skill ID — see doc/skill-taxonomy.master.json */
  readonly subSkill: string;
  /** Target age band */
  readonly ageBand: AgeBand;
  /** SESSION: context rotation — never repeat back-to-back */
  readonly context: QuestionContext;
  /** SESSION: perspective rotation — all 4 in a 6-Q session */
  readonly perspective: Perspective;
  /** SESSION: proximity progression — 'self' blocked for '3-5' */
  readonly emotionalProximity: EmotionalProximity;
  /** GATE: never serve 3 when childRegulationScore < 3 */
  readonly regulationRequired: RegulationRequired;
  /** POOL: which pool this belongs to */
  readonly track: QuestionTrack;
  /** Localised scenario text — en + hi + es REQUIRED */
  readonly scenario: { readonly text: LocalizedString };
  /** Choices — qualityRank 0 = most empathic, 3 = least */
  readonly choices: ReadonlyArray<{
    readonly id: string;
    readonly action: LocalizedString;
    readonly qualityRank: 0 | 1 | 2 | 3;
    readonly outcome: { readonly text: LocalizedString };
  }>;
}

/** Convenience re-export — AgeBand string union */
export type AgeBand = '3-5' | '5-7' | '8-10' | '11-13' | '14-17';
```

---

## Phase 1 — Session Sequencing Rules

**File:** `apps/web/src/components/game/think-feel/engine/sessionRules.ts`

Pure functions only — no React, no I/O, no storage.

```typescript
/**
 * Think-Feel Session Sequencing Rules
 *
 * Pure functions implementing all 6 rules from
 * doc/modules/THINK_FEEL_MODULE.md §4.3.
 *
 * Rule 1: Never repeat same QuestionContext back-to-back
 * Rule 2: Rotate Perspective — all 4 values appear in a 6-Q session
 * Rule 3: 'self' proximity only when childRegulationScore >= 3;
 *         'stranger' proximity is always Slot 2
 * Rule 4: Exclude last 2 sub-skills from next selection
 * Rule 5: Slot 1 = mindfulness; Slot 2 = stranger; Slots 3+ = adaptive
 * Rule 6: EQ and LOGICAL alternate — never two consecutive same-track
 *         ('mindfulness' in Slot 1 is neutral and does not count)
 *
 * Age-band constraints enforced here (not in UI):
 * - 'online' context: blocked for '3-5' and '5-7'
 * - 'self' proximity: blocked for '3-5'
 * - SESSION_MAX_QUESTIONS enforced per band
 *
 * @module think-feel/engine
 */
import type { EQQuestionDimensions, AgeBand, QuestionContext, Perspective, QuestionTrack } from '../types/dimensions';

/** Maximum questions per age band — source: doc/AGE_COGNITIVE_PROFILES.md */
export const SESSION_MAX_QUESTIONS: Record<AgeBand, number> = {
  '3-5': 3, '5-7': 4, '8-10': 5, '11-13': 6, '14-17': 6,
} as const;

export interface SessionSequenceState {
  readonly questionsServed: number;
  readonly lastContext: QuestionContext | null;
  readonly lastSubSkills: readonly string[];      // last 2 sub-skills served
  readonly perspectivesUsed: readonly Perspective[];
  readonly lastTrack: QuestionTrack | null;
  readonly childRegulationScore: number;          // 1–5
}

export const INITIAL_SESSION_STATE: SessionSequenceState = {
  questionsServed: 0,
  lastContext: null,
  lastSubSkills: [],
  perspectivesUsed: [],
  lastTrack: null,
  childRegulationScore: 3,
};

/**
 * Returns true if question q is eligible for the next slot.
 * Applies all 6 rules.
 */
export function isEligibleForSlot(
  q: EQQuestionDimensions,
  state: SessionSequenceState,
  ageBand: AgeBand,
): boolean;

/**
 * Picks the best next question from pool, or null if session is complete.
 * Never serves a question in completedIds.
 */
export function pickNextQuestion(
  pool: readonly EQQuestionDimensions[],
  state: SessionSequenceState,
  ageBand: AgeBand,
  completedIds: readonly string[],
): EQQuestionDimensions | null;

/**
 * Returns the next session state after serving question q.
 * Pure — returns new object, never mutates.
 */
export function advanceSequenceState(
  state: SessionSequenceState,
  served: EQQuestionDimensions,
): SessionSequenceState;

/**
 * Returns true when the session has reached SESSION_MAX_QUESTIONS[ageBand].
 */
export function isSessionComplete(state: SessionSequenceState, ageBand: AgeBand): boolean;
```

**Implementation notes:**
- `isEligibleForSlot` must check all 6 rules as guard clauses (early return for each violation)
- `pickNextQuestion` selects mindfulness for slot 0, stranger-proximity for slot 1, then calls `isEligibleForSlot`
- `advanceSequenceState` keeps `lastSubSkills` as a sliding window of size 2
- Keep each function ≤ 30 lines — extract named helpers for each rule

---

## Phase 2 — Reflection Gate

**File:** `apps/web/src/components/game/think-feel/engine/reflectionGate.ts`

Pure functions only.

```typescript
/**
 * Think-Feel Reflection Gate
 *
 * Triggers when qualityRank >= 2. Three exits:
 *   'retry'  — immediate retry of same question
 *   'micro'  — 60-second micro-lesson, then retry
 *   'course' — targeted course redirect (skill + subSkill)
 *
 * Gate language formula — NEVER skip steps:
 *   Step 1 VALIDATE: honour the choice ("That's one approach...")
 *   Step 2 REFRAME:  consequence framing ("What happened was...")
 *   Step 3 INVITE:   curiosity hook ("What if we tried...")
 *
 * Age-band tone (affects copy, not structure):
 *   '3-5':   animal character + curiosity  ("Benny Bear wonders...")
 *   '5-7':   named character + story       ("Luna Owl saw something...")
 *   '8-10':  human character, consequence-focused  ("Maya noticed...")
 *   '11-13': peer framing — no characters, no moralising
 *   '14-17': insight-first — no characters, minimal framing
 *
 * Under-7 Active Reflection Rule (MODULE_BIBLE §6):
 *   '3-5' and '5-7' MUST be interactive (tap/choose).
 *   Passive animation-only is FORBIDDEN for these bands.
 *
 * @see doc/modules/THINK_FEEL_MODULE.md §6
 * @see doc/REFLECTION_GATE_SPECIFICATION_V1.1.md
 * @module think-feel/engine
 */
import type { LocalizedString } from '@pequemente/shared/types/localizedString';
import type { EQQuestionDimensions, AgeBand } from '../types/dimensions';

export type GateExit = 'retry' | 'micro' | 'course';

export interface ReflectionGateInput {
  readonly question: EQQuestionDimensions;
  readonly choiceId: string;
  readonly qualityRank: 0 | 1 | 2 | 3;
  readonly ageBand: AgeBand;
  readonly profileId: string;
  readonly sessionId: string;
}

export interface ReflectionGateOutput {
  readonly shouldFire: boolean;
  readonly gateLanguage: {
    readonly validate: LocalizedString;
    readonly reframe: LocalizedString;
    readonly invite: LocalizedString;
  };
  readonly exits: readonly GateExit[];
  readonly courseTarget: { readonly skill: string; readonly subSkill: string } | null;
  /** true for '3-5' and '5-7' — gate must render interactive UI */
  readonly isInteractive: boolean;
}

/** Analytics + parent dashboard record for every gate event */
export interface ReflectionEvent {
  readonly profileId: string;
  readonly sessionId: string;
  readonly questionId: string;
  readonly subSkillId: string;
  readonly ageBand: AgeBand;
  readonly qualityRank: 0 | 1 | 2 | 3;
  readonly exitChosen: GateExit;
  readonly postCourseQualityRank: (0 | 1 | 2 | 3) | null;
  readonly timestamp: number;
}

/** Gate language constants per age band — en + hi + es required */
const GATE_TONE_BY_BAND: Record<AgeBand, { character: string | null; style: string }> = {
  '3-5':   { character: 'Benny Bear', style: 'animal-curiosity' },
  '5-7':   { character: 'Luna Owl',   style: 'character-story' },
  '8-10':  { character: 'Maya',       style: 'human-consequence' },
  '11-13': { character: null,         style: 'peer-framing' },
  '14-17': { character: null,         style: 'insight-first' },
};

export function evaluateReflectionGate(input: ReflectionGateInput): ReflectionGateOutput;
export function buildGateLanguage(ageBand: AgeBand, question: EQQuestionDimensions): ReflectionGateOutput['gateLanguage'];
export function captureReflectionEvent(input: ReflectionGateInput, exitChosen: GateExit): ReflectionEvent;
```

**Implementation notes:**
- `evaluateReflectionGate`: guard clause `if (qualityRank < 2) return { shouldFire: false, ... }`
- `buildGateLanguage`: dispatch via `GATE_TONE_BY_BAND[ageBand]` — never inline `if (ageBand === ...)` chains
- `courseTarget` must specify `subSkill` precisely — never generic `{ skill: 'EQ' }` alone
- `captureReflectionEvent` stamps `timestamp: Date.now()` — this is the only side-effectful call; keep isolated

---

## Phase 3 — Age-Band Gamification Constants

**File:** `apps/web/src/components/game/think-feel/engine/gamificationConfig.ts`

Pure data. React components READ from this; they NEVER branch on `ageBand` inline.

```typescript
/**
 * Think-Feel Age-Band Gamification Config
 *
 * Consumed by UI components — never branch on ageBand in JSX.
 * Every property has a pedagogical reason; do not change values
 * without updating doc/modules/THINK_FEEL_MODULE.md §8.
 *
 * showScores MUST be false — MODULE_BIBLE Commandment #4
 * minTapTargetPx MUST be 48 — mobile-first standard
 * ttsAutoPlay MUST be true for '3-5' and '5-7' — MODULE_BIBLE §8
 *
 * @see doc/KID_THEMES.md
 * @see doc/DESIGN_SYSTEM.md
 * @module think-feel/engine
 */
import type { AgeBand } from '../types/dimensions';

export interface AgeBandGamificationConfig {
  readonly ageBand: AgeBand;
  /** Visual style of character/mascot */
  readonly characterStyle: 'animal-large' | 'named-character' | 'human' | 'minimal' | 'none';
  /** Button rendering mode for choices */
  readonly choiceButtonStyle: 'illustrated-tile' | 'illustrated-label' | 'text-card' | 'clean-card';
  /** Non-score reward mechanic shown after correct path */
  readonly rewardMechanic: 'confetti-animal' | 'sticker' | 'xp-badge' | 'skill-tree' | 'insight-journal';
  /** Progress visualisation style */
  readonly progressStyle: 'star-trail' | 'garden' | 'adventure-map' | 'skill-rings' | 'analytics';
  /** Whether to show the character's name in UI */
  readonly showCharacterName: boolean;
  /** Minimum tap target — always 48px, listed for test assertions */
  readonly minTapTargetPx: 48;
  /** ALWAYS false — MODULE_BIBLE Commandment #4 (no scores to children) */
  readonly showScores: false;
  /** Whether to show session streak counter */
  readonly showStreakCounter: boolean;
  /** Auto-play TTS — MUST be true for '3-5' and '5-7' per MODULE_BIBLE §8 */
  readonly ttsAutoPlay: boolean;
  /** Max choices shown — AGE_COGNITIVE_PROFILES: 3 for 3-5, 4 for 5-7 */
  readonly maxChoices: 3 | 4 | 5 | 6;
}

export const GAMIFICATION_CONFIG: Record<AgeBand, AgeBandGamificationConfig> = {
  '3-5': {
    ageBand: '3-5',
    characterStyle: 'animal-large',
    choiceButtonStyle: 'illustrated-tile',
    rewardMechanic: 'confetti-animal',
    progressStyle: 'star-trail',
    showCharacterName: true,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: false,
    ttsAutoPlay: true,       // MANDATORY — MODULE_BIBLE §8
    maxChoices: 3,           // AGE_COGNITIVE_PROFILES hard limit
  },
  '5-7': {
    ageBand: '5-7',
    characterStyle: 'named-character',
    choiceButtonStyle: 'illustrated-label',
    rewardMechanic: 'sticker',
    progressStyle: 'garden',
    showCharacterName: true,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: false,
    ttsAutoPlay: true,       // MANDATORY — MODULE_BIBLE §8
    maxChoices: 4,
  },
  '8-10': {
    ageBand: '8-10',
    characterStyle: 'human',
    choiceButtonStyle: 'text-card',
    rewardMechanic: 'xp-badge',
    progressStyle: 'adventure-map',
    showCharacterName: true,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: true,
    ttsAutoPlay: false,
    maxChoices: 4,
  },
  '11-13': {
    ageBand: '11-13',
    characterStyle: 'minimal',
    choiceButtonStyle: 'clean-card',
    rewardMechanic: 'skill-tree',
    progressStyle: 'skill-rings',
    showCharacterName: false,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: true,
    ttsAutoPlay: false,
    maxChoices: 5,
  },
  '14-17': {
    ageBand: '14-17',
    characterStyle: 'none',
    choiceButtonStyle: 'clean-card',
    rewardMechanic: 'insight-journal',
    progressStyle: 'analytics',
    showCharacterName: false,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: false,
    ttsAutoPlay: false,
    maxChoices: 5,
  },
};
```

---

## Phase 4 — Tests (All 6 Files — Mandatory)

Per `.github/TEST_BIBLE.md` — compliance tests run FIRST. Engine tests only after compliance passes.

```
apps/web/src/components/game/think-feel/__tests__/
├── content.compliance.test.ts               ← P0: banned words + LocalizedString
├── pedagogyRules.compliance.test.ts          ← P0: 10 Commandments as assertions
├── ageBand.test.ts                           ← P1: age gate boundaries
├── engine.test.ts                            ← P1: all 6 sequencing rules
├── stateTransitions.integration.test.ts      ← P2: full journeys (ages 4,6,9,12,16)
└── questionSetContinuity.integration.test.ts ← P2: set continuity, non-repetition
```

### content.compliance.test.ts (P0 — run first)
```typescript
const BANNED_WORDS = ['wrong', 'incorrect', 'failed', 'easier', 'back to basics', 'game over'];

test('no banned words in any question text (en + hi + es)', () => {
  allQuestions.forEach(q => {
    ['en', 'hi', 'es'].forEach(lang => {
      BANNED_WORDS.forEach(word => {
        expect(q.scenario.text[lang].toLowerCase()).not.toContain(word);
        q.choices.forEach(c => {
          expect(c.action[lang].toLowerCase()).not.toContain(word);
          expect(c.outcome.text[lang].toLowerCase()).not.toContain(word);
        });
      });
    });
  });
});

test('all questions have en + hi + es on every text field', () => {
  allQuestions.forEach(q => {
    expect(q.scenario.text.en).toBeTruthy();
    expect(q.scenario.text.hi).toBeTruthy();
    expect(q.scenario.text.es).toBeTruthy();
  });
});

test('all questions use canonical EQ sub-skill IDs', () => {
  const CANONICAL = ['EQ_EMOTION_AWARENESS','EQ_SELF_AWARENESS','EQ_EMOTION_UNDERSTANDING',
    'EQ_SELF_REGULATION','EQ_EMPATHY','EQ_SOCIAL_SKILLS','EQ_CONFLICT_RESOLUTION',
    'EQ_RELATIONSHIPS','EQ_ETHICS','EQ_RESILIENCE'];
  allQuestions.forEach(q => {
    expect(CANONICAL).toContain(q.subSkill);
  });
});

test('no question uses isCorrect — only qualityRank', () => {
  allQuestions.forEach(q => {
    q.choices.forEach(c => {
      expect(c).not.toHaveProperty('isCorrect');
      expect([0,1,2,3]).toContain(c.qualityRank);
    });
  });
});
```

### pedagogyRules.compliance.test.ts (P0 — run first)
```typescript
// MODULE_BIBLE 10 Commandments as test assertions
test('Commandment 1: qualityRank not isCorrect on all choices', ...)
test('Commandment 2: no scores/XP/badges/leaderboards in GAMIFICATION_CONFIG', () => {
  Object.values(GAMIFICATION_CONFIG).forEach(cfg => {
    expect(cfg.showScores).toBe(false);
  });
});
test('Commandment 3: no banned feedback words', ...)
test('Commandment 4: max 3 choices for 3-5, max 4 for 5-7', () => {
  expect(GAMIFICATION_CONFIG['3-5'].maxChoices).toBe(3);
  expect(GAMIFICATION_CONFIG['5-7'].maxChoices).toBe(4);
});
test('Commandment 5: ttsAutoPlay true for 3-5 and 5-7', () => {
  expect(GAMIFICATION_CONFIG['3-5'].ttsAutoPlay).toBe(true);
  expect(GAMIFICATION_CONFIG['5-7'].ttsAutoPlay).toBe(true);
});
test('Commandment 6: reflection gate is interactive for under-7', () => {
  const result35 = evaluateReflectionGate({ ...baseInput, ageBand: '3-5', qualityRank: 2 });
  const result57 = evaluateReflectionGate({ ...baseInput, ageBand: '5-7', qualityRank: 2 });
  expect(result35.isInteractive).toBe(true);
  expect(result57.isInteractive).toBe(true);
});
test('Commandment 7: identity text uses "ARE" not "EARNED"', ...)
test('Commandment 8: age gate — 3-5 cannot receive self-proximity', ...)
test('Commandment 9: online context blocked for 3-5 and 5-7', ...)
test('Commandment 10: gate language follows validate → reframe → invite order', ...)
```

### ageBand.test.ts
```typescript
// Rule 1 from TEST_BIBLE §3 — boundary tests for every sub-skill
test('age 2 cannot access any EQ sub-skill (min is 3)', () => {
  expect(isLevelAllowed('easy', 2)).toBe(false);
});
test('age 3 can access all 10 EQ sub-skills', () => {
  EQ_SUB_SKILLS.forEach(id => {
    expect(isSubSkillAllowed(id, 3)).toBe(true);
  });
});
test('self-proximity blocked for age 4 (3-5 band)', () => {
  const state = { ...INITIAL_SESSION_STATE };
  const question = makeQuestion({ emotionalProximity: 'self', ageBand: '3-5' });
  expect(isEligibleForSlot(question, state, '3-5')).toBe(false);
});
test('online context blocked for age 6 (5-7 band)', () => {
  const question = makeQuestion({ context: 'online', ageBand: '5-7' });
  expect(isEligibleForSlot(question, INITIAL_SESSION_STATE, '5-7')).toBe(false);
});
test('online context allowed for age 8 (8-10 band)', () => {
  const question = makeQuestion({ context: 'online', ageBand: '8-10' });
  expect(isEligibleForSlot(question, INITIAL_SESSION_STATE, '8-10')).toBe(true);
});
```

### engine.test.ts
```typescript
// All 6 sequencing rules
test('Rule 1: context never repeats back-to-back', ...)
test('Rule 2: all 4 perspectives appear in a 6-question session', ...)
test('Rule 3: regulationRequired=3 never served when childRegulationScore < 3', ...)
test('Rule 4: last 2 sub-skills excluded from next selection', ...)
test('Rule 5: slot 0 is always mindfulness, slot 1 always stranger proximity', ...)
test('Rule 6: EQ and LOGICAL tracks alternate', ...)

// Gate tests
test('gate fires when qualityRank >= 2', () => {
  expect(evaluateReflectionGate({ ...input, qualityRank: 2 }).shouldFire).toBe(true);
  expect(evaluateReflectionGate({ ...input, qualityRank: 3 }).shouldFire).toBe(true);
});
test('gate does NOT fire when qualityRank <= 1', () => {
  expect(evaluateReflectionGate({ ...input, qualityRank: 0 }).shouldFire).toBe(false);
  expect(evaluateReflectionGate({ ...input, qualityRank: 1 }).shouldFire).toBe(false);
});
test('gate language has validate, reframe, invite fields with content', ...)
test('courseTarget is specific (has subSkill, not just skill)', ...)
test('isInteractive true for 3-5 and 5-7, false for 8+', ...)

// Gamification config
test('minTapTargetPx is 48 for all 5 bands', () => {
  Object.values(GAMIFICATION_CONFIG).forEach(cfg => {
    expect(cfg.minTapTargetPx).toBe(48);
  });
});
test('all 5 age bands present in GAMIFICATION_CONFIG', () => {
  (['3-5','5-7','8-10','11-13','14-17'] as AgeBand[]).forEach(band => {
    expect(GAMIFICATION_CONFIG[band]).toBeDefined();
  });
});

// State round-trip (Rule 7 from TEST_BIBLE)
test('SessionSequenceState survives JSON round-trip', () => {
  const s = advanceSequenceState(INITIAL_SESSION_STATE, mockQuestion);
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
});
```

### stateTransitions.integration.test.ts
```typescript
// Rule 2 from TEST_BIBLE: simulate full journeys for ages 4, 6, 9, 12, 16
const TEST_AGES = [4, 6, 9, 12, 16];

TEST_AGES.forEach(age => {
  const band = resolveAgeBand(age);
  const maxQ = SESSION_MAX_QUESTIONS[band];

  test(`age ${age} (${band}): session serves exactly ${maxQ} questions`, () => {
    let state = INITIAL_SESSION_STATE;
    const served: EQQuestionDimensions[] = [];

    for (let i = 0; i < maxQ; i++) {
      const q = pickNextQuestion(questionPool, state, band, served.map(s => s.id));
      expect(q).not.toBeNull();
      state = advanceSequenceState(state, q!);
      served.push(q!);
    }

    expect(isSessionComplete(state, band)).toBe(true);
    // Next call must return null (session exhausted)
    expect(pickNextQuestion(questionPool, state, band, served.map(s => s.id))).toBeNull();
  });

  test(`age ${age}: no question ID repeated`, () => {
    // simulate session — assert all IDs unique
  });

  test(`age ${age}: slot 0 is mindfulness, slot 1 is stranger`, () => {
    // verify first two questions match rules
  });
});
```

### questionSetContinuity.integration.test.ts
```typescript
test('set progress persists across sessions (non-repetition)', ...)
test('age 4 (3-5 band): can access all 10 EQ sub-skills (all minAge=3)', () => {
  EQ_SUB_SKILLS.forEach(id => {
    const sets = getEligibleSets('think-feel', id, '3-5', []);
    expect(sets.length).toBeGreaterThan(0);
  });
});
test('EQ_CONFLICT_RESOLUTION starts at age 3 (not 8)', () => {
  const sets = getEligibleSets('think-feel', 'EQ_CONFLICT_RESOLUTION', '3-5', []);
  expect(sets.length).toBeGreaterThan(0);
});
test('EQ_RELATIONSHIPS starts at age 3 (not 11)', () => {
  const sets = getEligibleSets('think-feel', 'EQ_RELATIONSHIPS', '3-5', []);
  expect(sets.length).toBeGreaterThan(0);
});
test('5-set minimum per sub-skill per eligible band', () => {
  EQ_SUB_SKILLS.forEach(subSkillId => {
    (['3-5','5-7','8-10','11-13','14-17'] as AgeBand[]).forEach(band => {
      const qs = allQuestions.filter(q => q.subSkill === subSkillId && q.ageBand === band);
      // Flag gap, don't hard-fail — content authoring in progress
      if (qs.length < 5) {
        console.warn(`GAP: ${subSkillId} ${band} has ${qs.length}/5 questions`);
      }
    });
  });
});
```

---

## Execution Constraints (DO NOT VIOLATE)

| Rule | Detail |
|------|--------|
| **Build order** | Phase 0 → 1 → 2 → 3 → 4 — compile after each |
| **Zero TS errors** | Each phase must compile before the next |
| **LocalizedString** | All user-facing text: `{ en, hi, es }` — missing = FAIL |
| **No new enums** | Use `'3-5'` string literals + `resolveAgeBand()` |
| **No new session engine** | Use `SessionEngine` from `@pequemente/pedagogy` |
| **No new difficulty types** | Use `DifficultyLevel` from `@pequemente/pedagogy` |
| **qualityRank, not isCorrect** | MODULE_BIBLE Commandment #1 |
| **BANNED UI words** | `wrong`, `incorrect`, `failed`, `easier`, `back to basics`, `game over` |
| **TTS auto-play** | '3-5' and '5-7' MUST auto-play — no opt-in |
| **Under-7 reflection** | Must be interactive (tap/choose) — passive-only FORBIDDEN |
| **Compliance before engine** | `*.compliance.test.ts` must pass before engine tests |
| **Canonical sub-skill IDs** | Only the 10 `EQ_*` IDs listed above — no legacy IDs |
| **50-topic map** | Use `doc/modules/THINK_FEEL_MODULE.md §10` for sub-skill assignment |
| **Update module docs** | Any architectural or functional change MUST update `THINK_FEEL_MODULE.md` |

---

## Anti-Patterns to Avoid

| ❌ Don't | ✅ Do |
|----------|-------|
| `enum AgeBand { TINY_EXPLORERS }` | `'3-5'` string literal + `resolveAgeBand()` |
| `EQ_EMOTION_RECOGNITION` (legacy ID) | `EQ_EMOTION_AWARENESS` (canonical) |
| `EQ_COMMUNICATION` (legacy) | `EQ_SOCIAL_SKILLS` (canonical) |
| `EQ_PROBLEM_SOLVING` (legacy) | `EQ_CONFLICT_RESOLUTION` (canonical) |
| `EQ_SOCIAL_AWARENESS` (legacy) | `EQ_SOCIAL_SKILLS` or `EQ_EMPATHY` |
| `EQ_PERSPECTIVE_TAKING` (legacy) | `EQ_EMPATHY` (canonical) |
| `isCorrect: boolean` | `qualityRank: 0 \| 1 \| 2 \| 3` |
| `if (ageBand === '14-17')` in JSX | `GAMIFICATION_CONFIG[ageBand].characterStyle` |
| `maxQuestions: 6` hardcoded | `SESSION_MAX_QUESTIONS[ageBand]` |
| `lang === 'hi' ? '...' : '...'` | `tField(field, lang)` from `i18n.ts` |
| Custom session loop | `SessionEngine` + `AdaptiveEngine.decide()` |
| `EQ_CONFLICT_RESOLUTION` min age 8 | min age 3 (apology starts at 3-5) |
| `EQ_RELATIONSHIPS` min age 11 | min age 3 (friendship/boundaries start at 3-5) |
| `EQ_ETHICS` min age 11 | min age 3 (fairness starts at 3-5) |
| `EQ_RESILIENCE` min age 11 | min age 3 (mistakes & repair starts at 3-5) |

---

## Reference Implementation
Scan `apps/web/src/components/game/clock-master/` before writing code:
- `engine/` — pure functions, no React
- `data/sets/index.ts` — set definition pattern
- `__tests__/` — all 6 mandatory test files
- `i18n/i18n.ts` — `tUI()` and `tField()` pattern
- `LEVEL_MIN_AGE` + `isLevelAllowed()` exports

---

## When You're Done — Pre-Ship Checklist

Before opening a PR, verify every item in `doc/modules/THINK_FEEL_MODULE.md` §12 (Compliance Checklist).

**Minimum:**
- [ ] All 6 `__tests__/` files present and green
- [ ] `content.compliance.test.ts` passes before engine tests
- [ ] Zero `isCorrect` usage — only `qualityRank: 0|1|2|3`
- [ ] All text has `{ en, hi, es }` — none empty
- [ ] Zero banned words in any text
- [ ] `GAMIFICATION_CONFIG` has all 5 bands, `showScores: false` everywhere
- [ ] `ttsAutoPlay: true` for `'3-5'` and `'5-7'`
- [ ] `maxChoices: 3` for `'3-5'`, `maxChoices: 4` for `'5-7'`
- [ ] All sub-skills use canonical `EQ_*` IDs (no legacy IDs)
- [ ] `doc/modules/THINK_FEEL_MODULE.md` updated if any decision changed

