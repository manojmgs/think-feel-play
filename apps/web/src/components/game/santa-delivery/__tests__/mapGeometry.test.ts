import { describe, it, expect } from 'vitest';
import {
  getEdgePath,
  segmentDrawLength,
  computeDecorationPoint,
  computeViewBox,
  isEdgeInRoute,
  findEdgeBetween,
} from '../engine/mapGeometry';
import type { MapNode, MapEdge } from '../types';

const node = (id: string, x: number, y: number): MapNode => ({
  id,
  label: id,
  type: id === 'start' ? 'start' : 'house',
  position: { x, y },
  gifts: id === 'start' ? 0 : 1,
});

const edge = (id: string, from: string, to: string, type: MapEdge['type'] = 'clear'): MapEdge => ({
  id,
  from,
  to,
  type,
  baseTime: 5,
  cost: type === 'toll' ? 3 : 0,
  speedMultiplier: 1,
});

describe('mapGeometry.getEdgePath', () => {
  it('renders a straight line for clear/toll edges', () => {
    expect(getEdgePath(0, 0, 100, 0, 'clear')).toBe('M 0 0 L 100 0');
  });

  it('renders a quadratic curve for snowy/icy edges', () => {
    expect(getEdgePath(0, 0, 100, 0, 'snowy')).toMatch(/^M 0 0 Q /);
  });

  it('renders a 3-segment zigzag for blocked edges', () => {
    const d = getEdgePath(0, 0, 100, 0, 'blocked');
    expect((d.match(/L /g) ?? []).length).toBe(3);
  });

  it('never produces NaN for zero-length edges', () => {
    expect(getEdgePath(10, 10, 10, 10, 'snowy')).not.toMatch(/NaN/);
    expect(getEdgePath(10, 10, 10, 10, 'blocked')).not.toMatch(/NaN/);
  });
});

describe('mapGeometry.segmentDrawLength', () => {
  it('returns a padded euclidean length', () => {
    expect(segmentDrawLength(0, 0, 30, 40)).toBeCloseTo(60, 5); // 50 * 1.2
  });
});

describe('mapGeometry.computeDecorationPoint', () => {
  it('returns the midpoint for straight edges', () => {
    const p = computeDecorationPoint(node('start', 0, 0), node('a', 100, 0), 'clear');
    expect(p).toEqual({ x: 50, y: 0 });
  });

  it('offsets the point for curved edges', () => {
    const p = computeDecorationPoint(node('start', 0, 0), node('a', 100, 0), 'snowy');
    expect(p.x).toBeCloseTo(50, 5);
    expect(p.y).not.toBe(0);
  });
});

describe('mapGeometry.computeViewBox', () => {
  it('falls back to a default box when there are no nodes', () => {
    expect(computeViewBox([])).toBe('0 0 500 400');
  });

  it('frames all nodes with padding', () => {
    expect(computeViewBox([node('start', 100, 100), node('a', 300, 200)])).toBe('40 40 320 220');
  });
});

describe('mapGeometry.isEdgeInRoute', () => {
  const e = edge('e1', 'a', 'b');
  it('matches consecutive nodes in either direction', () => {
    expect(isEdgeInRoute(['a', 'b'], e)).toBe(true);
    expect(isEdgeInRoute(['b', 'a'], e)).toBe(true);
  });
  it('rejects non-consecutive or absent pairs', () => {
    expect(isEdgeInRoute(['a', 'c', 'b'], e)).toBe(false);
    expect(isEdgeInRoute(['a'], e)).toBe(false);
  });
});

describe('mapGeometry.findEdgeBetween', () => {
  const edges = [edge('e1', 'a', 'b'), edge('e2', 'b', 'c')];
  it('finds an edge regardless of direction', () => {
    expect(findEdgeBetween(edges, 'b', 'a')?.id).toBe('e1');
    expect(findEdgeBetween(edges, 'c', 'b')?.id).toBe('e2');
  });
  it('returns undefined when no edge joins the pair', () => {
    expect(findEdgeBetween(edges, 'a', 'c')).toBeUndefined();
  });
});
