/**
 * LEGO Builder — Main Route Component.
 *
 * Self-contained router for the LEGO Builder game, mirroring the pattern used
 * by SantaDeliveryRoute / TowerHanoiRoute. Bridges the platform game host to
 * the module's internal category → game-list → builder flow.
 */

import { useCallback, useState } from 'react';
import type { LegoCategory, LegoGame } from '@/data/legoContent';
import LegoCategorySelect from './LegoCategorySelect';
import LegoGameList from './LegoGameList';
import LegoBuilder from './LegoBuilder';
import ArielPalaceBuilder from './palace/ArielPalaceBuilder';
import { ageToPalaceBand } from './palace/palaceEngine';

interface LegoRouteProps {
  /** Return to the game mode picker. */
  onBackToModes: () => void;
  /** Real player age (years). Mapped to a canonical band before it reaches the palace. */
  playerAge?: number;
}

type LegoPhase = 'category' | 'game-list' | 'builder';

interface BuilderSelection {
  game: LegoGame;
  level?: number;
  viewOnly?: boolean;
}

/**
 * Self-contained router for LEGO Builder.
 * Manages flow: category select → game list → builder.
 */
export function LegoRoute({ onBackToModes, playerAge }: LegoRouteProps) {
  const [phase, setPhase] = useState<LegoPhase>('category');
  const [category, setCategory] = useState<LegoCategory | null>(null);
  const [selection, setSelection] = useState<BuilderSelection | null>(null);

  const handleSelectCategory = useCallback((next: LegoCategory) => {
    setCategory(next);
    setPhase('game-list');
  }, []);

  const handleSelectGame = useCallback(
    (game: LegoGame, options?: { level?: number; viewOnly?: boolean }) => {
      setSelection({ game, level: options?.level, viewOnly: options?.viewOnly });
      setPhase('builder');
    },
    [],
  );

  const handleBuilderExit = useCallback(() => {
    setSelection(null);
    setPhase('game-list');
  }, []);

  if (phase === 'builder' && selection) {
    // Ariel's palace uses the storybook 2.5D builder; other games use the grid builder.
    if (selection.game.id === 'ariel-palace') {
      return (
        <ArielPalaceBuilder
          initialLevel={selection.level}
          viewOnly={selection.viewOnly}
          playerAge={ageToPalaceBand(playerAge)}
          onComplete={handleBuilderExit}
          onQuit={handleBuilderExit}
        />
      );
    }
    return (
      <LegoBuilder
        game={selection.game}
        initialLevel={selection.level}
        viewOnly={selection.viewOnly}
        onComplete={handleBuilderExit}
        onQuit={handleBuilderExit}
      />
    );
  }

  if (phase === 'game-list' && category) {
    return (
      <LegoGameList
        category={category}
        onSelectGame={handleSelectGame}
        onBack={() => setPhase('category')}
      />
    );
  }

  return <LegoCategorySelect onSelectCategory={handleSelectCategory} onBack={onBackToModes} />;
}

export default LegoRoute;
