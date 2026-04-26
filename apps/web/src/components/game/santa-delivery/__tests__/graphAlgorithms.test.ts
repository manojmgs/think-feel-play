/**
 * Santa's Delivery — Graph algorithms unit tests.
 *
 * Covers BFS, DFS, Dijkstra, route evaluation, reachability, and
 * effective-weight calculation. Edge cases: disconnected, self-loop,
 * single-node, unreachable, blocked edges, vehicle multipliers.
 */
import { describe, it, expect } from 'vitest';
import {
  buildAdjacency,
  bfs,
  dfsAllPaths,
  dijkstra,
  evaluateRoute,
  computeEffectiveTime,
  allHousesReachable,
} from '../engine/graphAlgorithms';
import type { MapEdge, MapNode } from '../types/core';

const nodes = (...ids: string[]): MapNode[] =>
  ids.map((id, i) => ({
    id,
    type: i === 0 ? 'start' : 'house',
    position: { x: i * 100, y: 0 },
    gifts: i === 0 ? 0 : 1,
  }));

const edge = (
  id: string,
  from: string,
  to: string,
  baseTime: number,
  type: MapEdge['type'] = 'clear',
  speedMultiplier = 1,
  cost = 0,
): MapEdge => ({ id, from, to, baseTime, cost, speedMultiplier, type });

// ── computeEffectiveTime ────────────────────────────────────────────────────

describe('computeEffectiveTime', () => {
  it('returns Infinity for blocked edges', () => {
    const e = edge('e', 'a', 'b', 5, 'blocked', 0);
    expect(computeEffectiveTime(e, 'walk')).toBe(Number.POSITIVE_INFINITY);
  });

  it('divides baseTime by vehicle × edge multiplier', () => {
    const e = edge('e', 'a', 'b', 10, 'snowy', 0.5);
    // walk = 1.0; effective = 10 / (1.0 × 0.5) = 20
    expect(computeEffectiveTime(e, 'walk')).toBe(20);
    // fastCar = 2.5; effective = 10 / (2.5 × 0.5) = 8
    expect(computeEffectiveTime(e, 'fastCar')).toBe(8);
  });
});

// ── buildAdjacency ──────────────────────────────────────────────────────────

describe('buildAdjacency', () => {
  it('creates bidirectional entries and skips blocked edges', () => {
    const ns = nodes('a', 'b', 'c');
    const es = [edge('e1', 'a', 'b', 4), edge('e2', 'b', 'c', 4, 'blocked', 0)];
    const adj = buildAdjacency(ns, es);
    expect(adj.get('a')).toHaveLength(1);
    expect(adj.get('b')).toHaveLength(1); // only the a-b edge; b-c is blocked
    expect(adj.get('c')).toHaveLength(0);
  });
});

// ── BFS ─────────────────────────────────────────────────────────────────────

describe('bfs', () => {
  it('returns [start] when start === goal', () => {
    const adj = buildAdjacency(nodes('a'), []);
    expect(bfs(adj, 'a', 'a')).toEqual(['a']);
  });

  it('finds shortest hop count, ignoring weights', () => {
    const ns = nodes('a', 'b', 'c', 'd');
    // a→b→c→d (3 hops, slow) vs a→d (1 hop, slow on weight but fewer hops)
    const adj = buildAdjacency(ns, [
      edge('e1', 'a', 'b', 1),
      edge('e2', 'b', 'c', 1),
      edge('e3', 'c', 'd', 1),
      edge('e4', 'a', 'd', 99),
    ]);
    expect(bfs(adj, 'a', 'd')).toEqual(['a', 'd']);
  });

  it('returns null when goal unreachable', () => {
    const adj = buildAdjacency(nodes('a', 'b'), []);
    expect(bfs(adj, 'a', 'b')).toBeNull();
  });
});

// ── DFS ─────────────────────────────────────────────────────────────────────

describe('dfsAllPaths', () => {
  it('enumerates simple paths only (no node repeats)', () => {
    const ns = nodes('a', 'b', 'c');
    const adj = buildAdjacency(ns, [
      edge('e1', 'a', 'b', 1),
      edge('e2', 'b', 'c', 1),
      edge('e3', 'a', 'c', 1),
    ]);
    const paths = dfsAllPaths(adj, 'a', 'c');
    expect(paths.length).toBeGreaterThanOrEqual(2);
    paths.forEach((p) => expect(new Set(p).size).toBe(p.length));
  });
});

// ── Dijkstra ────────────────────────────────────────────────────────────────

describe('dijkstra', () => {
  it('finds weighted shortest path', () => {
    const ns = nodes('a', 'b', 'c', 'd');
    const adj = buildAdjacency(ns, [
      edge('e1', 'a', 'b', 1),
      edge('e2', 'b', 'c', 1),
      edge('e3', 'c', 'd', 1),
      edge('e4', 'a', 'd', 99),
    ]);
    const r = dijkstra(adj, 'a', 'd', 'walk');
    expect(r).not.toBeNull();
    expect(r!.distance).toBe(3);
    expect(r!.path).toEqual(['a', 'b', 'c', 'd']);
  });

  it('returns null when unreachable', () => {
    const adj = buildAdjacency(nodes('a', 'b'), []);
    expect(dijkstra(adj, 'a', 'b', 'walk')).toBeNull();
  });

  it('honours vehicle multiplier', () => {
    const ns = nodes('a', 'b');
    const adj = buildAdjacency(ns, [edge('e1', 'a', 'b', 10)]);
    const walk = dijkstra(adj, 'a', 'b', 'walk')!;
    const fast = dijkstra(adj, 'a', 'b', 'fastCar')!;
    expect(fast.distance).toBeLessThan(walk.distance);
  });
});

// ── evaluateRoute ───────────────────────────────────────────────────────────

describe('evaluateRoute', () => {
  it('sums effective time and toll cost', () => {
    const es = [
      edge('e1', 'a', 'b', 4),
      edge('e2', 'b', 'c', 6, 'toll', 1, 5),
    ];
    const r = evaluateRoute(es, ['a', 'b', 'c'], 'walk');
    expect(r.traversable).toBe(true);
    expect(r.time).toBe(10);
    expect(r.cost).toBe(5);
  });

  it('flags untraversable when an edge is missing', () => {
    const r = evaluateRoute([edge('e1', 'a', 'b', 4)], ['a', 'b', 'c'], 'walk');
    expect(r.traversable).toBe(false);
    expect(r.missingEdgeAt).toBe(2);
  });
});

// ── allHousesReachable ──────────────────────────────────────────────────────

describe('allHousesReachable', () => {
  it('true when graph is connected', () => {
    const ns = nodes('start', 'h1', 'h2');
    const es = [edge('e1', 'start', 'h1', 1), edge('e2', 'h1', 'h2', 1)];
    expect(allHousesReachable(ns, es)).toBe(true);
  });

  it('false when a house is isolated', () => {
    const ns = nodes('start', 'h1', 'h2');
    const es = [edge('e1', 'start', 'h1', 1)];
    expect(allHousesReachable(ns, es)).toBe(false);
  });

  it('false when only path is blocked', () => {
    const ns = nodes('start', 'h1');
    const es = [edge('e1', 'start', 'h1', 1, 'blocked', 0)];
    expect(allHousesReachable(ns, es)).toBe(false);
  });
});

