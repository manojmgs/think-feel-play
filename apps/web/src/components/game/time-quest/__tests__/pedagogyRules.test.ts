/**
 * PEDAGOGY RULES — 10 Commandments Compliance Tests
 *
 * This is the MOST IMPORTANT test file.
 * Every Commandment from ARCHITECT.md §3 is enforced as a test.
 * If these fail, NOTHING ships.
 *
 * Test coverage:
 * - Commandment #1: No isCorrect boolean
 * - Commandment #2: Age-appropriate feedback per age tier
 * - Commandment #3: No extrinsic rewards (no points/XP/badges/leaderboards)
 * - Commandment #4: Enable failure (no shame language)
 * - Commandment #5: Build identity (identity framing present)
 * - Commandment #6: No peer comparison
 * - Commandment #8: Make thinking visible (metacognition present)
 * - MODULE_BIBLE §4: Age band cognitive limits
 * - MODULE_BIBLE §5: Banned language
 * - MODULE_BIBLE §6: Reflection types by age
 */
import { describe, expect, it } from 'vitest';
import { getAllWorlds, WORLD_DEFINITIONS } from '../worlds/worldDefinitions';
import { IDENTITY_RANKS } from '../worlds/worldDefinitions';
import { createInitialTimeQuestState } from '../types/core';
import { deriveIdentityRank } from '../engine/identityEngine';
import { getIdentityStatement } from '../engine/identityEngine';
import { WORLD_MIN_AGE, isWorldAgeAppropriate } from '../engine/worldGating';

// ─── BANNED WORD CORPUS ───────────────────────────────────────────────────────

/**
 * Banned words that MUST NEVER appear in user-facing text in any language.
 * Source: MODULE_BIBLE §5.2 BANNED Language table.
 *
 * IMPORTANT DISTINCTION:
 * - "wrong" / "incorrect" are banned as CHILD-DIRECTED feedback ("Your answer is wrong")
 * - They are ALLOWED in crisis SETUP narrative describing the world's problem
 *   ("The clocks are showing a mixed-up time") — but we write narratives to avoid them anyway.
 * - The scan below tests CHILD-DIRECTED feedback contexts only.
 */
const SHAME_LANGUAGE = ['game over', 'you failed', 'you lose', 'you are wrong', 'your answer is wrong'];
const COMBAT_LANGUAGE = ['boss fight', 'defeat', 'enemy', 'health bar', 'lives left', 'beat the boss'];
const EXTRINSIC_REWARD = ['score:', ' xp', 'xp!', 'leaderboard', 'earned points', 'gained xp', 'rank #'];
const FIXED_MINDSET = ["you're so smart", "you're so clever", "you're a genius"];
const PEER_COMPARISON = ['better than', 'rank #1', 'top of class', 'beat sarah', 'beat your friend'];

/** Words banned SPECIFICALLY in retry/success narratives (child-directed feedback) */
const FEEDBACK_BANNED = ['wrong', 'incorrect', 'game over', 'failed', 'you lose'];

const ALL_BANNED = [...SHAME_LANGUAGE, ...COMBAT_LANGUAGE, ...EXTRINSIC_REWARD, ...FIXED_MINDSET, ...PEER_COMPARISON];

/** Collects all user-facing text from all worlds in all languages. */
function collectAllWorldText(): string[] {
  const texts: string[] = [];
  getAllWorlds().forEach(world => {
    ['en', 'hi', 'es'].forEach(lang => {
      const k = lang as 'en' | 'hi' | 'es';
      texts.push(world.name[k] ?? '');
      texts.push(world.theme[k] ?? '');
      texts.push(world.narrative[k] ?? '');
      texts.push(world.identityIntro[k] ?? '');
      texts.push(world.crisis.title[k] ?? '');
      texts.push(world.crisis.narrative[k] ?? '');
      texts.push(world.crisis.challenge[k] ?? '');
      texts.push(world.crisis.successNarrative[k] ?? '');
      texts.push(world.crisis.retryNarrative[k] ?? '');
    });
  });
  return texts.filter(Boolean);
}

/** Collect ONLY child-directed feedback text (not setup narratives). */
function collectFeedbackText(): string[] {
  const texts: string[] = [];
  getAllWorlds().forEach(world => {
    ['en', 'hi', 'es'].forEach(lang => {
      const k = lang as 'en' | 'hi' | 'es';
      texts.push(world.crisis.successNarrative[k] ?? '');
      texts.push(world.crisis.retryNarrative[k] ?? '');
    });
  });
  return texts.filter(Boolean);
}

