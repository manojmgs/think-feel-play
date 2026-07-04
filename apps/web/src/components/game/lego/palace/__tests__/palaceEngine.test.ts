/**
 * Ariel Palace — engine + plan compliance tests.
 *
 * Verifies the dependency-graph placement rules, the adaptive dials, and
 * pedagogy compliance (shame-free copy, no extrinsic rewards, ordered build).
 */

import { describe, expect, it } from 'vitest';
import { PALACE_LEVELS, PALACE_PARTS, PalacePartId, loc } from '../palacePlan';
import {
  arePrerequisitesMet,
  ageToPalaceBand,
  evaluatePlacement,
  getBlueprintMode,
  getDefaultInteractionMode,
  getHelpSpeed,
  getHelpTier,
  getLevelNumbers,
  getNextPart,
  getPartsForLevel,
  getPlaceableParts,
  getPlacementStyle,
  isLevelComplete,
} from '../palaceEngine';

const ALL_IDS = PALACE_PARTS.map((p) => p.id);

describe('palace plan structure', () => {
  it('has five ordered chapters', () => {
    expect(getLevelNumbers()).toEqual([1, 2, 3, 4, 5]);
    expect(PALACE_LEVELS).toHaveLength(5);
  });

  it('uses unique, contiguous build orders starting at 1', () => {
    const orders = PALACE_PARTS.map((p) => p.order).sort((a, b) => a - b);
    expect(new Set(orders).size).toBe(orders.length);
    orders.forEach((o, i) => expect(o).toBe(i + 1));
  });

  it('only references prerequisites that appear earlier in the build order', () => {
    for (const part of PALACE_PARTS) {
      for (const req of part.requires) {
        const reqPart = PALACE_PARTS.find((p) => p.id === req);
        expect(reqPart, `unknown prerequisite ${req}`).toBeDefined();
        expect(reqPart!.order).toBeLessThan(part.order);
      }
    }
  });

  it('always provides an English string with optional locales', () => {
    for (const part of PALACE_PARTS) {
      expect(part.label.en.length).toBeGreaterThan(0);
      expect(part.hint.en.length).toBeGreaterThan(0);
      expect(part.cause.en.length).toBeGreaterThan(0);
    }
    for (const level of PALACE_LEVELS) {
      expect(level.title.en.length).toBeGreaterThan(0);
      expect(level.praise.en.length).toBeGreaterThan(0);
    }
  });

  it('falls back to English for an unknown locale', () => {
    expect(loc(PALACE_PARTS[0].label, 'xx')).toBe(PALACE_PARTS[0].label.en);
  });
});

describe('pedagogy compliance', () => {
  const banned = /\b(wrong|incorrect|game over|points?|score|stars?|badges?|xp|streak)\b/i;

  it('never uses shaming or extrinsic-reward language in child-facing copy', () => {
    const strings: string[] = [];
    for (const part of PALACE_PARTS) {
      strings.push(part.label.en, part.hint.en, part.cause.en);
    }
    for (const level of PALACE_LEVELS) {
      strings.push(level.title.en, level.intro.en, level.praise.en);
    }
    for (const s of strings) {
      expect(banned.test(s), `banned language in: "${s}"`).toBe(false);
    }
  });
});

describe('placement rules (partial-order dependency graph)', () => {
  it('suggests the clamshell base first', () => {
    expect(getNextPart(1, [])?.id).toBe('clamshell');
  });

  it('blocks a part until its prerequisites are placed', () => {
    const result = evaluatePlacement('body', []);
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toBe('missing_required');
      expect(result.missing).toContain('clamshell');
    }
  });

  it('allows a part once prerequisites are met', () => {
    expect(evaluatePlacement('body', ['clamshell']).valid).toBe(true);
  });

  it('rejects placing an already-placed part', () => {
    const result = evaluatePlacement('clamshell', ['clamshell']);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.reason).toBe('already-placed');
  });

  it('requires the spire to wait for the center dome within chapter 4', () => {
    const placedThroughCenterTower = PALACE_PARTS.filter((p) => p.level <= 2).map((p) => p.id);
    expect(evaluatePlacement('spire', placedThroughCenterTower).valid).toBe(false);
    expect(arePrerequisitesMet(PALACE_PARTS.find((p) => p.id === 'spire')!, [...placedThroughCenterTower, 'center-dome'])).toBe(true);
  });

  it('lets friends arrive only after the palace is finished', () => {
    const withoutFriends = ALL_IDS.filter((id) => id !== 'friends');
    expect(evaluatePlacement('friends', withoutFriends.filter((id) => id !== 'spire')).valid).toBe(false);
    expect(evaluatePlacement('friends', withoutFriends).valid).toBe(true);
  });

  it('completes each chapter when all its parts are placed, in sequence', () => {
    let placed: PalacePartId[] = [];
    for (const lvl of getLevelNumbers()) {
      // Place this chapter's parts respecting intra-chapter prerequisites.
      let guard = 0;
      while (!isLevelComplete(lvl, placed) && guard < 20) {
        const placeable = getPlaceableParts(lvl, placed);
        expect(placeable.length, `stuck on chapter ${lvl}`).toBeGreaterThan(0);
        placed = [...placed, placeable[0].id];
        guard += 1;
      }
      expect(isLevelComplete(lvl, placed)).toBe(true);
    }
    expect(placed).toHaveLength(PALACE_PARTS.length);
  });
});

