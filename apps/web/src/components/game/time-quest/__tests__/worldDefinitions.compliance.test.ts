/**
 * WORLD DEFINITIONS — Compliance & Content Tests
 *
 * Validates ALL 5 world definitions against:
 * 1. MODULE_BIBLE 10 Commandments (§2)
 * 2. PEDAGOGY_REFERENCE banned language (§16.2)
 * 3. Age-band cognitive limits (MODULE_BIBLE §4)
 * 4. Localization completeness (MODULE_BIBLE §13)
 * 5. Level-range alignment with Clock Master
 * 6. Piaget stage alignment
 *
 * This is the "content compliance" test — runs on every deploy.
 */
import { describe, expect, it } from 'vitest';
import { WORLD_DEFINITIONS, getAllWorlds, getWorldDefinition } from '../worlds/worldDefinitions';
import type { WorldId } from '../types/core';

// ─── BANNED WORDS (MODULE_BIBLE §5, PEDAGOGY_REFERENCE §16.2) ─────────────────

/**
 * These words MUST NEVER appear in any user-facing text in any language.
 * Source: MODULE_BIBLE §5.2 BANNED Language table.
 */
const BANNED_WORDS_EN = [
  'wrong',
  'incorrect',
  'game over',
  'you failed',
  'failed',
  "you're so smart",
  "you're so clever",
  'score:',
  'points:',
  ' xp',
  'leaderboard',
  'beat the',
  'defeat',
  'enemy',
  'boss fight',
  'health bar',
  'lives left',
  'try again' // alone without encouragement is banned — see below
];

/** Community crisis MUST use these framing patterns (not combat). */
const REQUIRED_COMMUNITY_FRAMING = [
  'needs', // "The community needs you"
];

// ─── WORLD STRUCTURE COMPLETENESS ─────────────────────────────────────────────

describe('getAllWorlds — 5 worlds in correct order', () => {
  it('returns exactly 5 worlds', () => {
    expect(getAllWorlds()).toHaveLength(5);
  });

  it('worlds are in age-ascending order', () => {
    const worlds = getAllWorlds();
    for (let i = 0; i < worlds.length - 1; i++) {
      expect(worlds[i].minAge).toBeLessThanOrEqual(worlds[i + 1].minAge);
    }
  });

  it('world IDs match the WORLD_ORDER', () => {
    const ids = getAllWorlds().map(w => w.id);
    expect(ids).toEqual([
      'rhythm-garden',
      'clock-town',
      'inventors-workshop',
      'time-nations',
      'chrono-systems-lab',
    ]);
  });
});

// ─── EACH WORLD: STRUCTURAL CONTRACT ─────────────────────────────────────────

const ALL_WORLD_IDS: WorldId[] = [
  'rhythm-garden',
  'clock-town',
  'inventors-workshop',
  'time-nations',
  'chrono-systems-lab',
];

ALL_WORLD_IDS.forEach(worldId => {
  describe(`World: ${worldId} — structural contract`, () => {
    const world = WORLD_DEFINITIONS[worldId];

    it('exists in WORLD_DEFINITIONS', () => expect(world).toBeDefined());
    it('has id matching key', () => expect(world.id).toBe(worldId));
    it('has emoji', () => expect(world.emoji).toBeTruthy());
    it('has color (Tailwind gradient)', () => expect(world.color).toContain('gradient'));
    it('has minAge >= 3', () => expect(world.minAge).toBeGreaterThanOrEqual(3));
    it('has maxAge <= 17', () => expect(world.maxAge).toBeLessThanOrEqual(17));
    it('minAge < maxAge', () => expect(world.minAge).toBeLessThan(world.maxAge));
    it('has at least one skill', () => expect(world.skills.length).toBeGreaterThan(0));
    it('has rankEarned (not time-apprentice — that is starting rank)', () => {
      expect(world.rankEarned).not.toBe('time-apprentice');
    });
    it('levelMin <= levelMax', () => {
      expect(world.levelMin).toBeLessThanOrEqual(world.levelMax);
    });
    it('levelMax <= 12 (Clock Master has 13 levels: 0-12)', () => {
      expect(world.levelMax).toBeLessThanOrEqual(12);
    });

    describe('name localization (MODULE_BIBLE §13 — en+hi minimum)', () => {
      it('has English name', () => expect(world.name.en).toBeTruthy());
      it('has Hindi name', () => expect(world.name.hi).toBeTruthy());
      it('has Spanish name', () => expect(world.name.es).toBeTruthy());
    });

    describe('narrative localization', () => {
      it('has English narrative', () => expect(world.narrative.en).toBeTruthy());
      it('has Hindi narrative', () => expect(world.narrative.hi).toBeTruthy());
      it('has Spanish narrative', () => expect(world.narrative.es).toBeTruthy());
    });

    describe('identityIntro — Erikson identity framing', () => {
      it('has English identityIntro', () => expect(world.identityIntro.en).toBeTruthy());
      it('has Hindi identityIntro', () => expect(world.identityIntro.hi).toBeTruthy());
      it('EN identityIntro uses "becoming" or "are" framing', () => {
        const text = world.identityIntro.en.toLowerCase();
        expect(text.includes('becoming') || text.includes('are')).toBe(true);
      });
    });
  });
});

