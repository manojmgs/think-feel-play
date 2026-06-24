/**
 * MapEdges — renders the village paths (terrain-coloured), their hit targets,
 * decorations (toll/snow/ice/blocked) and per-edge time labels.
 *
 * Route membership is shown by PlannedRouteTrace, not by recolouring edges.
 */
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { getEdgePath, computeDecorationPoint } from '../../engine';
import type { SantaLevel, MapEdge } from '../../types';
import { getPathColor, getPathStrokeWidth } from './mapStyles';

interface MapEdgesProps {
  level: SantaLevel;
  selectedEdge: string | null;
  edgeHitSlop: number;
  onEdgeClick: (edgeId: string) => void;
}

function PathDecoration({ edge, x, y }: { edge: MapEdge; x: number; y: number }) {
  if (edge.type === 'blocked') {
    return (
      <g transform={`translate(${x - 12}, ${y - 12})`}>
        <circle cx="12" cy="12" r="12" fill="#ef4444" />
        <text x="12" y="17" textAnchor="middle" fontSize="16">🚧</text>
      </g>
    );
  }
  if (edge.type === 'toll' && edge.cost > 0) {
    return (
      <g transform={`translate(${x - 15}, ${y - 10})`}>
        <rect x="0" y="0" width="30" height="20" rx="4" fill="#fbbf24" />
        <text x="15" y="15" textAnchor="middle" fontSize="12" fill="#92400e" fontWeight="bold">
          💰{edge.cost}
        </text>
      </g>
    );
  }
  if (edge.type === 'snowy') {
    return <text x={x} y={y + 5} textAnchor="middle" fontSize="14">❄️</text>;
  }
  if (edge.type === 'icy') {
    return <text x={x} y={y + 5} textAnchor="middle" fontSize="14">🧊</text>;
  }
  return null;
}

export function MapEdges({ level, selectedEdge, edgeHitSlop, onEdgeClick }: MapEdgesProps) {
  return (
    <>
      {level.edges.map(edge => {
        const from = level.nodes.find(n => n.id === edge.from);
        const to = level.nodes.find(n => n.id === edge.to);
        if (!from || !to) return null;

        const isSelected = selectedEdge === edge.id;
        const deco = computeDecorationPoint(from, to, edge.type);
        const color = getPathColor(edge.type, isSelected);
        const strokeWidth = getPathStrokeWidth(edge.type, isSelected);
        const d = getEdgePath(from.position.x, from.position.y, to.position.x, to.position.y, edge.type);
        const clickable = edge.type !== 'blocked';

        return (
          <motion.g key={edge.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            {/* Road border/shadow */}
            <path d={d} stroke="rgba(0,0,0,0.1)" strokeWidth={strokeWidth + 4} fill="none" strokeLinecap="round" strokeLinejoin="round" />

            {/* Hit target */}
            <path
              d={d}
              stroke="transparent"
              strokeWidth={edgeHitSlop}
              fill="none"
              className={cn(clickable ? 'cursor-pointer' : '')}
              onClick={() => clickable && onEdgeClick(edge.id)}
            />

            {/* Visible path */}
            <motion.path
              d={d}
              stroke={color}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={edge.type === 'blocked' ? '10 5' : undefined}
              initial={false}
              animate={{ stroke: color, strokeWidth }}
              className={cn('transition-all duration-300', clickable && 'cursor-pointer hover:filter drop-shadow-md')}
              onClick={() => clickable && onEdgeClick(edge.id)}
            />

            <PathDecoration edge={edge} x={deco.x} y={deco.y} />

            {/* Time indicator (ages 5+) */}
            {clickable && level.ageGroup !== '3-5' && (
              <g transform={`translate(${deco.x + 15}, ${deco.y - 15})`}>
                <rect x="0" y="0" width="24" height="18" rx="4" fill="white" opacity="0.9" />
                <text x="12" y="13" textAnchor="middle" fontSize="10" fill="#6b7280">{edge.baseTime}s</text>
              </g>
            )}
          </motion.g>
        );
      })}
    </>
  );
}
