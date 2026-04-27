/**
 * Santa's Delivery - Map Renderer
 *
 * Renders the village map as an interactive SVG.
 *
 * Framework Alignment:
 * - ARCHITECT.md: No MCQs - tap to select paths
 * - MASTER_DESIGN_FRAMEWORK.md: Consequence over correction
 */

import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { AnimatedSanta } from './AnimatedSanta';
import type { SantaLevel, MapEdge, PathType, SantaGameState } from './types';
import { SANTA_THEME } from './types';
import { useLanguage } from '@/contexts/LanguageContext';

interface SantaMapProps {
  level: SantaLevel;
  gameState: SantaGameState;
  onNodeClick: (nodeId: string) => void;
  onEdgeClick: (edgeId: string) => void;
  selectedEdge: string | null;
  isAnimating?: boolean;
  className?: string;
}

const getPathColor = (type: PathType, isSelected: boolean, isInRoute: boolean): string => {
  if (isSelected) return '#fbbf24'; // Yellow highlight
  if (isInRoute) return '#34d399'; // Green for planned route

  switch (type) {
    case 'clear':
      return SANTA_THEME.pathClear;
    case 'snowy':
      return SANTA_THEME.pathSnowy;
    case 'icy':
      return SANTA_THEME.pathIcy;
    case 'toll':
      return SANTA_THEME.pathToll;
    case 'blocked':
      return SANTA_THEME.pathBlocked;
    default:
      return '#9ca3af';
  }
};

const getPathStrokeWidth = (type: PathType, isSelected: boolean): number => {
  if (isSelected) return 10;
  if (type === 'blocked') return 6;
  return 8;
};

// Generate SVG path data based on edge type
const getEdgePath = (x1: number, y1: number, x2: number, y2: number, type: PathType): string => {
  if (type === 'snowy' || type === 'icy') {
    // Curvy path (Quadratic Bezier)
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;

    // Perpendicular offset for control point
    // Normalize vector (-dy, dx) and scale
    const len = Math.sqrt(dx * dx + dy * dy);
    // Determine curve direction based on ID hash or simple consistent logic to avoid all bending same way?
    // For now, always bend "left" relative to direction
    const offset = 25;
    const offsetX = (-dy / len) * offset;
    const offsetY = (dx / len) * offset;

    return `M ${x1} ${y1} Q ${midX + offsetX} ${midY + offsetY} ${x2} ${y2}`;
  }

  if (type === 'blocked') {
    // Scratched/Zigzag path
    // Simple 3-segment zigzag
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy);
    const unitX = dx / len;
    const unitY = dy / len;
    const perpX = -unitY * 8; // zig amplitude
    const perpY = unitX * 8;

    const p1x = x1 + unitX * (len * 0.25) + perpX;
    const p1y = y1 + unitY * (len * 0.25) + perpY;
    const p2x = x1 + unitX * (len * 0.75) - perpX;
    const p2y = y1 + unitY * (len * 0.75) - perpY;

    return `M ${x1} ${y1} L ${p1x} ${p1y} L ${p2x} ${p2y} L ${x2} ${y2}`;
  }

  // Default straight line
  return `M ${x1} ${y1} L ${x2} ${y2}`;
};

// Animated path trace that shows the route being drawn as Santa travels
interface AnimatedPathTraceProps {
  level: SantaLevel;
  visitedNodes: string[];
  isAnimating: boolean;
}