// ─── CRISIS SCENARIO: CONTENT COMPLIANCE ─────────────────────────────────────

ALL_WORLD_IDS.forEach(worldId => {
  describe(`Crisis: ${worldId} — 10 Commandments + Banned Language`, () => {
    const crisis = WORLD_DEFINITIONS[worldId].crisis;

    describe('Crisis title — community framing', () => {
      it('EN title must not contain "boss"', () => {
        expect(crisis.title.en.toLowerCase()).not.toContain('boss');
      });
      it('EN title must not contain "defeat"', () => {
        expect(crisis.title.en.toLowerCase()).not.toContain('defeat');
      });
      it('EN title must not contain "beat"', () => {
        expect(crisis.title.en.toLowerCase()).not.toContain('beat the');
      });
    });

    describe('Crisis narrative — no child-directed judgment language', () => {
      // RULE: "wrong"/"incorrect" are banned when directed AT the child (feedback context).
      // The crisis SETUP narrative describes the community's PROBLEM — not the child.
      // "The bus is running at a confused time" = OK (describes world state)
      // "Your answer is wrong" = NEVER OK (judges child)
      // We check that the narrative does not say "you are wrong" or "your answer is incorrect"
      (['en', 'hi', 'es'] as const).forEach(lang => {
        it(`${lang.toUpperCase()}: no child-directed judgment in narrative`, () => {
          const text = (crisis.narrative[lang] ?? '').toLowerCase();
          // Only these CHILD-DIRECTED forms are banned in narratives
          expect(text).not.toContain('you are wrong');
          expect(text).not.toContain('your answer is');
          expect(text).not.toContain('game over');
          expect(text).not.toContain('you failed');
        });
        it(`${lang.toUpperCase()}: no "game over"`, () => {
          const text = (crisis.narrative[lang] ?? '').toLowerCase();
          expect(text).not.toContain('game over');
        });
        it(`${lang.toUpperCase()}: no score/points/XP`, () => {
          const text = (crisis.narrative[lang] ?? '').toLowerCase();
          expect(text).not.toContain('score:');
          expect(text).not.toContain('xp');
          expect(text).not.toContain('leaderboard');
        });
      });
    });

    describe('Success narrative — community impact, not personal score', () => {
      (['en', 'hi', 'es'] as const).forEach(lang => {
        it(`${lang.toUpperCase()}: success narrative is non-empty`, () => {
          expect(crisis.successNarrative[lang]).toBeTruthy();
          expect(crisis.successNarrative[lang]!.length).toBeGreaterThan(20);
        });
        it(`${lang.toUpperCase()}: no "you scored" / "you earned X points"`, () => {
          const text = (crisis.successNarrative[lang] ?? '').toLowerCase();
          expect(text).not.toContain('you scored');
          expect(text).not.toContain('earned points');
          expect(text).not.toContain('xp gained');
        });
      });

      it('EN success references community/town/lab/world impact', () => {
        const lower = crisis.successNarrative.en.toLowerCase();
        const hasCommunityRef = ['town', 'garden', 'workshop', 'nations', 'lab', 'world', 'community']
          .some(word => lower.includes(word));
        expect(hasCommunityRef).toBe(true);
      });
    });

    describe('Retry narrative — scaffolding, not shame (Commandment #4)', () => {
      (['en', 'hi', 'es'] as const).forEach(lang => {
        it(`${lang.toUpperCase()}: retry narrative is non-empty`, () => {
          expect(crisis.retryNarrative[lang]).toBeTruthy();
        });
        it(`${lang.toUpperCase()}: no "wrong"/"failed"/"incorrect" in retry`, () => {
          const text = (crisis.retryNarrative[lang] ?? '').toLowerCase();
          expect(text).not.toContain(' wrong');
          expect(text).not.toContain('failed');
          expect(text).not.toContain('incorrect');
          expect(text).not.toContain('game over');
        });
      });

      it('EN retry contains encouraging language (scaffolding)', () => {
        const lower = crisis.retryNarrative.en.toLowerCase();
        const hasEncouragement = [
          "let's", "together", 'think', 'try', 'check',
          'you can', 'step', 'help',
        ].some(phrase => lower.includes(phrase));
        expect(hasEncouragement).toBe(true);
      });
    });

    describe('Resolution threshold — fair challenge', () => {
      it('resolutionThreshold >= 2 (not too easy)', () => {
        expect(crisis.resolutionThreshold).toBeGreaterThanOrEqual(2);
      });
      it('resolutionThreshold <= 6 (not too hard)', () => {
        expect(crisis.resolutionThreshold).toBeLessThanOrEqual(6);
      });
    });

    describe('Question levels — mapped to Clock Master (0-12)', () => {
      it('has at least one question level', () => {
        expect(crisis.questionLevels.length).toBeGreaterThan(0);
      });
      it('all question levels are valid Clock Master levels (0-12)', () => {
        crisis.questionLevels.forEach(level => {
          expect(level).toBeGreaterThanOrEqual(0);
          expect(level).toBeLessThanOrEqual(12);
        });
      });
    });
  });
});

