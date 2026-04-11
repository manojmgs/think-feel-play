/**
 * IDENTITY ENGINE — Comprehensive Tests
 *
 * Validates the "Time Architect" progression system.
 * Per Erikson (PEDAGOGY_REFERENCE §2.2):
 * - Identity is conferred ("You ARE"), never earned ("You GOT")
 * - Identity grows through mastery experience, not points
 *
 * MODULE_BIBLE Commandment #3: No extrinsic rewards
 * MODULE_BIBLE Commandment #5: Build Identity
 */
import { describe, expect, it } from 'vitest';
import {
  getRankInfo,
  getRankForWorld,
  deriveIdentityRank,
  getIdentityStatement,
  getNextRank,
} from '../engine/identityEngine';
import { createInitialTimeQuestState } from '../types/core';
import { completeWorld } from '../engine/worldGating';
import type { IdentityRank, WorldId } from '../types/core';

// ─── getRankInfo ──────────────────────────────────────────────────────────────

describe('getRankInfo — rank metadata completeness', () => {
  const allRanks: IdentityRank[] = [
    'time-apprentice', 'rhythm-keeper', 'clock-keeper',
    'time-inventor', 'time-ambassador', 'time-architect',
  ];

  allRanks.forEach(rank => {
    describe(`Rank: ${rank}`, () => {
      it('has English title', () => {
        expect(getRankInfo(rank).title.en).toBeTruthy();
      });
      it('has Hindi title (P0 localization)', () => {
        expect(getRankInfo(rank).title.hi).toBeTruthy();
      });
      it('has Spanish title (P1 localization)', () => {
        expect(getRankInfo(rank).title.es).toBeTruthy();
      });
      it('has emoji', () => {
        expect(getRankInfo(rank).emoji).toBeTruthy();
      });
      it('has English description', () => {
        expect(getRankInfo(rank).description.en).toBeTruthy();
      });
    });
  });
});

// ─── getRankForWorld ──────────────────────────────────────────────────────────

describe('getRankForWorld — world → rank mapping', () => {
  it('Rhythm Garden → rhythm-keeper', () => {
    expect(getRankForWorld('rhythm-garden')).toBe('rhythm-keeper');
  });
  it('Clock Town → clock-keeper', () => {
    expect(getRankForWorld('clock-town')).toBe('clock-keeper');
  });
  it("Inventor's Workshop → time-inventor", () => {
    expect(getRankForWorld('inventors-workshop')).toBe('time-inventor');
  });
  it('Time Nations → time-ambassador', () => {
    expect(getRankForWorld('time-nations')).toBe('time-ambassador');
  });
  it('Chrono Systems Lab → time-architect (ultimate)', () => {
    expect(getRankForWorld('chrono-systems-lab')).toBe('time-architect');
  });
});

// ─── deriveIdentityRank ───────────────────────────────────────────────────────

