/**
 * Route traces — the "thinking made visible" layer.
 *
 * • PlannedRouteTrace: during PLANNING, draws the child's chosen route as a
 *   glowing green line that grows segment-by-segment as they tap. Each newly
 *   added hop animates its stroke in (draw-on), so the plan literally appears
 *   as the child reasons. Respects reduced-motion (renders static).
 * • DeliveryPathTrace: during DELIVERY, traces the last completed hop in red
 *   as Santa travels it.
 *
 * Pedagogy: PequeMente Commandment #8 — make thinking visible; §19 multisensory.
 * No scores/rewards; purely a visual reflection of the child's own plan.
 */
import { motion } from 'framer-motion';
import { getEdgePath, segmentDrawLength, findEdgeBetween } from '../../engine';
import type { SantaLevel } from '../../types';

const ROUTE_COLOR = '#34d399';
const DELIVERY_COLOR = '#ef4444';

interface PlannedRouteTraceProps {
  level: SantaLevel;
  selectedPath: readonly string[];
  reducedMotion: boolean;
}

/** Draws the planned route, animating each newly-added segment as it appears. */
export function PlannedRouteTrace({ level, selectedPath, reducedMotion }: PlannedRouteTraceProps) {
  if (selectedPath.length < 2) return null;

  const segments = [];
  for (let i = 0; i < selectedPath.length - 1; i++) {
    const from = level.nodes.find(n => n.id === selectedPath[i]);
    const to = level.nodes.find(n => n.id === selectedPath[i + 1]);
    if (!from || !to) continue;
    const type = findEdgeBetween(level.edges, selectedPath[i], selectedPath[i + 1])?.type ?? 'clear';
    segments.push({
      key: `${selectedPath[i]}>${selectedPath[i + 1]}#${i}`,
      d: getEdgePath(from.position.x, from.position.y, to.position.x, to.position.y, type),
      len: segmentDrawLength(from.position.x, from.position.y, to.position.x, to.position.y),
    });
  }

  return (
    <g style={{ pointerEvents: 'none' }}>
      {segments.map(seg => (
        <motion.path
          key={seg.key}
          d={seg.d}
          stroke={ROUTE_COLOR}
          strokeWidth={9}
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 5px rgba(52,211,153,0.6))' }}
          initial={reducedMotion ? false : { strokeDasharray: seg.len, strokeDashoffset: seg.len }}
          animate={reducedMotion ? {} : { strokeDashoffset: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        />
      ))}
    </g>
  );
}

interface DeliveryPathTraceProps {
  level: SantaLevel;
  visitedNodes: readonly string[];
  isAnimating: boolean;
}

/** Traces the last completed delivery hop in red as Santa travels it. */
export function DeliveryPathTrace({ level, visitedNodes, isAnimating }: DeliveryPathTraceProps) {
  if (!isAnimating || visitedNodes.length < 2) return null;

  const from = level.nodes.find(n => n.id === visitedNodes[visitedNodes.length - 2]);
  const to = level.nodes.find(n => n.id === visitedNodes[visitedNodes.length - 1]);
  if (!from || !to) return null;

  const type = findEdgeBetween(level.edges, from.id, to.id)?.type ?? 'clear';
  const d = getEdgePath(from.position.x, from.position.y, to.position.x, to.position.y, type);
  const len = segmentDrawLength(from.position.x, from.position.y, to.position.x, to.position.y);

  return (
    <motion.path
      d={d}
      stroke={DELIVERY_COLOR}
      strokeWidth="6"
      fill="none"
      strokeLinecap="round"
      strokeDasharray={len}
      initial={{ strokeDashoffset: len }}
      animate={{ strokeDashoffset: 0 }}
      transition={{ duration: 0.5, ease: 'easeInOut' }}
      style={{ filter: 'drop-shadow(0 0 4px rgba(239, 68, 68, 0.5))' }}
    />
  );
}
