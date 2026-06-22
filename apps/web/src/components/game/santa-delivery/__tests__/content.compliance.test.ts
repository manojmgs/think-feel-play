/**
 * Santa's Delivery — Content compliance tests.
 *
 * TEST_BIBLE Rule 10: every assessable artifact carries enough metadata
 * to be auditable. For Santa's Delivery (skill = LOGIC_STRATEGIC /
 * LOGIC_PROBLEM_SOLVING) the assessable artifact is the LEVEL.
 *
 * This test asserts:
 *   1. Every level is reachable end-to-end (no dangling houses).
 *   2. Authored `optimalTime` is not less than the true optimum given
 *      the available vehicles. (Allowing slack: authored optimum may be
 *      higher than the absolute minimum if it is meant to be solved with
 *      a default vehicle — we check `walk` here.)
 *   3. Authored `optimalRoute` actually visits every house and is
 *      traversable on the graph.
 *   4. No level uses banned identity language ("Wrong", "Game Over",
 *      "Incorrect", "Failed") in player-facing fields.
 *   5. qualityRank derivation never returns isCorrect-style booleans.
 */
import { describe, it, expect } from 'vitest';
import { ALL_LEVELS } from '../engine/levels';
import {
  allHousesReachable,
  dijkstra,
  buildAdjacency,
  evaluateRoute,
} from '../engine/graphAlgorithms';
import { deriveQualityRank } from '../engine/qualityRank';

const BANNED = [/\bwrong\b/i, /\bincorrect\b/i, /\bgame\s*over\b/i, /\bfailed?\b/i];

/**
 * Levels designed as "deliver-as-many-as-possible-under-pressure" exercises
 * intentionally do NOT include every house in `optimalRoute`. They need a
 * different completion contract (subset selection) which is a separate
 * pedagogy ticket. Until then, exempt them from full-coverage assertions.
 *
 * TODO(MODULE_BIBLE §7): land subset-selection completion + reflection
 * gate, then remove these waivers.
 */
const SUBSET_SELECTION_WAIVERS = new Set<string>(['challenger-1']);

describe('content compliance: every level is solvable', () => {
  ALL_LEVELS.forEach((level) => {
    it(`${level.id}: every non-start node reachable from start`, () => {
      expect(allHousesReachable(level.nodes, level.edges)).toBe(true);
    });
  });
});

describe('content compliance: authored optimalRoute is valid', () => {
  ALL_LEVELS.forEach((level) => {
    it(`${level.id}: optimalRoute is traversable end-to-end`, () => {
      const r = evaluateRoute(level.edges, level.optimalRoute, 'walk');
      expect(r.traversable).toBe(true);
    });

    const test = SUBSET_SELECTION_WAIVERS.has(level.id) ? it.skip : it;
    test(`${level.id}: optimalRoute visits every house`, () => {
      const houses = level.nodes.filter((n) => n.type !== 'start').map((n) => n.id);
      houses.forEach((h) => expect(level.optimalRoute).toContain(h));
    });
  });
});

describe('content compliance: optimalTime is consistent with graph', () => {
  // For multi-house levels we cannot easily verify TSP optimality without
  // a full solver — but we CAN sanity-check that the authored optimum is
  // at least as large as the BFS lower bound (every house must be reached).
  ALL_LEVELS.forEach((level) => {
    const test = SUBSET_SELECTION_WAIVERS.has(level.id) ? it.skip : it;
    test(`${level.id}: optimalTime ≥ farthest-house Dijkstra distance (walk)`, () => {
      const adj = buildAdjacency(level.nodes, level.edges);
      const houses = level.nodes.filter((n) => n.type !== 'start');
      let maxDist = 0;
      for (const h of houses) {
        const r = dijkstra(adj, 'start', h.id, 'walk');
        expect(r).not.toBeNull();
        if (r!.distance > maxDist) maxDist = r!.distance;
      }
      expect(level.optimalTime).toBeGreaterThanOrEqual(maxDist);
    });
  });
});

describe('content compliance: no banned language in level text', () => {
  ALL_LEVELS.forEach((level) => {
    it(`${level.id}: name & hint avoid banned words`, () => {
      const samples = [level.name, level.hint ?? ''];
      for (const s of samples) {
        for (const re of BANNED) {
          expect(s).not.toMatch(re);
        }
      }
    });
  });
});

describe('content compliance: qualityRank contract', () => {
  it('returns 0|1|2|3 — never a boolean', () => {
    const samples = [
      { completed: false, overallEfficiency: 0 },
      { completed: true, overallEfficiency: 30 },
      { completed: true, overallEfficiency: 80 },
      { completed: true, overallEfficiency: 100 },
    ];
    samples.forEach((s) => {
      const r = deriveQualityRank(s);
      expect(typeof r).toBe('number');
      expect([0, 1, 2, 3]).toContain(r);
    });
  });

  it('incomplete delivery → rank 0', () => {
    expect(deriveQualityRank({ completed: false, overallEfficiency: 99 })).toBe(0);
  });

  it('100% efficiency completion → rank 3', () => {
    expect(deriveQualityRank({ completed: true, overallEfficiency: 100 })).toBe(3);
  });
});

