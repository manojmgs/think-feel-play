/**
 * Santa's Delivery — Engine unit tests.
 */
import { describe, it, expect } from 'vitest';
import {
  createInitialState,
  findConnectingEdges,
  resolveEdgeForHop,
  isLevelComplete,
  projectRouteCost,
} from '../engine/santaEngine';
import { getLevelById, ALL_LEVELS, getNextLevel } from '../engine/levels';
import {
  getEfficiencyMessage,
  formatTime,
  formatPlanningTime,
  calculateOverallEfficiency,
  getPlanningInsight,
} from '../engine/efficiencyCalculator';
import { VEHICLES, SANTA_THEME, PATH_INFO } from '../engine/constants';

// ── State Engine ────────────────────────────────────────────────────────────

describe('createInitialState', () => {
  it('creates correct initial state for explorer-1', () => {
    const level = getLevelById('explorer-1')!;
    const state = createInitialState(level);

    expect(state.currentNode).toBe('start');
    expect(state.visitedNodes).toEqual(['start']);
    expect(state.selectedPath).toEqual(['start']);
    expect(state.selectedEdges).toEqual([]);
    expect(state.deliveredGifts).toBe(0);
    expect(state.totalGifts).toBe(1);
    expect(state.timeRemaining).toBeNull();
    expect(state.budgetRemaining).toBeNull();
    expect(state.currentVehicle).toBe('walk');
    expect(state.phase).toBe('planning');
  });

  it('sets timeRemaining for timed levels', () => {
    const level = getLevelById('strategist-1')!;
    const state = createInitialState(level);
    expect(state.timeRemaining).toBe(20);
  });
});

describe('findConnectingEdges', () => {
  it('finds edges between two connected nodes', () => {
    const level = getLevelById('planner-1')!;
    const edges = findConnectingEdges(level.edges, 'start', 'house1');
    expect(edges.length).toBe(2);
    expect(edges[0].baseTime).toBeLessThanOrEqual(edges[1].baseTime);
  });

  it('excludes blocked edges', () => {
    const level = getLevelById('strategist-2')!;
    const edges = findConnectingEdges(level.edges, 'house1', 'house2');
    expect(edges.length).toBe(0);
  });
});

describe('resolveEdgeForHop', () => {
  it('returns explicit edge when provided', () => {
    const level = getLevelById('planner-1')!;
    const edge = resolveEdgeForHop(level.edges, 'start', 'house1', 'e2');
    expect(edge?.id).toBe('e2');
    expect(edge?.type).toBe('snowy');
  });

  it('falls back to shortest when no explicit ID', () => {
    const level = getLevelById('planner-1')!;
    const edge = resolveEdgeForHop(level.edges, 'start', 'house1', undefined);
    expect(edge?.id).toBe('e1');
  });
});

describe('isLevelComplete', () => {
  it('returns true when all houses visited', () => {
    const level = getLevelById('explorer-1')!;
    expect(isLevelComplete(level, ['start', 'house1'])).toBe(true);
  });

  it('stays complete even when over the time budget (deliver-all = success)', () => {
    const level = getLevelById('strategist-1')!;
    const allNodes = level.nodes.map(n => n.id);
    expect(isLevelComplete(level, allNodes)).toBe(true);
  });

  it('returns false when not all houses visited', () => {
    const level = getLevelById('explorer-2')!;
    expect(isLevelComplete(level, ['start', 'house1'])).toBe(false);
  });
});

describe('projectRouteCost', () => {
  // optimizer-2: start→house1→house3→house2, three clear 6s hops.
  const level = getLevelById('optimizer-2')!;
  const route = ['start', 'house1', 'house3', 'house2'];

  it('a faster vehicle lowers time but raises cost (the trade-off is real)', () => {
    // walk: 6+6+6 = 18s, no per-move cost
    expect(projectRouteCost(level, route, [], 'walk')).toEqual({ time: 18, cost: 0 });
    // slowSleigh ×1.5: 4+4+4 = 12s, costPerMove 1 × 3 hops = 3
    expect(projectRouteCost(level, route, [], 'slowSleigh')).toEqual({ time: 12, cost: 3 });
  });

  it('matches the authored par on the optimal vehicle (honest meter)', () => {
    const p = projectRouteCost(level, route, [], 'slowSleigh');
    expect(p.time).toBe(level.optimalTime);
    expect(p.cost).toBe(level.optimalCost);
  });

  it('honours the explicitly selected edge on parallel routes', () => {
    // optimizer-1: toll (4s/5🪙, ×1.5) vs snowy (10s/0🪙, ×0.7)
    const opt1 = getLevelById('optimizer-1')!;
    const toll = projectRouteCost(opt1, ['start', 'house1'], ['e2'], 'walk');
    const snow = projectRouteCost(opt1, ['start', 'house1'], ['e1'], 'walk');
    expect(toll).toEqual({ time: 3, cost: 5 });
    expect(snow).toEqual({ time: 14, cost: 0 });
  });
});