describe('adaptive dials', () => {
  it('gives younger children help sooner (Dial 2)', () => {
    const young = getHelpSpeed('3-5');
    const older = getHelpSpeed('8-10');
    expect(young.glow).toBeLessThan(older.glow);
  });

  it('shows no help before the first miss', () => {
    expect(getHelpTier({ missCount: 0, age: '6-7', strictness: 'gentle' })).toBe('none');
  });

  it('offers a cause-and-effect line on the first miss', () => {
    expect(getHelpTier({ missCount: 1, age: '6-7', strictness: 'gentle' })).toBe('cause-effect');
  });

  it('escalates to glowing the correct piece after repeated misses', () => {
    expect(getHelpTier({ missCount: 3, age: '6-7', strictness: 'gentle' })).toBe('glow');
  });

  it('delays escalated help in firmer chapters to protect productive struggle (Dial 1)', () => {
    // Same miss count: a gentle chapter escalates to a visual highlight,
    // while a firm chapter still only offers the cause-and-effect line.
    const gentle = getHelpTier({ missCount: 3, age: '8-10', strictness: 'gentle' });
    const firm = getHelpTier({ missCount: 3, age: '8-10', strictness: 'firm' });
    expect(gentle).toBe('highlight');
    expect(firm).toBe('cause-effect');
  });

  it('never fails in the free final chapter', () => {
    expect(getHelpTier({ missCount: 5, age: '3-5', strictness: 'free' })).toBe('none');
  });

  it('drops to calm co-build assist on rage/freeze', () => {
    expect(getHelpTier({ missCount: 0, age: '8-10', strictness: 'firm', rageOrFreeze: true })).toBe('assist');
  });
});

describe('chapter part grouping', () => {
  it('assigns every part to exactly one chapter', () => {
    const counted = getLevelNumbers().reduce((sum, lvl) => sum + getPartsForLevel(lvl).length, 0);
    expect(counted).toBe(PALACE_PARTS.length);
  });
});

describe('interaction mode default', () => {
  it('defaults young children to accessible tap placement', () => {
    expect(getDefaultInteractionMode('3-5')).toBe('tap');
    expect(getDefaultInteractionMode('6-7')).toBe('tap');
  });

  it('offers drag from age eight and up', () => {
    expect(getDefaultInteractionMode('8-10')).toBe('drag');
    expect(getDefaultInteractionMode('11-13')).toBe('drag');
    expect(getDefaultInteractionMode('14-18')).toBe('drag');
  });
});

describe('age → canonical band mapping', () => {
  it('maps real ages to canonical bands (age 5 is protected as 3-5)', () => {
    expect(ageToPalaceBand(4)).toBe('3-5');
    expect(ageToPalaceBand(5)).toBe('3-5');
    expect(ageToPalaceBand(7)).toBe('6-7');
    expect(ageToPalaceBand(9)).toBe('8-10');
    expect(ageToPalaceBand(12)).toBe('11-13');
    expect(ageToPalaceBand(16)).toBe('14-18');
  });

  it('defaults to the protective young band when age is missing', () => {
    expect(ageToPalaceBand(undefined)).toBe('6-7');
    expect(ageToPalaceBand(Number.NaN)).toBe('6-7');
  });
});

describe('blueprint reveal by age', () => {
  it('shows more guidance to younger children and none to teens', () => {
    expect(getBlueprintMode('3-5')).toBe('full');
    expect(getBlueprintMode('6-7')).toBe('region');
    expect(getBlueprintMode('8-10')).toBe('next-socket');
    expect(getBlueprintMode('11-13')).toBe('minimal');
    expect(getBlueprintMode('14-18')).toBe('none');
  });
});

describe('placement style by age', () => {
  it('floats loose drops back for the youngest and allows trials from 8+', () => {
    expect(getPlacementStyle('3-5')).toBe('float-back');
    expect(getPlacementStyle('6-7')).toBe('float-back');
    expect(getPlacementStyle('8-10')).toBe('trial');
    expect(getPlacementStyle('14-18')).toBe('trial');
  });
});
