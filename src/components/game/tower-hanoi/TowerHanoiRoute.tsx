import { useCallback, useState } from 'react';
import { AnalyticsService } from '@/services/AnalyticsService';
import { useAuth } from '@/contexts/AuthContext';
import HanoiStartScreen, { HanoiStartOptions } from './HanoiStartScreen';
import HanoiGame, { HanoiGameResult } from './HanoiGame';
import HanoiWinScreen from './HanoiWinScreen';

interface TowerHanoiRouteProps {
  onBackToModes: () => void;
}

/**
 * Self-contained router for Tower of Hanoi.
 * Keeps ThinkFeelGame.tsx changes minimal and safe.
 */
const TowerHanoiRoute = ({ onBackToModes }: TowerHanoiRouteProps) => {
  const { user } = useAuth();

  const [phase, setPhase] = useState<'start' | 'playing' | 'win'>('start');
  const [options, setOptions] = useState<HanoiStartOptions | null>(null);
  const [result, setResult] = useState<HanoiGameResult | null>(null);

  const handleStart = useCallback(
    (opts: HanoiStartOptions) => {
      setOptions(opts);
      setResult(null);
      setPhase('playing');
      AnalyticsService.trackEvent('HANOI_START', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: opts,
      });
    },
    [user]
  );

  const handleWin = useCallback(
    (res: HanoiGameResult) => {
      setResult(res);
      setPhase('win');
      AnalyticsService.trackEvent('HANOI_WIN', {
        userId: user?.id,
        emailOrPhone: user?.emailOrPhone,
        details: res,
      });
    },
    [user]
  );

  if (phase === 'start') {
    return <HanoiStartScreen onBack={onBackToModes} onStart={handleStart} />;
  }

  if (phase === 'playing' && options) {
    return <HanoiGame options={options} onBack={() => setPhase('start')} onWin={handleWin} />;
  }

  if (phase === 'win' && options && result) {
    return (
      <HanoiWinScreen
        result={result}
        onReplay={() => setPhase('playing')}
        onNext={() => setPhase('start')}
        onBackToGames={onBackToModes}
      />
    );
  }

  // Fallback safety
  return <HanoiStartScreen onBack={onBackToModes} onStart={handleStart} />;
};

export default TowerHanoiRoute;

