/**
 * WalkingSanta — animated Santa marker that follows the route.
 *
 * Extracted from SantaMap. During planning it sits at the last selected node;
 * during delivery it walks between nodes. Pure SVG (no foreignObject for Edge).
 */
import { motion } from 'framer-motion';
import { AnimatedSanta } from '../../AnimatedSanta';
import type { SantaLevel } from '../../types';

interface WalkingSantaProps {
  level: SantaLevel;
  currentNode: string;
  previousNode: string | null;
  isDelivering: boolean;
}

export function WalkingSanta({ level, currentNode, previousNode, isDelivering }: WalkingSantaProps) {
  const node = level.nodes.find(n => n.id === currentNode);
  if (!node) return null;

  const prevNode = previousNode ? level.nodes.find(n => n.id === previousNode) : null;

  const dx = prevNode ? node.position.x - prevNode.position.x : 0;
  const dy = prevNode ? node.position.y - prevNode.position.y : 0;
  const dist = Math.max(1, Math.hypot(dx, dy));

  const facingLeft = dx < 0;
  const lookX = Math.max(-1, Math.min(1, dx / dist));
  const lookY = Math.max(-1, Math.min(1, dy / dist));

  return (
    <motion.g
      initial={{
        x: prevNode?.position.x ?? node.position.x,
        y: prevNode?.position.y ?? node.position.y,
      }}
      animate={{ x: node.position.x, y: node.position.y }}
      transition={{ type: 'spring', stiffness: 150, damping: 20, duration: 0.5 }}
    >
      {/* Glow ring behind Santa */}
      <motion.circle
        cx="0"
        cy="0"
        r="50"
        fill="none"
        stroke={isDelivering ? '#ef4444' : '#22c55e'}
        strokeWidth="3"
        opacity="0.4"
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.15, 0.4] }}
        transition={{ duration: isDelivering ? 0.5 : 1.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Ground shadow */}
      <motion.ellipse
        cx="0"
        cy="45"
        rx={isDelivering ? 30 : 25}
        ry="8"
        fill="rgba(0,0,0,0.15)"
        animate={{ rx: isDelivering ? [25, 35, 25] : [25, 28, 25] }}
        transition={{ duration: isDelivering ? 0.4 : 2, repeat: Infinity, ease: 'easeInOut' }}
      />

      <g transform="translate(-45 -55)">
        <AnimatedSanta isWalking={isDelivering} facingLeft={facingLeft} lookX={lookX} lookY={lookY} size={90} />
      </g>
    </motion.g>
  );
}