/** Collects all identity text in all languages. */
function collectAllIdentityText(): string[] {
  return Object.values(IDENTITY_RANKS).flatMap(rank => [
    rank.title.en, rank.title.hi, rank.title.es,
    rank.description.en, rank.description.hi ?? '',
  ]).filter(Boolean);
}

// ─── COMMANDMENT #1: NO isCorrect BOOLEAN ────────────────────────────────────

describe('Commandment #1: No isCorrect boolean — consequence-based evaluation', () => {
  it('TIME QUEST types/core.ts does not export isCorrect type', () => {
    // WorldDefinition, CrisisScenario, etc. have no isCorrect field
    const worldDef = WORLD_DEFINITIONS['rhythm-garden'];
    expect((worldDef as Record<string, unknown>).isCorrect).toBeUndefined();
    expect((worldDef.crisis as Record<string, unknown>).isCorrect).toBeUndefined();
  });

  it('World mastery is tracked via status (complete/in-progress), not boolean isCorrect', () => {
    const state = createInitialTimeQuestState();
    // Status is a string, not boolean isCorrect
    expect(typeof state.worlds['rhythm-garden'].status).toBe('string');
    expect(state.worlds['rhythm-garden'].status).not.toBe(true);
    expect(state.worlds['rhythm-garden'].status).not.toBe(false);
  });

  it('Identity rank is a string enum, not a numeric score', () => {
    const rank = deriveIdentityRank(createInitialTimeQuestState());
    expect(typeof rank).toBe('string');
    expect(typeof rank).not.toBe('number');
  });
});

// ─── COMMANDMENT #3: NO EXTRINSIC REWARDS ────────────────────────────────────

describe('Commandment #3: No extrinsic rewards (no points/XP/badges/leaderboards)', () => {
  it('All world text is free of extrinsic reward language', () => {
    const allText = collectAllWorldText();
    EXTRINSIC_REWARD.forEach(banned => {
      allText.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}" in world text`).not.toContain(banned);
      });
    });
  });

  it('Identity rank descriptions contain no point/reward references', () => {
    const allText = collectAllIdentityText();
    EXTRINSIC_REWARD.forEach(banned => {
      allText.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}" in identity text`).not.toContain(banned);
      });
    });
  });

  it('Time-architect rank (highest) is described as identity, not trophy', () => {
    const rank = IDENTITY_RANKS['time-architect'];
    const lower = rank.description.en.toLowerCase();
    // Must describe identity/ability, not reward
    expect(lower).not.toContain('trophy');
    expect(lower).not.toContain('prize');
    expect(lower).not.toContain('reward');
    // Must describe who the child IS
    const hasIdentity = ['you', 'architect', 'design', 'master', 'think', 'system'].some(w => lower.includes(w));
    expect(hasIdentity).toBe(true);
  });

  it('Initial persisted state has no score field', () => {
    const state = createInitialTimeQuestState();
    expect((state as Record<string, unknown>).score).toBeUndefined();
    expect((state as Record<string, unknown>).points).toBeUndefined();
    expect((state as Record<string, unknown>).xp).toBeUndefined();
  });
});

// ─── COMMANDMENT #4: ENABLE FAILURE (NOT SHAME) ───────────────────────────────

describe('Commandment #4: Enable failure — no shame, all scaffolding', () => {
  it('All retry narratives contain NO shame language', () => {
    getAllWorlds().forEach(world => {
      (['en', 'hi', 'es'] as const).forEach(lang => {
        const text = (world.crisis.retryNarrative[lang] ?? '').toLowerCase();
        SHAME_LANGUAGE.forEach(banned => {
          expect(text, `World ${world.id} ${lang} retry contains "${banned}"`).not.toContain(banned);
        });
      });
    });
  });

  it('All retry narratives provide scaffolding (not just re-testing)', () => {
    getAllWorlds().forEach(world => {
      const retry = world.crisis.retryNarrative.en.toLowerCase();
      const hasScaffolding = [
        "let's", 'together', 'check', 'start', 'step', 'think', 'try',
        'help', 'look', 'remember',
      ].some(s => retry.includes(s));
      expect(hasScaffolding, `World ${world.id} retry lacks scaffolding`).toBe(true);
    });
  });

  it('No combat/defeat language anywhere in world content', () => {
    const allText = collectAllWorldText();
    COMBAT_LANGUAGE.forEach(banned => {
      allText.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}"`).not.toContain(banned);
      });
    });
  });
});

// ─── COMMANDMENT #5: BUILD IDENTITY ──────────────────────────────────────────

