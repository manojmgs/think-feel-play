/**
 * useRouteBuilder — user-interaction handlers for building a route.
 *
 * Extracted from SantaGame.tsx to keep that file under 150 LOC.
 * Owns: handleNodeClick, handleEdgeClick, handleResetRoute.
 *
 * @see SantaGame.tsx
 */
import { useCallback } from 'react';
import type React from 'react';
import type { SantaLevel, SantaGameState } from '../types';

interface UseRouteBuilderParams {
  readonly level: SantaLevel;
  readonly gameState: SantaGameState;
  readonly isAnimating: boolean;
  readonly playSantaSound: (effect: string) => void;
  readonly triggerHaptic: (opts: { type: string }) => void;
  readonly setGameState: React.Dispatch<React.SetStateAction<SantaGameState>>;
  readonly setSelectedEdge: React.Dispatch<React.SetStateAction<string | null>>;
  readonly setRouteChanges: React.Dispatch<React.SetStateAction<number>>;
  readonly setPathsConsidered: React.Dispatch<React.SetStateAction<number>>;
  readonly playClick: () => void;
}

interface RouteBuilderHandlers {
  handleNodeClick: (nodeId: string) => void;
  handleEdgeClick: (edgeId: string) => void;
  handleResetRoute: () => void;
}

/** Returns stable click handlers for building and resetting a delivery route. */
export function useRouteBuilder({
  level,
  gameState,
  isAnimating,
  playSantaSound,
  triggerHaptic,
  setGameState,
  setSelectedEdge,
  setRouteChanges,
  setPathsConsidered,
  playClick,
}: UseRouteBuilderParams): RouteBuilderHandlers {
  const handleNodeClick = useCallback(
    (nodeId: string) => {
      if (gameState.phase !== 'planning' || isAnimating) return;

      triggerHaptic({ type: 'selection' });
      playSantaSound('pathSelect');
      setPathsConsidered(prev => prev + 1);

      const lastNode = gameState.selectedPath[gameState.selectedPath.length - 1];
      const connectingEdges = level.edges.filter(
        e =>
          ((e.from === lastNode && e.to === nodeId) || (e.to === lastNode && e.from === nodeId)) &&
          e.type !== 'blocked',
      );
      const edge = [...connectingEdges].sort((a, b) => a.baseTime - b.baseTime)[0];

      if (edge) {
        setGameState(prev => ({
          ...prev,
          selectedPath: [...prev.selectedPath, nodeId],
          selectedEdges: [...prev.selectedEdges, edge.id],
        }));
        setRouteChanges(prev => prev + 1);
      } else {
        triggerHaptic({ type: 'impact' });
      }
    },
    [
      gameState.phase,
      gameState.selectedPath,
      isAnimating,
      level.edges,
      triggerHaptic,
      playSantaSound,
      setPathsConsidered,
      setGameState,
      setRouteChanges,
    ],
  );

  const handleEdgeClick = useCallback(
    (edgeId: string) => {
      if (gameState.phase !== 'planning' || isAnimating) return;

      playClick();
      setSelectedEdge(prev => (prev === edgeId ? null : edgeId));
      setPathsConsidered(prev => prev + 1);

      const edge = level.edges.find(e => e.id === edgeId);
      if (!edge || edge.type === 'blocked') return;

      const lastNode = gameState.selectedPath[gameState.selectedPath.length - 1];
      let nextNode: string | null = null;
      if (edge.from === lastNode) nextNode = edge.to;
      else if (edge.to === lastNode) nextNode = edge.from;

      if (nextNode && !gameState.selectedPath.includes(nextNode)) {
        setGameState(prev => ({
          ...prev,
          selectedPath: [...prev.selectedPath, nextNode!],
          selectedEdges: [...prev.selectedEdges, edgeId],
        }));
        setRouteChanges(prev => prev + 1);
      }
    },
    [
      gameState.phase,
      gameState.selectedPath,
      isAnimating,
      level.edges,
      playClick,
      setSelectedEdge,
      setPathsConsidered,
      setGameState,
      setRouteChanges,
    ],
  );

  const handleResetRoute = useCallback(() => {
    setGameState(prev => ({ ...prev, selectedPath: ['start'], selectedEdges: [] }));
    setSelectedEdge(null);
    setRouteChanges(prev => prev + 1);
  }, [setGameState, setSelectedEdge, setRouteChanges]);

  return { handleNodeClick, handleEdgeClick, handleResetRoute };
}

