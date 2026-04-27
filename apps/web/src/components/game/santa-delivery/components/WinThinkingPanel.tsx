/**
 * WinThinkingPanel — thinking insights + coaching hints + strategy reveal.
 *
 * Shown for strategist, optimizer, master tiers only (not explorer, not planner).
 * Commandment #8 (ARCHITECT.md): surface cognitive process, not outcome.
 * Extracted from SantaWinScreen.tsx to keep that file under 150 LOC.
 *
 * @see SantaWinScreen.tsx, winScreenHelpers.ts
 */
import { useState } from 'react';
import { Brain, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPlanningTime, getPlanningInsight } from './winScreenHelpers';
import type { SantaGameResult } from '../types';

interface WinThinkingPanelProps {
  readonly result: SantaGameResult;
  readonly efficiencyHint: string | null;
  readonly canShowBestStrategy: boolean;
  readonly bestStrategy: { title: string; lines: string[] } | null;
  readonly isPlannerTier: boolean;
  readonly t: (key: string) => string;
}

/** Brain insights panel + line-by-line coaching + gated strategy reveal. */
export function WinThinkingPanel({
  result,
  efficiencyHint,
  canShowBestStrategy,
  bestStrategy,
  isPlannerTier,
  t,
}: WinThinkingPanelProps) {
  const [showBestStrategy, setShowBestStrategy] = useState(false);
  const planningInsight = getPlanningInsight(
    result.planningTimeMs,
    result.pathsConsidered,
    result.completed,
    result.routeChanges,
  );

  return (
    <>
      {/* Thinking insights */}
      <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
        <div className="flex items-center gap-2 text-gray-700 font-bold mb-2">
          <Brain className="h-5 w-5" />
          {t('game.santa.ui.yourThinking')}
        </div>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>{t('game.thinking.planningTime')}:</span>
            <span className="font-medium">{formatPlanningTime(result.planningTimeMs)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t('game.thinking.pathsExplored')}:</span>
            <span className="font-medium">{result.pathsConsidered}</span>
          </div>
          <div className="flex justify-between">
            <span>{t('game.thinking.routeChanges')}:</span>
            <span className="font-medium">{result.routeChanges}</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-3 italic">{planningInsight}</p>
      </div>

      {/* Efficiency coaching hints */}
      {efficiencyHint && (
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 mb-6 text-left border-2 border-yellow-200">
          <div className="flex items-center gap-2 text-orange-700 font-bold mb-3">
            <TrendingUp className="h-5 w-5" />
            {t('game.santa.ui.howToGet100') || 'How to Get 100%'}
          </div>
          <div className="space-y-2 text-sm text-gray-700 whitespace-pre-line">
            {efficiencyHint.split('\n\n').map((line, i) => {
              if (line.startsWith('💡') || line.startsWith('✨')) {
                return <p key={i} className="font-bold text-orange-600 mt-2">{line}</p>;
              }
              if (line.trim()) return <p key={i}>{line}</p>;
              return null;
            })}
          </div>
        </div>
      )}

      {/* Strategy reveal after 3+ attempts (scaffolding gate per docs) */}
      {canShowBestStrategy && (
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-4 mb-6 border-2 border-purple-200 text-left">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="text-sm font-black text-purple-800 uppercase tracking-wide">Need a nudge?</div>
              <div className="text-xs text-purple-700">After {result.attempts} tries, here's a best-strategy idea.</div>
            </div>
            <Button
              variant="outline"
              className="border-purple-200 text-purple-800 font-bold"
              onClick={() => setShowBestStrategy(s => !s)}
            >
              {showBestStrategy ? 'Hide' : 'Show'}
            </Button>
          </div>
          {showBestStrategy && bestStrategy && (
            <div className="mt-3 space-y-2 text-sm text-gray-800">
              {bestStrategy.lines.map((l, idx) => (
                <p key={idx} className="leading-relaxed">{l}</p>
              ))}
              {isPlannerTier && (
                <p className="text-xs text-purple-700 font-medium mt-2">
                  Tip: You don't need to copy a route — just try the idea.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