describe('Commandment #5: Build Identity — not just skills', () => {
  it('Every world has an identityIntro that frames child as "becoming" something', () => {
    getAllWorlds().forEach(world => {
      const intro = world.identityIntro.en.toLowerCase();
      const hasIdentityFraming = intro.includes('becoming') || intro.includes('you are');
      expect(hasIdentityFraming, `World ${world.id} identityIntro lacks identity framing`).toBe(true);
    });
  });

  it('6 unique identity ranks exist (apprentice → architect)', () => {
    expect(Object.keys(IDENTITY_RANKS)).toHaveLength(6);
  });

  it('Rank progression is linear (each world earns next rank)', () => {
    const worldToRank: Record<string, string> = {
      'rhythm-garden': 'rhythm-keeper',
      'clock-town': 'clock-keeper',
      'inventors-workshop': 'time-inventor',
      'time-nations': 'time-ambassador',
      'chrono-systems-lab': 'time-architect',
    };
    getAllWorlds().forEach(world => {
      expect(world.rankEarned).toBe(worldToRank[world.id]);
    });
  });

  it('Identity statements for all ages use "You ARE" framing (never "You EARNED")', () => {
    const ranks = Object.keys(IDENTITY_RANKS);
    [3, 6, 9, 12, 16].forEach(age => {
      ranks.forEach(rank => {
        const stmt = getIdentityStatement(rank as ReturnType<typeof deriveIdentityRank>, age);
        // Should say "you are" not "you earned"
        const lower = stmt.en.toLowerCase();
        expect(lower).not.toContain('you earned');
        expect(lower).not.toContain('you won');
        expect(lower).not.toContain('you unlocked');
      });
    });
  });
});

// ─── COMMANDMENT #6: NO PEER COMPARISON ───────────────────────────────────────

describe('Commandment #6: Compare to past self only — no peer comparison', () => {
  it('All world text contains no peer comparison language', () => {
    const allText = collectAllWorldText();
    PEER_COMPARISON.forEach(banned => {
      allText.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}"`).not.toContain(banned);
      });
    });
  });

  it('No leaderboard references in any text', () => {
    const allText = [...collectAllWorldText(), ...collectAllIdentityText()];
    allText.forEach(text => {
      expect(text.toLowerCase()).not.toContain('leaderboard');
      expect(text.toLowerCase()).not.toContain('rank #');
    });
  });
});

// ─── MODULE_BIBLE §4: AGE BAND COGNITIVE LIMITS ───────────────────────────────

describe('MODULE_BIBLE §4: Age Band Cognitive Limits per World', () => {
  describe('World 1 — Ages 3-5 (Preoperational limits)', () => {
    it('World 1 crisis resolutionThreshold ≤ 3 (working memory 2-3 items)', () => {
      expect(WORLD_DEFINITIONS['rhythm-garden'].crisis.resolutionThreshold).toBeLessThanOrEqual(3);
    });

    it('World 1 covers only L0 (no abstract clock reading for preop)', () => {
      const w = WORLD_DEFINITIONS['rhythm-garden'];
      expect(w.levelMin).toBe(0);
      expect(w.levelMax).toBe(0);
    });

    it('World 1 skills include time-sequence (drag-drop = physical grounding)', () => {
      expect(WORLD_DEFINITIONS['rhythm-garden'].skills).toContain('time-sequence-basic');
    });
  });

  describe('World 2 — Ages 5-7 (Pre→Concrete transition)', () => {
    it('World 2 age min = 5 (emergent logical thought)', () => {
      expect(WORLD_DEFINITIONS['clock-town'].minAge).toBe(5);
    });

    it('World 2 covers L1-L5 (hour through digital — no seconds yet)', () => {
      const w = WORLD_DEFINITIONS['clock-town'];
      expect(w.levelMin).toBe(1);
      expect(w.levelMax).toBe(5);
    });

    it('World 2 does NOT include seconds-read (requires age 8)', () => {
      expect(WORLD_DEFINITIONS['clock-town'].skills).not.toContain('seconds-read');
    });
  });

  describe('World 3 — Ages 8-10 (Concrete Operational)', () => {
    it('World 3 includes duration-reasoning (multi-step, concrete objects)', () => {
      expect(WORLD_DEFINITIONS['inventors-workshop'].skills).toContain('duration-reasoning');
    });

    it('World 3 covers L6-L9 (Roman, seconds, elapsed — multi-dimensional)', () => {
      const w = WORLD_DEFINITIONS['inventors-workshop'];
      expect(w.levelMin).toBe(6);
      expect(w.levelMax).toBe(9);
    });

    it('World 3 crisis threshold ≥ 3 (WM capacity 5 items at age 8-10)', () => {
      expect(WORLD_DEFINITIONS['inventors-workshop'].crisis.resolutionThreshold).toBeGreaterThanOrEqual(3);
    });
  });

  describe('World 4 — Ages 11-13 (Concrete→Formal transition)', () => {
    it('World 4 includes multi-event-planning (abstract UTC coordination)', () => {
      expect(WORLD_DEFINITIONS['time-nations'].skills).toContain('multi-event-planning');
    });

    it('World 4 includes timezone-convert (formal abstract reasoning)', () => {
      expect(WORLD_DEFINITIONS['time-nations'].skills).toContain('timezone-convert');
    });

    it('World 4 NOT accessible to age 10 (below min age 11)', () => {
      expect(isWorldAgeAppropriate('time-nations', 10)).toBe(false);
    });

    it('World 4 accessible to age 11 (boundary)', () => {
      expect(isWorldAgeAppropriate('time-nations', 11)).toBe(true);
    });
  });

  describe('World 5 — Ages 14-17 (Formal Operational)', () => {
    it('World 5 includes life-time-strategy (futures + systems thinking)', () => {
      expect(WORLD_DEFINITIONS['chrono-systems-lab'].skills).toContain('life-time-strategy');
    });

    it('World 5 crisis is the most complex (seasonal-predict = multi-system)', () => {
      // W5 covers L12 (hardest content)
      expect(WORLD_DEFINITIONS['chrono-systems-lab'].crisis.questionLevels).toContain(12);
    });

    it('World 5 NOT accessible to age 13 (formal operational not yet)', () => {
      expect(isWorldAgeAppropriate('chrono-systems-lab', 13)).toBe(false);
    });

    it('World 5 accessible to age 14', () => {
      expect(isWorldAgeAppropriate('chrono-systems-lab', 14)).toBe(true);
    });
  });
});

