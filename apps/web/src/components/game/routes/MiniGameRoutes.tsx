import type { ReactNode } from 'react';

import ClockMaster from '../clock-master';
import YogaGame from '../YogaGame';
import TowerHanoiRoute from '../tower-hanoi/TowerHanoiRoute';
import { SantaDeliveryRoute } from '../santa-delivery';
import LegoRoute from '../lego/LegoRoute';

export interface MiniGameRoutesProps {
  playerName: string;
  playerAge?: number;
  profileId?: string;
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
  lego: ReactNode;
} {
  const { playerName, playerAge, profileId, onGoHome, onBackToModes, onYogaComplete, onClockComplete } = props;

  return {
    yogaPlaying: <YogaGame onComplete={onYogaComplete} onQuit={onGoHome} />,
    clockPlaying: <ClockMaster playerName={playerName} playerAge={playerAge} profileId={profileId} onQuit={onGoHome} onComplete={onClockComplete} />,
    hanoi: <TowerHanoiRoute onBackToModes={onBackToModes} />,
    santaDelivery: <SantaDeliveryRoute onBackToModes={onBackToModes} />,
    lego: <LegoRoute onBackToModes={onBackToModes} playerAge={playerAge} />,
  };
}