// ── Levels ──────────────────────────────────────────────────────────────────

describe('levels', () => {
  it('ALL_LEVELS has entries', () => {
    expect(ALL_LEVELS.length).toBeGreaterThan(0);
  });

  it('getNextLevel returns next level', () => {
    const next = getNextLevel('explorer-1');
    expect(next?.id).toBe('explorer-2');
  });

  it('getNextLevel returns undefined for last level', () => {
    const last = ALL_LEVELS[ALL_LEVELS.length - 1];
    expect(getNextLevel(last.id)).toBeUndefined();
  });
});

// ── Efficiency Calculator ───────────────────────────────────────────────────

describe('formatTime', () => {
  it('formats seconds only', () => expect(formatTime(45)).toBe('45s'));
  it('formats minutes + seconds', () => expect(formatTime(75)).toBe('1m 15s'));
});

describe('formatPlanningTime', () => {
  it('handles sub-second', () => expect(formatPlanningTime(500)).toBe('< 1 second'));
  it('handles plural', () => expect(formatPlanningTime(5000)).toBe('5 seconds'));
  it('handles singular', () => expect(formatPlanningTime(1000)).toBe('1 second'));
});

describe('getEfficiencyMessage', () => {
  it('returns encouraging message when incomplete', () => {
    const info = getEfficiencyMessage(50, false);
    expect(info.emoji).toBeTruthy();
    expect(info.message).toContain('house');
  });

  it('returns perfect message for 95+', () => {
    const info = getEfficiencyMessage(98, true);
    expect(info.message).toBe('Perfect route!');
  });
});

describe('calculateOverallEfficiency', () => {
  it('caps at 100', () => {
    const result = calculateOverallEfficiency({
      timeEfficiency: 100,
      costEfficiency: 100,
      deliveredGifts: 3,
      totalHouses: 3,
      completed: true,
      planningTimeMs: 35000,
      pathsConsidered: 6,
    });
    expect(result).toBeLessThanOrEqual(100);
  });

  it('scales by delivery rate', () => {
    const full = calculateOverallEfficiency({
      timeEfficiency: 80,
      costEfficiency: 80,
      deliveredGifts: 3,
      totalHouses: 3,
      completed: true,
      planningTimeMs: 5000,
      pathsConsidered: 1,
    });
    const partial = calculateOverallEfficiency({
      timeEfficiency: 80,
      costEfficiency: 80,
      deliveredGifts: 1,
      totalHouses: 3,
      completed: false,
      planningTimeMs: 5000,
      pathsConsidered: 1,
    });
    expect(full).toBeGreaterThan(partial);
  });
});

describe('getPlanningInsight', () => {
  it('returns quick-start message for rush', () => {
    const msg = getPlanningInsight(2000, 1, false, 0);
    expect(msg).toContain('Quick start');
  });
});

// ── Constants ───────────────────────────────────────────────────────────────

describe('constants', () => {
  it('VEHICLES has all vehicle types', () => {
    expect(Object.keys(VEHICLES)).toEqual(['walk', 'slowSleigh', 'fastCar', 'rocket']);
  });

  it('SANTA_THEME has required colors', () => {
    expect(SANTA_THEME.santaSuit).toBeTruthy();
    expect(SANTA_THEME.background).toBeTruthy();
  });

  it('PATH_INFO has all path types', () => {
    expect(Object.keys(PATH_INFO)).toEqual(['clear', 'snowy', 'icy', 'toll', 'blocked']);
  });
});

