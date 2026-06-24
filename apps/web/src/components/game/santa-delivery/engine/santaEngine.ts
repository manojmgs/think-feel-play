/**
 * Santa's Delivery — Game State Engine.
 *
 * Pure functions for creating, validating, and updating game state.
 * No side effects, no UI, no React.
 */

import type { SantaLevel, SantaGameState, MapEdge, VehicleType } from '../types/core';
import { computeEffectiveTime } from './graphAlgorithms';
import { VEHICLES } from './constants';

// ── Factory ─────────────────────────────────────────────────────────────────

export const createInitialState = (level: SantaLevel): SantaGameState => ({
  currentNode: 'start',
  visitedNodes: ['start'],
  selectedPath: ['start'],
  selectedEdges: [],
  deliveredGifts: 0,
  totalGifts: level.nodes.filter(n => n.type !== 'start').length,
  timeUsed: 0,
  timeRemaining: level.timeLimit,
  costUsed: 0,
  budgetRemaining: level.budget,
  currentVehicle: level.vehiclesAvailable[0] ?? 'walk',
  emotion: 'happy',
  phase: 'planning',
});

// ── Edge Finders ────────────────────────────────────────────────────────────

/**
 * Find all non-blocked edges connecting two nodes. Returns shortest first.
 */
export const findConnectingEdges = (
  edges: readonly MapEdge[],
  fromNodeId: string,
  toNodeId: string,
): MapEdge[] =>
  edges
    .filter(
      e =>
        ((e.from === fromNodeId && e.to === toNodeId) ||
          (e.to === fromNodeId && e.from === toNodeId)) &&
        e.type !== 'blocked',
    )
    .sort((a, b) => a.baseTime - b.baseTime);

/**
 * Resolve the edge used for a single route hop.
 * Prefers the explicit edge ID from `selectedEdges`; falls back to shortest.
 */
export const resolveEdgeForHop = (
  edges: readonly MapEdge[],
  fromNodeId: string,
  toNodeId: string,
  explicitEdgeId: string | undefined,
): MapEdge | undefined => {
  if (explicitEdgeId) {
    const explicit = edges.find(e => e.id === explicitEdgeId);
    if (explicit) return explicit;
  }
  return findConnectingEdges(edges, fromNodeId, toNodeId)[0];
};

// ── Completion check ────────────────────────────────────────────────────────

/**
 * Completion contract: delivering every gift = success, full stop.
 *
 * Time and budget are NOT completion gates — they feed efficiency only. A child
 * who reaches every house has succeeded even if they went over the time budget.
 * Penalising that with a "failed" state contradicts pedagogy §22.2 (self-paced,
 * no timer pressure) and Commandment #4 (enable failure, never punish).
 */
export const isLevelComplete = (
  level: SantaLevel,
  selectedPath: readonly string[],
): boolean =>
  level.nodes
    .filter(n => n.type !== 'start')
    .every(n => selectedPath.includes(n.id));

// ── Route cost projection (live planning meter) ─────────────────────────────

export interface RouteProjection {
  readonly time: number;
  readonly cost: number;
}

/**
 * Project travel time + coin cost of a planned route under a vehicle, mirroring
 * the runtime delivery maths exactly so the live planning meter never lies:
 *   - time: per-hop rounded effective time (vehicle + edge speed multipliers)
 *   - cost: edge toll + vehicle `costPerMove`
 *
 * This is what makes the time↔money trade-off real: a faster vehicle lowers
 * `time` but raises `cost` via `costPerMove`.
 *
 * @complexity O(P · E) where P = path length.
 */
export const projectRouteCost = (
  level: SantaLevel,
  selectedPath: readonly string[],
  selectedEdges: readonly string[],
  vehicle: VehicleType,
): RouteProjection => {
  const perMove = VEHICLES[vehicle]?.costPerMove ?? 0;
  let time = 0;
  let cost = 0;
  for (let i = 1; i < selectedPath.length; i++) {
    const edge = resolveEdgeForHop(level.edges, selectedPath[i - 1], selectedPath[i], selectedEdges[i - 1]);
    if (!edge) continue;
    time += Math.max(1, Math.round(computeEffectiveTime(edge, vehicle)));
    cost += edge.cost + perMove;
  }
  return { time, cost };
};

