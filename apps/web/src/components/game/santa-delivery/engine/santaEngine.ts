/**
 * Santa's Delivery — Game State Engine.
 *
 * Pure functions for creating, validating, and updating game state.
 * No side effects, no UI, no React.
 */

import type { SantaLevel, SantaGameState, MapEdge } from '../types/core';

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
 * A level is complete iff:
 *   1. every non-start node has been visited at least once,
 *   2. total elapsed time ≤ `timeLimit` (if set), and
 *   3. total cost ≤ `budget` (if set).
 *
 * `totalCost` is optional for backward compatibility — when omitted the
 * budget constraint is not enforced (legacy callers).
 *
 * @complexity O(V)
 */
export const isLevelComplete = (
  level: SantaLevel,
  selectedPath: readonly string[],
  totalTime: number,
  totalCost?: number,
): boolean => {
  const allHousesVisited = level.nodes
    .filter(n => n.type !== 'start')
    .every(n => selectedPath.includes(n.id));

  const withinTime = level.timeLimit === null || totalTime <= level.timeLimit;
  const withinBudget =
    level.budget === null || totalCost === undefined || totalCost <= level.budget;

  return allHousesVisited && withinTime && withinBudget;
};

