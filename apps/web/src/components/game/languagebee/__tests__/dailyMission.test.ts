// @languagebee-mode
import { describe, it, expect } from 'vitest';
import {
  composeDailyMission,
  daySeedFromDate,
  MISSION_LENGTH_BY_BAND,
  MISSION_THEME_KEYS,
} from '../engine/dailyMission';
import { selectWorlds } from '../domain/worldRegistry';
import { PILOT_CONFIG } from '../domain/pilotConfig';
import type { AgeBand } from '@pequemente/shared/types/languagebee';

const ALL_BANDS: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];

describe('composeDailyMission — shape & bounds (AC1.1)', () => {
  it('gives a 3-5 child a single-world mission', () => {
    const mission = composeDailyMission('3-5', 'A1', 0);
    expect(mission).not.toBeNull();
    expect(mission!.worlds.length).toBe(1);
  });

  it('never exceeds the band mission length or playable count', () => {
    for (const band of ALL_BANDS) {
      const { playable } = selectWorlds(band, 'A2');
      const mission = composeDailyMission(band, 'A2', 3);
      const cap = Math.min(MISSION_LENGTH_BY_BAND[band], playable.length);
      expect(mission!.worlds.length).toBe(cap);
    }
  });

  it('always carries a themed reason from the pool', () => {
    const mission = composeDailyMission('8-10', 'A2', 5);
    expect(MISSION_THEME_KEYS).toContain(mission!.themeKey);
  });

  it('orders the arc warm-up → stretch (non-decreasing cognitive depth)', () => {
    const mission = composeDailyMission('11-13', 'A2', 2);
    const ids = mission!.worlds.map(w => w.id);
    // Every adjacent pair is ordered low→high (compareGameBloomDepth <= 0).
    for (let i = 1; i < ids.length; i++) {
      const prev = mission!.worlds[i - 1];
      const curr = mission!.worlds[i];
      // depth(prev) <= depth(curr)
      expect(['vocabulary-valley', 'grammar-grove', 'challenge-peak', 'expression-heights']
        .indexOf(prev.region))
        .toBeLessThanOrEqual(
          ['vocabulary-valley', 'grammar-grove', 'challenge-peak', 'expression-heights']
            .indexOf(curr.region));
    }
  });

  it('only ever selects worlds that are playable for the child', () => {
    const { playable } = selectWorlds('8-10', 'A2');
    const playableIds = new Set(playable.map(w => w.id));
    const mission = composeDailyMission('8-10', 'A2', 1);
    for (const w of mission!.worlds) {
      expect(playableIds.has(w.id)).toBe(true);
    }
  });
});

describe('composeDailyMission — daily variety (deterministic)', () => {
  it('keeps pilot missions inside the approved world set', () => {
    const mission = composeDailyMission('8-10', 'A2', 4, PILOT_CONFIG.worlds);

    expect(mission).not.toBeNull();
    expect(mission!.worlds.every(w => PILOT_CONFIG.worlds.some(id => id === w.id))).toBe(true);
  });

  it('rotates the chosen world(s) across days when more are playable than fit', () => {
    // 3-5 has 3 playable, mission length 1 → each seed surfaces a different lead.
    const lead = (seed: number) => composeDailyMission('3-5', 'A1', seed)!.worlds[0].id;
    const leads = new Set([lead(0), lead(1), lead(2)]);
    expect(leads.size).toBeGreaterThan(1);
  });

  it('is stable for the same seed', () => {
    const a = composeDailyMission('11-13', 'A2', 7);
    const b = composeDailyMission('11-13', 'A2', 7);
    expect(a!.worlds.map(w => w.id)).toEqual(b!.worlds.map(w => w.id));
    expect(a!.themeKey).toBe(b!.themeKey);
  });
});

describe('daySeedFromDate', () => {
  it('returns day-of-year (1 on Jan 1, 32 on Feb 1)', () => {
    expect(daySeedFromDate(new Date(Date.UTC(2025, 0, 1)))).toBe(1);
    expect(daySeedFromDate(new Date(Date.UTC(2025, 1, 1)))).toBe(32);
  });
});