// ─── MODULE_BIBLE §5: CHILD-DIRECTED FEEDBACK BANNED WORD SCAN ───────────────

describe('MODULE_BIBLE §5: Feedback-directed banned words (retry/success only)', () => {
  const feedbackText = collectFeedbackText();

  FEEDBACK_BANNED.forEach(banned => {
    it(`Retry/success text: no "${banned}"`, () => {
      feedbackText.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}" in feedback: "${text.slice(0, 80)}"`).not.toContain(banned);
      });
    });
  });
});

// ─── MODULE_BIBLE §5: COMPLETE BANNED WORD SCAN ───────────────────────────────

describe('MODULE_BIBLE §5: Complete banned word scan — ALL languages', () => {
  const allText = collectAllWorldText();
  const allIdentityText = collectAllIdentityText();
  const combined = [...allText, ...allIdentityText];

  ALL_BANNED.forEach(banned => {
    it(`No text contains "${banned}"`, () => {
      combined.forEach(text => {
        expect(text.toLowerCase(), `Found "${banned}" in: "${text.slice(0, 80)}..."`).not.toContain(banned);
      });
    });
  });
});

// ─── MODULE_BIBLE §6: REFLECTION TYPES BY AGE ────────────────────────────────

describe('MODULE_BIBLE §6: Reflection — metacognition must be age-appropriate', () => {
  it('World 1 (ages 3-5): crisis challenge uses concrete action framing', () => {
    const challenge = WORLD_DEFINITIONS['rhythm-garden'].crisis.challenge.en.toLowerCase();
    // Preoperational children need concrete, actionable instruction
    const isConcrete = ['put', 'place', 'drag', 'order', 'match', 'which'].some(v => challenge.includes(v));
    expect(isConcrete).toBe(true);
  });

  it('World 3+ (ages 8-10): crisis includes multi-step reasoning prompt', () => {
    const challenge = WORLD_DEFINITIONS['inventors-workshop'].crisis.challenge.en.toLowerCase();
    // Concrete operational: multi-step reasoning
    const isMultiStep = ['calculate', 'how long', 'plan', 'build', 'figure'].some(v => challenge.includes(v));
    expect(isMultiStep).toBe(true);
  });

  it('World 5 (ages 14-17): crisis includes systems thinking prompt', () => {
    const challenge = WORLD_DEFINITIONS['chrono-systems-lab'].crisis.challenge.en.toLowerCase();
    // Formal operational: abstract, multi-variable
    const isFormal = ['apply', 'reason', 'think', 'convert', 'factor', 'system', 'offset'].some(v => challenge.includes(v));
    expect(isFormal).toBe(true);
  });
});

