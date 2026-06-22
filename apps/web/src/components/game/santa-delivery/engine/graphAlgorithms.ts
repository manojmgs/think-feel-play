/**
 * Santa's Delivery — Graph Algorithms (DSA layer).
 *
 * Pure, framework-free implementations of the algorithms the module
 * pedagogically claims to teach: adjacency, BFS, DFS, Dijkstra (shortest
 * path on weighted, bidirectional graphs), and a route-time evaluator.
 *
 * These are used by:
 *   • content compliance tests — to assert every authored `optimalTime`
 *     and `optimalRoute` is actually optimal (no drift between author intent
 *     and reality).
 *   • runtime efficiency comparisons (future hook).
 *
 * Cyclomatic ≤ 10 per function. No I/O, no React, no Date.now.
 *
 * @see ARCHITECT.md §18, MODULE_BIBLE.md §7 (qualityRank derivation needs
 *      a trustworthy optimum).
 */

import type { MapEdge, MapNode, VehicleType } from '../types/core';
import { VEHICLES } from './constants';

// ── Types ───────────────────────────────────────────────────────────────────

export interface AdjacencyEntry {
  readonly neighbor: string;
  readonly edge: MapEdge;
}

export type Adjacency = ReadonlyMap<string, readonly AdjacencyEntry[]>;

// ── Effective weight ────────────────────────────────────────────────────────

const BLOCKED_WEIGHT = Number.POSITIVE_INFINITY;
const MIN_MULTIPLIER = 0.01;

/**
 * Effective traversal time for an edge given the active vehicle.
 * effective = baseTime / (vehicleSpeedMultiplier × edgeSpeedMultiplier)
 *
 * Blocked edges are non-traversable (∞).
 *
 * @complexity O(1)
 */
export const computeEffectiveTime = (
  edge: MapEdge,
  vehicle: VehicleType = 'walk',
): number => {
  if (edge.type === 'blocked') return BLOCKED_WEIGHT;
  const vMult = VEHICLES[vehicle]?.speedMultiplier ?? 1;
  const eMult = edge.speedMultiplier ?? 1;
  const denom = Math.max(MIN_MULTIPLIER, vMult * eMult);
  return edge.baseTime / denom;
};

// ── Adjacency builder ───────────────────────────────────────────────────────

/**
 * Build a bidirectional adjacency list from an edge list.
 * Each non-blocked edge contributes two entries (u→v and v→u).
 *
 * @complexity O(V + E)
 */
export const buildAdjacency = (
  nodes: readonly MapNode[],
  edges: readonly MapEdge[],
): Adjacency => {
  const map = new Map<string, AdjacencyEntry[]>();
  nodes.forEach((n) => map.set(n.id, []));
  edges.forEach((e) => {
    if (e.type === 'blocked') return;
    map.get(e.from)?.push({ neighbor: e.to, edge: e });
    map.get(e.to)?.push({ neighbor: e.from, edge: e });
  });
  return map;
};

// ── BFS (unweighted shortest path / reachability) ──────────────────────────

/**
 * Breadth-First Search. Returns the shortest path by HOP count
 * (ignores edge weights), or `null` if unreachable.
 *
 * @complexity O(V + E)
 */
export const bfs = (
  adjacency: Adjacency,
  start: string,
  goal: string,
): string[] | null => {
  if (start === goal) return [start];
  const visited = new Set<string>([start]);
  const queue: string[][] = [[start]];
  while (queue.length > 0) {
    const path = queue.shift()!;
    const node = path[path.length - 1];
    const neighbors = adjacency.get(node) ?? [];
    for (const { neighbor } of neighbors) {
      if (visited.has(neighbor)) continue;
      const next = [...path, neighbor];
      if (neighbor === goal) return next;
      visited.add(neighbor);
      queue.push(next);
    }
  }
  return null;
};

// ── DFS (exhaustive simple-path enumeration) ───────────────────────────────

/**
 * Iterative DFS that returns ALL simple paths (no node repeats) from
 * start to goal. Bounded by `maxDepth` to keep complexity manageable
 * (default 10 — ample for the largest authored level: 7 nodes).
 *
 * @complexity O(V!) worst case — bounded by maxDepth.
 */
export const dfsAllPaths = (
  adjacency: Adjacency,
  start: string,
  goal: string,
  maxDepth = 10,
): string[][] => {
  const out: string[][] = [];
  const walk = (path: string[]): void => {
    if (path.length > maxDepth) return;
    const node = path[path.length - 1];
    if (node === goal && path.length > 1) {
      out.push(path);
      return;
    }
    for (const { neighbor } of adjacency.get(node) ?? []) {
      if (path.includes(neighbor)) continue;
      walk([...path, neighbor]);
    }
  };
  walk([start]);
  return out;
};

// ── Dijkstra (weighted shortest path) ──────────────────────────────────────

interface DijkstraResult {
  readonly distance: number;
  readonly path: string[];
}

