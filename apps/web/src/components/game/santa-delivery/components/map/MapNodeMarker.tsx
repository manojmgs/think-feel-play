/**
 * MapNodeMarker — the visual for a single map node (house or start).
 *
 * Pure presentation: rings, body, icon, label, gift badge, delivery pop and
 * visited check. Interaction (click/keyboard/aria) is owned by the parent
 * <g> in MapNodes, keeping each unit small and single-purpose.
 */
import { motion } from 'framer-motion';
import { AnimatedSanta } from '../../AnimatedSanta';
import { SANTA_THEME } from '../../types';
import type { MapNode } from '../../types';

interface MapNodeMarkerProps {
  node: MapNode;
  index: number;
  visited: boolean;
  current: boolean;
  nextTarget: boolean;
  hideStartSanta: boolean;
  houseColor: string;
  nodeRadius: number;
  label: string;
}

export function MapNodeMarker({
  node,
  index,
  visited,
  current,
  nextTarget,
  hideStartSanta,
  houseColor,
  nodeRadius,
  label,
}: MapNodeMarkerProps) {
  const isStart = node.type === 'start';
  const nodeEmoji = hideStartSanta ? '🚩' : isStart ? '🎅' : '🏠';

  return (
    <motion.g
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, delay: index * 0.1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <circle cx="0" cy="4" r={nodeRadius} fill="rgba(0,0,0,0.15)" filter="url(#shadow-sm)" />

      {current && (
        <motion.circle
          cx="0"
          cy="0"
          r={nodeRadius + 10}
          fill="none"
          stroke="#eab308"
          strokeWidth="3"
          initial={{ scale: 0.8, opacity: 1 }}
          animate={{ scale: 1.2, opacity: 0 }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}

      {nextTarget && !current && (
        <circle
          cx="0"
          cy="0"
          r={nodeRadius + 6}
          fill="none"
          stroke={SANTA_THEME.highlight}
          strokeWidth="3"
          strokeDasharray="6 4"
          className="animate-spin-slow"
        />
      )}

      <motion.circle
        cx="0"
        cy="0"
        r={nodeRadius}
        fill={visited ? '#86efac' : current ? '#fef08a' : houseColor}
        stroke={current ? '#eab308' : visited ? '#22c55e' : '#cbd5e1'}
        strokeWidth={current ? 4 : 3}
        filter={current ? 'url(#shadow-lg)' : 'url(#shadow-sm)'}
        layout
      />

      {isStart && !hideStartSanta ? (
        <g transform="translate(-30 -40)">
          <AnimatedSanta isWalking={false} facingLeft={false} lookX={0} lookY={0} size={60} />
        </g>
      ) : (
        <text x="0" y="8" textAnchor="middle" fontSize={isStart ? '32' : '24'} className="pointer-events-none select-none">
          {nodeEmoji}
        </text>
      )}

      {!isStart && (
        <g transform="translate(0, 48)">
          <rect x="-30" y="-10" width="60" height="20" rx="10" fill="white" stroke="rgba(0,0,0,0.1)" strokeWidth="1" className="drop-shadow-sm" />
          <text x="0" y="4" textAnchor="middle" fontSize="10" fill="#475569" fontWeight="900" style={{ letterSpacing: '0.5px' }}>
            {label}
          </text>
        </g>
      )}

      {!isStart && node.gifts > 0 && !visited && (
        <g transform="translate(20, -20)">
          <circle cx="0" cy="0" r="13" fill="#ef4444" stroke="white" strokeWidth="2" className="animate-bounce" style={{ animationDuration: '3s' }} />
          {node.gifts === 1 ? (
            <text x="0" y="4" textAnchor="middle" fontSize="14">🎁</text>
          ) : (
            <text x="0" y="5" textAnchor="middle" fontSize="13" fill="white" fontWeight="bold">{node.gifts}</text>
          )}
        </g>
      )}

      {current && !isStart && (
        <motion.g
          initial={{ y: 0, opacity: 1, scale: 0.5 }}
          animate={{ y: -50, opacity: 0, scale: 1.5 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        >
          <text x="0" y="-35" fontSize="24">🎁</text>
        </motion.g>
      )}

      {visited && !isStart && (
        <motion.g transform="translate(20, 20)" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
          <circle cx="0" cy="0" r="11" fill="#22c55e" stroke="white" strokeWidth="2" />
          <path d="M -4 0 L 0 4 L 4 -4" stroke="white" strokeWidth="2.5" fill="none" />
        </motion.g>
      )}
    </motion.g>
  );
}