function AnimatedPathTrace({ level, visitedNodes, isAnimating }: AnimatedPathTraceProps) {
  if (!isAnimating || visitedNodes.length < 2) return null;

  // Get the last completed path segment
  const fromNodeId = visitedNodes[visitedNodes.length - 2];
  const toNodeId = visitedNodes[visitedNodes.length - 1];

  const fromNode = level.nodes.find(n => n.id === fromNodeId);
  const toNode = level.nodes.find(n => n.id === toNodeId);

  if (!fromNode || !toNode) return null;

  // Find the edge between these nodes
  const edge = level.edges.find(e =>
    (e.from === fromNodeId && e.to === toNodeId) ||
    (e.from === toNodeId && e.to === fromNodeId)
  );

  const pathData = getEdgePath(
    fromNode.position.x,
    fromNode.position.y,
    toNode.position.x,
    toNode.position.y,
    edge?.type || 'clear'
  );

  // Calculate path length for animation
  const pathLength = Math.sqrt(
    Math.pow(toNode.position.x - fromNode.position.x, 2) +
    Math.pow(toNode.position.y - fromNode.position.y, 2)
  ) * 1.2; // Approximate for curves

  return (
    <motion.path
      d={pathData}
      stroke="#ef4444"
      strokeWidth="6"
      fill="none"
      strokeLinecap="round"
      strokeDasharray={pathLength}
      initial={{ strokeDashoffset: pathLength }}
      animate={{ strokeDashoffset: 0 }}
      transition={{
        duration: 0.5,
        ease: "easeInOut"
      }}
      style={{ filter: 'drop-shadow(0 0 4px rgba(239, 68, 68, 0.5))' }}
    />
  );
}

// Walking Santa component that shows during path selection and delivery
// Uses proper SVG animation with walking legs, swinging arms, bouncing body
interface WalkingSantaProps {
  level: SantaLevel;
  currentNode: string;
  previousNode: string | null;
  isDelivering: boolean;
}

