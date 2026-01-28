import type { ReactNode } from 'react';

import ClockQuest from '../clock-quest/ClockQuestV2';
import YogaGame from '../YogaGame';
import TowerHanoiRoute from '../tower-hanoi/TowerHanoiRoute';
import { SantaDeliveryRoute } from '../santa-delivery';

export interface MiniGameRoutesProps {
  playerName: string;
  onGoHome: () => void;
  onBackToModes: () => void;
  onYogaComplete: () => void;
  onClockComplete: (score: number) => void;
}

export function MiniGameRoutes(props: MiniGameRoutesProps): {
  yogaPlaying: ReactNode;
  clockPlaying: ReactNode;
  hanoi: ReactNode;
  santaDelivery: ReactNode;
} {
  const { playerName, onGoHome, onBackToModes, onYogaComplete, onClockComplete } = props;

  return {
    yogaPlaying: <YogaGame onComplete={onYogaComplete} onQuit={onGoHome} />,
    clockPlaying: <ClockQuest playerName={playerName} onQuit={onGoHome} onComplete={onClockComplete} />,
    hanoi: <TowerHanoiRoute onBackToModes={onBackToModes} />,
    santaDelivery: <SantaDeliveryRoute onBackToModes={onBackToModes} />,
  };
}
