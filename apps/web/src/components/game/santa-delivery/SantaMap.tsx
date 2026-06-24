/**
 * Santa's Delivery — Map Renderer (composition shell).
 *
 * Thin orchestrator: frames the SVG and composes the map layers. All geometry
 * lives in engine/mapGeometry; each visual layer is its own component under
 * ./components/map. This keeps the renderer well under the 150-LOC budget.
 *
 * Framework Alignment:
 * - ARCHITECT.md: No MCQs — tap to select paths.
 * - PequeMente Commandment #8: make thinking visible (PlannedRouteTrace).
 */
import { useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { computeViewBox } from './engine';
import type { SantaLevel, SantaGameState } from './types';
import { SANTA_THEME } from './types';
import { MapEdges } from './components/map/MapEdges';
import { MapNodes } from './components/map/MapNodes';
import { WalkingSanta } from './components/map/WalkingSanta';
import { PlannedRouteTrace, DeliveryPathTrace } from './components/map/RouteTrace';

interface SantaMapProps {
  level: SantaLevel;
  gameState: SantaGameState;
  onNodeClick: (nodeId: string) => void;
  onEdgeClick: (edgeId: string) => void;
  selectedEdge: string | null;
  isAnimating?: boolean;
  className?: string;
}

// Touch targets per AGE_COGNITIVE_PROFILES.md (3-5 ≥60px → r=36; 5-7 ≥48px → r=32).
const NODE_RADIUS_BY_BAND: Record<string, number> = {
  '3-5': 36,
  '5-7': 32,
  '8-10': 30,
  '11-13': 28,
  '14-17': 28,
};

export function SantaMap({
  level,
  gameState,
  onNodeClick,
  onEdgeClick,
  selectedEdge,
  isAnimating = false,
  className,
}: SantaMapProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const nodeRadius = NODE_RADIUS_BY_BAND[level.ageGroup] ?? 30;
  const edgeHitSlop = level.ageGroup === '3-5' ? 36 : level.ageGroup === '5-7' ? 30 : 24;
  const viewBox = useMemo(() => computeViewBox(level.nodes), [level.nodes]);

  const lastSelected = gameState.selectedPath[gameState.selectedPath.length - 1];
  const showSanta = gameState.selectedPath.length > 1 || (isAnimating && Boolean(gameState.currentNode));
  const santaCurrent = isAnimating ? gameState.currentNode : lastSelected;
  const santaPrevious = isAnimating
    ? gameState.visitedNodes.length >= 2
      ? gameState.visitedNodes[gameState.visitedNodes.length - 2]
      : null
    : gameState.selectedPath.length >= 2
      ? gameState.selectedPath[gameState.selectedPath.length - 2]
      : null;

  return (
    <svg viewBox={viewBox} className={cn('w-full h-full', className)} preserveAspectRatio="xMidYMid meet">
      <rect x="-1000" y="-1000" width="3000" height="3000" fill={SANTA_THEME.background} />

      <defs>
        <pattern id="snow-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1" fill="rgba(255,255,255,0.3)" />
        </pattern>
        <filter id="shadow-sm" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="rgba(0,0,0,0.15)" />
        </filter>
        <filter id="shadow-lg" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="rgba(0,0,0,0.2)" />
        </filter>
      </defs>
      <rect x="-1000" y="-1000" width="3000" height="3000" fill="url(#snow-pattern)" />

      <MapEdges level={level} selectedEdge={selectedEdge} edgeHitSlop={edgeHitSlop} onEdgeClick={onEdgeClick} />

      {/* Thinking-made-visible: the planned route draws as the child taps. */}
      {!isAnimating && (
        <PlannedRouteTrace level={level} selectedPath={gameState.selectedPath} reducedMotion={reducedMotion} />
      )}

      <MapNodes
        level={level}
        gameState={gameState}
        isAnimating={isAnimating}
        nodeRadius={nodeRadius}
        onNodeClick={onNodeClick}
      />

      {showSanta && (
        <>
          {isAnimating && (
            <DeliveryPathTrace level={level} visitedNodes={gameState.visitedNodes} isAnimating={isAnimating} />
          )}
          <WalkingSanta
            level={level}
            currentNode={santaCurrent}
            previousNode={santaPrevious}
            isDelivering={isAnimating}
          />
        </>
      )}
    </svg>
  );
}

export default SantaMap;
