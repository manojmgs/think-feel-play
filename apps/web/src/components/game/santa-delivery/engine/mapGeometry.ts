/**
 * Santa's Delivery — pure map geometry helpers.
 *
 * Extracted from SantaMap.tsx so the renderer stays a thin composition shell
 * and the geometry math is unit-testable with no React/DOM dependency.
 *
 * All functions are pure (no I/O, no globals).
 */
import type { MapNode, MapEdge, PathType } from '../types';

const CURVE_OFFSET = 25;
const BLOCKED_ZIG = 8;
const VIEWBOX_PADDING = 60;

/** Build the SVG `d` path for an edge, shaped by terrain type. */
export const getEdgePath = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  type: PathType,
): string => {
  if (type === 'snowy' || type === 'icy') {
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const offsetX = (-dy / len) * CURVE_OFFSET;
    const offsetY = (dx / len) * CURVE_OFFSET;
    return `M ${x1} ${y1} Q ${midX + offsetX} ${midY + offsetY} ${x2} ${y2}`;
  }

  if (type === 'blocked') {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const unitX = dx / len;
    const unitY = dy / len;
    const perpX = -unitY * BLOCKED_ZIG;
    const perpY = unitX * BLOCKED_ZIG;
    const p1x = x1 + unitX * (len * 0.25) + perpX;
    const p1y = y1 + unitY * (len * 0.25) + perpY;
    const p2x = x1 + unitX * (len * 0.75) - perpX;
    const p2y = y1 + unitY * (len * 0.75) - perpY;
    return `M ${x1} ${y1} L ${p1x} ${p1y} L ${p2x} ${p2y} L ${x2} ${y2}`;
  }

  return `M ${x1} ${y1} L ${x2} ${y2}`;
};

/** Approximate draw length of a segment (for stroke-dash animation). */
export const segmentDrawLength = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number => Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2) * 1.2;

/** Decoration anchor point — sits ON the line, accounting for curved edges. */
export const computeDecorationPoint = (
  from: MapNode,
  to: MapNode,
  type: PathType,
): { x: number; y: number } => {
  let midX = (from.position.x + to.position.x) / 2;
  let midY = (from.position.y + to.position.y) / 2;
  if (type === 'snowy' || type === 'icy') {
    const dx = to.position.x - from.position.x;
    const dy = to.position.y - from.position.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    midX += ((-dy / len) * CURVE_OFFSET) * 0.5;
    midY += ((dx / len) * CURVE_OFFSET) * 0.5;
  }
  return { x: midX, y: midY };
};

/** Compute the SVG viewBox that frames all nodes with padding. */
export const computeViewBox = (nodes: readonly MapNode[]): string => {
  if (nodes.length === 0) return '0 0 500 400';
  const xs = nodes.map(n => n.position.x);
  const ys = nodes.map(n => n.position.y);
  const minX = Math.min(...xs) - VIEWBOX_PADDING;
  const maxX = Math.max(...xs) + VIEWBOX_PADDING;
  const minY = Math.min(...ys) - VIEWBOX_PADDING;
  const maxY = Math.max(...ys) + VIEWBOX_PADDING;
  return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;
};

/** True when `edge` connects two consecutive nodes of the planned route. */
export const isEdgeInRoute = (
  selectedPath: readonly string[],
  edge: MapEdge,
): boolean => {
  for (let i = 0; i < selectedPath.length - 1; i++) {
    const a = selectedPath[i];
    const b = selectedPath[i + 1];
    if ((a === edge.from && b === edge.to) || (a === edge.to && b === edge.from)) {
      return true;
    }
  }
  return false;
};

/** Find the (undirected) edge joining two node ids, if any. */
export const findEdgeBetween = (
  edges: readonly MapEdge[],
  a: string,
  b: string,
): MapEdge | undefined =>
  edges.find(e => (e.from === a && e.to === b) || (e.from === b && e.to === a));