function WalkingSanta({ level, currentNode, previousNode, isDelivering }: WalkingSantaProps) {
  const node = level.nodes.find(n => n.id === currentNode);
  if (!node) return null;

  const prevNode = previousNode ? level.nodes.find(n => n.id === previousNode) : null;

  // Direction (for mirroring) and look vector (for head/eyes)
  const dx = prevNode ? (node.position.x - prevNode.position.x) : 0;
  const dy = prevNode ? (node.position.y - prevNode.position.y) : 0;
  const dist = Math.max(1, Math.hypot(dx, dy));

  const facingLeft = dx < 0;

  // Normalize and clamp: SVG santa expects small offsets, not full coords
  const lookX = Math.max(-1, Math.min(1, dx / dist));
  const lookY = Math.max(-1, Math.min(1, dy / dist));

  return (
    <motion.g
      initial={{
        x: prevNode?.position.x ?? node.position.x,
        y: prevNode?.position.y ?? node.position.y
      }}
      animate={{
        x: node.position.x,
        y: node.position.y
      }}
      transition={{
        type: "spring",
        stiffness: 150,
        damping: 20,
        duration: 0.5
      }}
    >
      {/* Glow effect behind Santa */}
      <motion.circle
        cx="0"
        cy="0"
        r="50"
        fill="none"
        stroke={isDelivering ? "#ef4444" : "#22c55e"}
        strokeWidth="3"
        opacity="0.4"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.4, 0.15, 0.4]
        }}
        transition={{
          duration: isDelivering ? 0.5 : 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Ground shadow */}
      <motion.ellipse
        cx="0"
        cy="45"
        rx={isDelivering ? 30 : 25}
        ry="8"
        fill="rgba(0,0,0,0.15)"
        animate={{
          rx: isDelivering ? [25, 35, 25] : [25, 28, 25]
        }}
        transition={{
          duration: isDelivering ? 0.4 : 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      {/* Animated Santa SVG - centered (pure SVG, no foreignObject for Edge) */}
      <g transform="translate(-45 -55)">
        <AnimatedSanta
          isWalking={isDelivering}
          facingLeft={facingLeft}
          lookX={lookX}
          lookY={lookY}
          size={90}
        />
      </g>
    </motion.g>
  );
}

export function SantaMap({
  level,
  gameState,
  onNodeClick,
  onEdgeClick,
  selectedEdge,
  isAnimating = false,
  className,
}: SantaMapProps) {
  const { t } = useLanguage();

  // Mobile-first touch targets per AGE_COGNITIVE_PROFILES.md:
  //   • 3-5  → ≥60×60 px (fat-finger). We use r=36 (≈72 px diameter at 1×).
  //   • 5-7  → ≥48×48 px. r=32 (≈64 px).
  //   • 8+   → r=30 (default).
  // Edge hit-slop scales similarly so paths are easy to tap.
  const NODE_RADIUS_BY_BAND: Record<string, number> = {
    '3-5': 36,
    '5-7': 32,
    '8-10': 30,
    '11-13': 28,
    '14-17': 28,
  };
  const nodeRadius = NODE_RADIUS_BY_BAND[level.ageGroup] ?? 30;
  const edgeHitSlop = level.ageGroup === '3-5' ? 36 : level.ageGroup === '5-7' ? 30 : 24;

  // Calculate SVG viewBox based on node positions
  const viewBox = useMemo(() => {
    if (level.nodes.length === 0) return '0 0 500 400';

    const padding = 60;
    const minX = Math.min(...level.nodes.map(n => n.position.x)) - padding;
    const maxX = Math.max(...level.nodes.map(n => n.position.x)) + padding;
    const minY = Math.min(...level.nodes.map(n => n.position.y)) - padding;
    const maxY = Math.max(...level.nodes.map(n => n.position.y)) + padding;

    return `${minX} ${minY} ${maxX - minX} ${maxY - minY}`;
  }, [level.nodes]);

  // Check if an edge is part of the planned route
  const isEdgeInRoute = (edge: MapEdge): boolean => {
    const route = gameState.selectedPath;
    for (let i = 0; i < route.length - 1; i++) {
      if (
        (route[i] === edge.from && route[i + 1] === edge.to) ||
        (route[i] === edge.to && route[i + 1] === edge.from)
      ) {
        return true;
      }
    }
    return false;
  };


  // Render path decorations (snow, toll symbols)
  const renderPathDecoration = (edge: MapEdge, x: number, y: number) => {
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
      return (
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14">
          ❄️
        </text>
      );
    }

    if (edge.type === 'icy') {
      return (
        <text x={x} y={y + 5} textAnchor="middle" fontSize="14">
          🧊
        </text>
      );
    }

    return null;
  };

  return (
    <svg
      viewBox={viewBox}
      className={cn('w-full h-full', className)}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Background */}
      <rect x="-1000" y="-1000" width="3000" height="3000" fill={SANTA_THEME.background} />

      {/* Grid pattern for visual reference */}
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

      {/* Edges (Paths) */}
      {level.edges.map((edge) => {
        const fromNode = level.nodes.find(n => n.id === edge.from);
        const toNode = level.nodes.find(n => n.id === edge.to);

        if (!fromNode || !toNode) return null;

        const isSelected = selectedEdge === edge.id;
        const inRoute = isEdgeInRoute(edge);

        // Calculate geometry
        let midX = (fromNode.position.x + toNode.position.x) / 2;
        let midY = (fromNode.position.y + toNode.position.y) / 2;

        // Adjust decoration position for curved paths to sit ON the line
        if (edge.type === 'snowy' || edge.type === 'icy') {
            const dx = toNode.position.x - fromNode.position.x;
            const dy = toNode.position.y - fromNode.position.y;
            const len = Math.sqrt(dx * dx + dy * dy);
            // Same offset logic as in getEdgePath
            const offset = 25;
            const offsetX = (-dy / len) * offset;
            const offsetY = (dx / len) * offset;

            // Bezier midpoint at t=0.5 is P_mid + 0.5*Control_Offset
            midX += offsetX * 0.5;
            midY += offsetY * 0.5;
        }

        const pathColor = getPathColor(edge.type, isSelected, inRoute);
        const strokeWidth = getPathStrokeWidth(edge.type, isSelected);
        const pathData = getEdgePath(fromNode.position.x, fromNode.position.y, toNode.position.x, toNode.position.y, edge.type);

        return (
          <motion.g
            key={edge.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Road border/shadow for depth */}
            <path
              d={pathData}
              stroke="rgba(0,0,0,0.1)"
              strokeWidth={strokeWidth + 4}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Clickable path area (larger hit target) */}
            <path
              d={pathData}
              stroke="transparent"
              strokeWidth={edgeHitSlop}
              fill="none"
              className={cn(edge.type !== 'blocked' ? "cursor-pointer" : "")}
              onClick={() => edge.type !== 'blocked' && onEdgeClick(edge.id)}
            />

            {/* Visible path */}
            <motion.path
              d={pathData}
              stroke={pathColor}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray={edge.type === 'blocked' ? '10 5' : undefined}
              initial={false}
              animate={{
                stroke: pathColor,
                strokeWidth: strokeWidth
              }}
              className={cn(
                'transition-all duration-300',
                edge.type !== 'blocked' && 'cursor-pointer hover:filter drop-shadow-md'
              )}
              onClick={() => edge.type !== 'blocked' && onEdgeClick(edge.id)}
            />

            {/* Path decoration */}
            {renderPathDecoration(edge, midX, midY)}


            {/* Time indicator (for ages 5+) */}
            {edge.type !== 'blocked' && level.ageGroup !== '3-5' && (
              <g transform={`translate(${midX + 15}, ${midY - 15})`}>
                <rect x="0" y="0" width="24" height="18" rx="4" fill="white" opacity="0.9" />
                <text x="12" y="13" textAnchor="middle" fontSize="10" fill="#6b7280">
                  {edge.baseTime}s
                </text>
              </g>
            )}
          </motion.g>
        );
      })}

      {/* Nodes (Houses) */}
      {level.nodes.map((node, index) => {
        const visited = gameState.visitedNodes.includes(node.id);
        const current = gameState.currentNode === node.id;
        const nextTarget = gameState.selectedPath.length > 0 &&
                           gameState.selectedPath[gameState.selectedPath.length - 1] === node.id;

        // Hide Santa emoji at start node when:
        // 1. During planning: Santa has moved to another node (selectedPath > 1)
        // 2. During delivery: Santa has left start
        const santaHasLeftStart = gameState.selectedPath.length > 1 || (isAnimating && gameState.visitedNodes.length > 1);
        const hideStartSanta = node.type === 'start' && santaHasLeftStart;

        // When Santa leaves: show flag at start, otherwise show Santa at start, house for others
        const nodeEmoji = hideStartSanta ? '🚩' : (node.type === 'start' ? '🎅' : '🏠');

        // Dynamic House Color (consistent per load)
        const houseColor = node.type === 'start' ? '#dcfce7' : `hsl(${(index * 137) % 360}, 70%, 90%)`;

        // Find visible index for "House 1", "House 2" labels
        const housesOnly = level.nodes.filter(n => n.type !== 'start');
        const houseIndex = housesOnly.indexOf(node) + 1;
        const showLabel = node.type !== 'start';

        return (
          <g
             key={node.id}
             transform={`translate(${node.position.x}, ${node.position.y})`}
             className="cursor-pointer group"
             onClick={() => onNodeClick(node.id)}
             role="button"
             aria-label={
               node.type === 'start'
                 ? "Santa's start — North Pole"
                 : visited
                   ? `House ${node.label ?? node.id} — gift delivered`
                   : current
                     ? `House ${node.label ?? node.id} — selected next stop`
                     : `House ${node.label ?? node.id} — tap to visit`
             }
             tabIndex={0}
             onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onNodeClick(node.id); }}
          >
          <motion.g
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: index * 0.1
            }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Shadow */}
            <circle cx="0" cy="4" r={nodeRadius} fill="rgba(0,0,0,0.15)" filter="url(#shadow-sm)" />

            {/* Selection Pulse Ring */}
            {current && (
              <motion.circle
                cx="0" cy="0" r={nodeRadius + 10}
                fill="none" stroke="#eab308" strokeWidth="3"
                initial={{ scale: 0.8, opacity: 1 }}
                animate={{ scale: 1.2, opacity: 0 }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            )}

            {/* Hover/Next Target Ring */}
            {nextTarget && !current && (
               <circle cx="0" cy="0" r={nodeRadius + 6} fill="none" stroke={SANTA_THEME.highlight} strokeWidth="3" strokeDasharray="6 4" className="animate-spin-slow" />
            )}

            {/* Main Node Shape */}
            <motion.circle
              cx="0"
              cy="0"
              r={nodeRadius}
              fill={visited ? '#86efac' : current ? '#fef08a' : houseColor}
              stroke={current ? '#eab308' : visited ? '#22c55e' : '#cbd5e1'}
              strokeWidth={current ? 4 : 3}
              filter={current ? "url(#shadow-lg)" : "url(#shadow-sm)"}
              layout // Smooth transition for color changes
            />

            {/* Icon - Use AnimatedSanta at start, emoji for others */}
            {node.type === 'start' && !hideStartSanta ? (
              <g transform="translate(-30 -40)">
                <AnimatedSanta
                  isWalking={false}
                  facingLeft={false}
                  lookX={0}
                  lookY={0}
                  size={60}
                />
              </g>
            ) : (
              <text
                x="0"
                y="8"
                textAnchor="middle"
                fontSize={node.type === 'start' ? "32" : "24"}
                className="pointer-events-none select-none"
              >
                {nodeEmoji}
              </text>
            )}

             {/* Dynamic Label "House 1" */}
             {showLabel && (
               <g transform="translate(0, 48)">
                 <rect x="-30" y="-10" width="60" height="20" rx="10" fill="white" stroke="rgba(0,0,0,0.1)" strokeWidth="1" className="drop-shadow-sm" />
                 <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="900" style={{ letterSpacing: '0.5px' }}>
                   {node.label || t('game.houseLabel', { index: houseIndex })}
                 </text>
               </g>
            )}

            {/* Gift count (Red Bubble) */}
            {node.type !== 'start' && node.gifts > 0 && !visited && (
              <g transform="translate(20, -20)">
                <circle cx="0" cy="0" r="13" fill="#ef4444" stroke="white" strokeWidth="2" className="animate-bounce" style={{ animationDuration: '3s' }} />
                {node.gifts === 1 ? (
                  <text x="0" y="4" textAnchor="middle" fontSize="14">🎁</text>
                ) : (
                  <text x="0" y="5" textAnchor="middle" fontSize="13" fill="white" fontWeight="bold">
                    {node.gifts}
                  </text>
                )}
              </g>
            )}

            {/* Delivery Animation (Flying Gift) when Arrived */}
            {current && node.type !== 'start' && (
               <motion.g
                 initial={{ y: 0, opacity: 1, scale: 0.5 }}
                 animate={{ y: -50, opacity: 0, scale: 1.5 }}
                 transition={{ duration: 1, ease: "easeOut" }}
               >
                <text x="0" y="-35" fontSize="24">🎁</text>
               </motion.g>
            )}

            {/* Visited checkmark */}
            {visited && node.type !== 'start' && (
              <motion.g
                transform="translate(20, 20)"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
              >
                <circle cx="0" cy="0" r="11" fill="#22c55e" stroke="white" strokeWidth="2" />
                <path d="M -4 0 L 0 4 L 4 -4" stroke="white" strokeWidth="2.5" fill="none" />
              </motion.g>
            )}
          </motion.g>
          </g>
        );
      })}

      {/* Animated Walking Santa - Shows when Santa has moved from start */}
      {/* During planning: show at last selected node */}
      {/* During delivery: show at current delivery node */}
      {(gameState.selectedPath.length > 1 || (isAnimating && gameState.currentNode)) && (
        <>
          {/* Path trace animation - shows route being drawn during delivery */}
          {isAnimating && (
            <AnimatedPathTrace
              level={level}
              visitedNodes={gameState.visitedNodes}
              isAnimating={isAnimating}
            />
          )}

          {/* Walking Santa character - follows selection during planning, follows delivery during execution */}
          <WalkingSanta
            level={level}
            currentNode={isAnimating ? gameState.currentNode : gameState.selectedPath[gameState.selectedPath.length - 1]}
            previousNode={isAnimating
              ? (gameState.visitedNodes.length >= 2 ? gameState.visitedNodes[gameState.visitedNodes.length - 2] : null)
              : (gameState.selectedPath.length >= 2 ? gameState.selectedPath[gameState.selectedPath.length - 2] : null)
            }
            isDelivering={isAnimating}
          />
        </>
      )}
    </svg>
  );
}

export default SantaMap;
