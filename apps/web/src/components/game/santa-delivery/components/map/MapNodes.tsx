/**
 * MapNodes — places each node and owns its interaction shell (click, keyboard,
 * aria). The per-node visuals live in MapNodeMarker.
 */
import { useLanguage } from '@/contexts/LanguageContext';
import { MapNodeMarker } from './MapNodeMarker';
import type { SantaLevel, SantaGameState, MapNode } from '../../types';

interface MapNodesProps {
  level: SantaLevel;
  gameState: SantaGameState;
  isAnimating: boolean;
  nodeRadius: number;
  onNodeClick: (nodeId: string) => void;
}

export function MapNodes({ level, gameState, isAnimating, nodeRadius, onNodeClick }: MapNodesProps) {
  const { t } = useLanguage();
  const housesOnly = level.nodes.filter(n => n.type !== 'start');
  const lastSelected = gameState.selectedPath[gameState.selectedPath.length - 1];
  const santaHasLeftStart =
    gameState.selectedPath.length > 1 || (isAnimating && gameState.visitedNodes.length > 1);

  return (
    <>
      {level.nodes.map((node, index) => {
        const visited = gameState.visitedNodes.includes(node.id);
        const current = gameState.currentNode === node.id;
        const nextTarget = gameState.selectedPath.length > 0 && lastSelected === node.id;
        const hideStartSanta = node.type === 'start' && santaHasLeftStart;
        const houseColor = node.type === 'start' ? '#dcfce7' : `hsl(${(index * 137) % 360}, 70%, 90%)`;
        const houseIndex = housesOnly.indexOf(node) + 1;
        const label = node.label || t('game.houseLabel', { index: houseIndex });

        return (
          <g
            key={node.id}
            transform={`translate(${node.position.x}, ${node.position.y})`}
            className="cursor-pointer group"
            onClick={() => onNodeClick(node.id)}
            role="button"
            aria-label={nodeAriaLabel(node, { visited, current })}
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') onNodeClick(node.id);
            }}
          >
            <MapNodeMarker
              node={node}
              index={index}
              visited={visited}
              current={current}
              nextTarget={nextTarget}
              hideStartSanta={hideStartSanta}
              houseColor={houseColor}
              nodeRadius={nodeRadius}
              label={label}
            />
          </g>
        );
      })}
    </>
  );
}

function nodeAriaLabel(node: MapNode, s: { visited: boolean; current: boolean }): string {
  if (node.type === 'start') return "Santa's start — North Pole";
  const name = node.label ?? node.id;
  if (s.visited) return `House ${name} — gift delivered`;
  if (s.current) return `House ${name} — selected next stop`;
  return `House ${name} — tap to visit`;
}