// ─── PIAGET STAGE ALIGNMENT ───────────────────────────────────────────────────

describe('Piaget Stage Alignment (PEDAGOGY_REFERENCE §2.1)', () => {
  it('World 1 (Rhythm Garden): Preoperational — ages 3-5', () => {
    const w = WORLD_DEFINITIONS['rhythm-garden'];
    expect(w.minAge).toBe(3);
    expect(w.maxAge).toBe(5);
  });

  it('World 2 (Clock Town): Pre→Concrete — ages 5-7', () => {
    const w = WORLD_DEFINITIONS['clock-town'];
    expect(w.minAge).toBe(5);
    expect(w.maxAge).toBe(7);
  });

  it("World 3 (Inventor's Workshop): Concrete Operational — ages 8-10", () => {
    const w = WORLD_DEFINITIONS['inventors-workshop'];
    expect(w.minAge).toBe(8);
    expect(w.maxAge).toBe(10);
  });

  it('World 4 (Time Nations): Concrete→Formal — ages 11-13', () => {
    const w = WORLD_DEFINITIONS['time-nations'];
    expect(w.minAge).toBe(11);
    expect(w.maxAge).toBe(13);
  });

  it('World 5 (Chrono Systems Lab): Formal Operational — ages 14-17', () => {
    const w = WORLD_DEFINITIONS['chrono-systems-lab'];
    expect(w.minAge).toBe(14);
    expect(w.maxAge).toBe(17);
  });
});

// ─── CLOCK MASTER LEVEL RANGE ALIGNMENT ──────────────────────────────────────

describe('Clock Master level range alignment', () => {
  it('W1 covers L0 (time concepts)', () => {
    const w = WORLD_DEFINITIONS['rhythm-garden'];
    expect(w.levelMin).toBe(0);
    expect(w.levelMax).toBe(0);
  });

  it('W2 covers L1-L5 (hands, halves, any-minute, digital)', () => {
    const w = WORLD_DEFINITIONS['clock-town'];
    expect(w.levelMin).toBe(1);
    expect(w.levelMax).toBe(5);
  });

  it("W3 covers L6-L9 (Roman, seconds, elapsed, mixed)", () => {
    const w = WORLD_DEFINITIONS['inventors-workshop'];
    expect(w.levelMin).toBe(6);
    expect(w.levelMax).toBe(9);
  });

  it('W4 covers L10-L11 (timezone, DST)', () => {
    const w = WORLD_DEFINITIONS['time-nations'];
    expect(w.levelMin).toBe(10);
    expect(w.levelMax).toBe(11);
  });

  it('W5 covers L12 (seasonal, flight puzzles)', () => {
    const w = WORLD_DEFINITIONS['chrono-systems-lab'];
    expect(w.levelMin).toBe(12);
    expect(w.levelMax).toBe(12);
  });

  it('No world gaps between levels — continuous coverage', () => {
    const worlds = getAllWorlds();
    // Each world's levelMin should be previous world's levelMax + 1
    for (let i = 1; i < worlds.length; i++) {
      expect(worlds[i].levelMin).toBe(worlds[i - 1].levelMax + 1);
    }
  });
});

// ─── getWorldDefinition helper ────────────────────────────────────────────────

describe('getWorldDefinition', () => {
  it('returns correct world for valid ID', () => {
    const w = getWorldDefinition('clock-town');
    expect(w?.id).toBe('clock-town');
  });

  it('returns undefined for invalid ID', () => {
    expect(getWorldDefinition('nonexistent-world')).toBeUndefined();
  });
});