describe('deriveIdentityRank — derived from mastery, not stored points', () => {
  it('fresh state → time-apprentice (starting identity)', () => {
    expect(deriveIdentityRank(createInitialTimeQuestState())).toBe('time-apprentice');
  });

  it('W1 complete → rhythm-keeper', () => {
    const s = completeWorld('rhythm-garden', 0.9, createInitialTimeQuestState());
    expect(deriveIdentityRank(s)).toBe('rhythm-keeper');
  });

  it('W2 complete → clock-keeper (rank advances with mastery)', () => {
    let s = createInitialTimeQuestState();
    s = completeWorld('rhythm-garden', 0.9, s);
    s = completeWorld('clock-town', 0.85, s);
    expect(deriveIdentityRank(s)).toBe('clock-keeper');
  });

  it('W3 complete → time-inventor', () => {
    let s = createInitialTimeQuestState();
    (['rhythm-garden', 'clock-town', 'inventors-workshop'] as WorldId[]).forEach(w => {
      s = completeWorld(w, 0.9, s);
    });
    expect(deriveIdentityRank(s)).toBe('time-inventor');
  });

  it('W4 complete → time-ambassador', () => {
    let s = createInitialTimeQuestState();
    (['rhythm-garden', 'clock-town', 'inventors-workshop', 'time-nations'] as WorldId[]).forEach(w => {
      s = completeWorld(w, 0.9, s);
    });
    expect(deriveIdentityRank(s)).toBe('time-ambassador');
  });

  it('W5 complete → time-architect (highest rank)', () => {
    let s = createInitialTimeQuestState();
    const all: WorldId[] = ['rhythm-garden', 'clock-town', 'inventors-workshop', 'time-nations', 'chrono-systems-lab'];
    all.forEach(w => { s = completeWorld(w, 0.9, s); });
    expect(deriveIdentityRank(s)).toBe('time-architect');
  });

  it('derive is consistent with stored rank', () => {
    let s = createInitialTimeQuestState();
    s = completeWorld('rhythm-garden', 0.8, s);
    expect(deriveIdentityRank(s)).toBe(s.identityRank);
  });
});

// ─── getIdentityStatement ─────────────────────────────────────────────────────

describe('getIdentityStatement — Erikson identity framing ("You ARE", not "You EARNED")', () => {
  const ranks: IdentityRank[] = [
    'time-apprentice', 'rhythm-keeper', 'clock-keeper',
    'time-inventor', 'time-ambassador', 'time-architect',
  ];

  describe('Ages 3-7 (simplified, celebratory)', () => {
    ranks.forEach(rank => {
      it(`rank ${rank}: English statement for age 5 includes "You are"`, () => {
        const stmt = getIdentityStatement(rank, 5);
        expect(stmt.en.toLowerCase()).toContain('you are');
      });

      it(`rank ${rank}: Hindi statement for age 5 present`, () => {
        const stmt = getIdentityStatement(rank, 5);
        expect(stmt.hi).toBeTruthy();
      });
    });
  });

  describe('Ages 8+ (identity-grounded framing)', () => {
    ranks.forEach(rank => {
      it(`rank ${rank}: English statement for age 12 present and non-empty`, () => {
        const stmt = getIdentityStatement(rank, 12);
        expect(stmt.en).toBeTruthy();
        expect(stmt.en.length).toBeGreaterThan(10);
      });
    });
  });

  describe('Identity framing — NEVER uses extrinsic reward language', () => {
    const BANNED_REWARD_WORDS = ['earned', 'scored', 'points', 'badge', 'xp', 'reward', 'won'];
    ranks.forEach(rank => {
      it(`rank ${rank} statement (age 10) contains no extrinsic reward language`, () => {
        const stmt = getIdentityStatement(rank, 10);
        const lower = stmt.en.toLowerCase();
        BANNED_REWARD_WORDS.forEach(word => {
          expect(lower, `Found banned word "${word}" in identity statement`).not.toContain(word);
        });
      });
    });
  });
});

// ─── getNextRank ──────────────────────────────────────────────────────────────

describe('getNextRank — progression chain', () => {
  it('time-apprentice → rhythm-keeper', () => {
    expect(getNextRank('time-apprentice')).toBe('rhythm-keeper');
  });
  it('rhythm-keeper → clock-keeper', () => {
    expect(getNextRank('rhythm-keeper')).toBe('clock-keeper');
  });
  it('clock-keeper → time-inventor', () => {
    expect(getNextRank('clock-keeper')).toBe('time-inventor');
  });
  it('time-inventor → time-ambassador', () => {
    expect(getNextRank('time-inventor')).toBe('time-ambassador');
  });
  it('time-ambassador → time-architect', () => {
    expect(getNextRank('time-ambassador')).toBe('time-architect');
  });
  it('time-architect → null (at maximum rank)', () => {
    expect(getNextRank('time-architect')).toBeNull();
  });
});