/**
 * Dijkstra on effective edge time given the active vehicle.
 * Returns `null` if goal is unreachable.
 *
 * @complexity O(V² + E) with linear-min priority queue (small V).
 */
export const dijkstra = (
  adjacency: Adjacency,
  start: string,
  goal: string,
  vehicle: VehicleType = 'walk',
): DijkstraResult | null => {
  const dist = new Map<string, number>();
  const prev = new Map<string, string | null>();
  for (const node of adjacency.keys()) {
    dist.set(node, Number.POSITIVE_INFINITY);
    prev.set(node, null);
  }
  dist.set(start, 0);
  const unvisited = new Set<string>(adjacency.keys());

  while (unvisited.size > 0) {
    const u = pickMinUnvisited(unvisited, dist);
    if (u === null) break;
    if (u === goal) break;
    unvisited.delete(u);
    relaxNeighbors(u, adjacency, dist, prev, unvisited, vehicle);
  }

  const goalDist = dist.get(goal);
  if (goalDist === undefined || goalDist === Number.POSITIVE_INFINITY) return null;
  return { distance: goalDist, path: reconstructPath(goal, prev) };
};

// ── Dijkstra helpers (kept tiny to satisfy cyclomatic ≤ 10) ─────────────────

function pickMinUnvisited(
  unvisited: ReadonlySet<string>,
  dist: ReadonlyMap<string, number>,
): string | null {
  let best = Number.POSITIVE_INFINITY;
  let pick: string | null = null;
  for (const node of unvisited) {
    const d = dist.get(node) ?? Number.POSITIVE_INFINITY;
    if (d < best) { best = d; pick = node; }
  }
  return best === Number.POSITIVE_INFINITY ? null : pick;
}

function relaxNeighbors(
  u: string,
  adjacency: Adjacency,
  dist: Map<string, number>,
  prev: Map<string, string | null>,
  unvisited: ReadonlySet<string>,
  vehicle: VehicleType,
): void {
  const baseDist = dist.get(u) ?? Number.POSITIVE_INFINITY;
  for (const { neighbor, edge } of adjacency.get(u) ?? []) {
    if (!unvisited.has(neighbor)) continue;
    const alt = baseDist + computeEffectiveTime(edge, vehicle);
    if (alt < (dist.get(neighbor) ?? Number.POSITIVE_INFINITY)) {
      dist.set(neighbor, alt);
      prev.set(neighbor, u);
    }
  }
}

function reconstructPath(
  goal: string,
  prev: ReadonlyMap<string, string | null>,
): string[] {
  const path: string[] = [];
  let cursor: string | null = goal;
  while (cursor !== null) {
    path.unshift(cursor);
    cursor = prev.get(cursor) ?? null;
  }
  return path;
}

// ── Route evaluation (replays an authored route) ────────────────────────────

export interface RouteEvaluation {
  readonly time: number;
  readonly cost: number;
  readonly traversable: boolean;
  readonly missingEdgeAt?: number;
}

/**
 * Replay a node sequence on the graph and sum effective time + toll cost.
 * Uses the cheapest-time edge between consecutive nodes (matches the
 * runtime auto-pick behaviour of `findConnectingEdges`).
 *
 * @complexity O(P · E) where P = path length.
 */
export const evaluateRoute = (
  edges: readonly MapEdge[],
  route: readonly string[],
  vehicle: VehicleType = 'walk',
): RouteEvaluation => {
  let time = 0;
  let cost = 0;
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1];
    const b = route[i];
    const candidates = edges.filter(
      (e) =>
        e.type !== 'blocked' &&
        ((e.from === a && e.to === b) || (e.from === b && e.to === a)),
    );
    if (candidates.length === 0) {
      return { time, cost, traversable: false, missingEdgeAt: i };
    }
    const cheapest = candidates.reduce((best, e) =>
      computeEffectiveTime(e, vehicle) < computeEffectiveTime(best, vehicle) ? e : best,
    );
    time += computeEffectiveTime(cheapest, vehicle);
    cost += cheapest.cost;
  }
  return { time, cost, traversable: true };
};

// ── Reachability ────────────────────────────────────────────────────────────

/**
 * @returns true iff every non-start node is reachable from `start`.
 * @complexity O(V + E)
 */
export const allHousesReachable = (
  nodes: readonly MapNode[],
  edges: readonly MapEdge[],
  startId = 'start',
): boolean => {
  const adj = buildAdjacency(nodes, edges);
  const visited = new Set<string>([startId]);
  const stack: string[] = [startId];
  while (stack.length > 0) {
    const node = stack.pop()!;
    for (const { neighbor } of adj.get(node) ?? []) {
      if (visited.has(neighbor)) continue;
      visited.add(neighbor);
      stack.push(neighbor);
    }
  }
  return nodes.filter((n) => n.type !== 'start').every((n) => visited.has(n.id));
};

