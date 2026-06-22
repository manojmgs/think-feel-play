/**
 * RouteVisualization — animated step-by-step route cards.
 *
 * Extracted from SantaWinScreen to keep that file under 150 LOC.
 * Shows each node in the player's chosen route as a card.
 */
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getLevelById } from '../engine/levels';
import { getHouseColor } from './winScreenHelpers';

interface RouteVisualizationProps {
  readonly route: readonly string[];
  readonly levelId: string;
  readonly t: (key: string, params?: Record<string, unknown>) => string;
}

export function RouteVisualization({ route, levelId, t }: RouteVisualizationProps) {
  const level = getLevelById(levelId);
  const housesOnly = level?.nodes.filter(n => n.type !== 'start') ?? [];

  return (
    <div className="bg-white/50 rounded-2xl p-4 mb-6 border border-white/50 shadow-inner">
      <div className="text-sm font-black text-gray-700 mb-4 flex items-center justify-center gap-2 uppercase tracking-wide">
        🗺️ {t('game.santa.ui.yourJourney')}
      </div>

      <div className="flex flex-wrap justify-center gap-2 items-center">
        {route.map((nodeId, index) => {
          const color = getHouseColor(nodeId, levelId);
          const isStart = nodeId === 'start';
          const houseIndex = housesOnly.findIndex(n => n.id === nodeId) + 1;

          return (
            <div
              key={`${nodeId}-${index}`}
              className="flex items-center animate-in fade-in slide-in-from-bottom-2"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                  {t('game.step')} {index + 1}
                </span>
                <div
                  className={cn(
                    'px-4 py-3 rounded-xl flex flex-col items-center gap-1 shadow-md border-2',
                    'transform transition-all hover:scale-110 hover:-rotate-2 bg-white',
                    isStart ? 'border-green-200' : 'border-gray-100',
                  )}
                  style={{ backgroundColor: !isStart ? color : '#f0fdf4' }}
                >
                  <span className="text-2xl filter drop-shadow-sm">{isStart ? '🎅' : '🏠'}</span>
                  <span className={cn('text-xs font-black uppercase tracking-tight', isStart ? 'text-green-700' : 'text-gray-700')}>
                    {isStart ? t('game.start') : t('game.houseLabel', { index: houseIndex })}
                  </span>
                </div>
              </div>

              {index < route.length - 1 && (
                <div className="mx-1 mt-4 text-gray-300">
                  <ArrowRight className="h-5 w-5" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

