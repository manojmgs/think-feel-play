/**
 * Santa's Delivery - Win Screen
 *
 * Framework Alignment:
 * - ARCHITECT.md Commandment #3: No extrinsic rewards - show efficiency, not points
 * - ARCHITECT.md Commandment #6: Compare only to past self
 * - ARCHITECT.md Commandment #9: Create Wow Moments
 */

import { Button } from '@/components/ui/button';
import { SantaCharacter } from './SantaCharacter';
import { Clock, Coins, Gift, TrendingUp, Brain, RotateCcw, ArrowRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SantaGameResult } from './types';

import { getLevelById } from './levels';

interface SantaWinScreenProps {
  result: SantaGameResult;
  onReplay: () => void;
  onNext: () => void;
  onBackToGames: () => void;
}

const formatTime = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};

// ...existing code...

// Helper to get house color (matches SantaMap logic)
const getHouseColor = (nodeId: string, levelId: string) => {
  const level = getLevelById(levelId);
  if (!level) return '#e2e8f0';

  const node = level.nodes.find(n => n.id === nodeId);
  if (!node || node.type === 'start') return '#dcfce7'; // Green for start

  const index = level.nodes.indexOf(node);
  const hue = (index * 137) % 360;
  return `hsl(${hue}, 70%, 90%)`;
};

const formatPlanningTime = (ms: number): string => {
  if (ms < 1000) return '< 1 second';
  const seconds = Math.round(ms / 1000);
  return `${seconds} second${seconds !== 1 ? 's' : ''}`;
};

const getEfficiencyMessage = (efficiency: number): { emoji: string; message: string } => {
  if (efficiency >= 95) return { emoji: '🌟', message: 'Perfect route!' };
  if (efficiency >= 80) return { emoji: '⭐', message: 'Excellent planning!' };
  if (efficiency >= 60) return { emoji: '👍', message: 'Good job!' };
  if (efficiency >= 40) return { emoji: '🤔', message: 'Room to improve!' };
  return { emoji: '💪', message: 'Keep practicing!' };
};

const getPlanningInsight = (planningTimeMs: number, pathsConsidered: number): string => {
  const seconds = Math.round(planningTimeMs / 1000);

  if (seconds < 3) {
    return "You jumped right in! Sometimes taking a moment to plan helps.";
  }
  if (seconds < 10 && pathsConsidered > 3) {
    return `You considered ${pathsConsidered} paths in ${seconds} seconds — thoughtful approach!`;
  }
  if (seconds >= 10) {
    return `${seconds} seconds of planning — you're developing strategic thinking!`;
  }
  return `You explored ${pathsConsidered} different options.`;
};

export function SantaWinScreen({ result, onReplay, onNext, onBackToGames }: SantaWinScreenProps) {
  const efficiencyInfo = getEfficiencyMessage(result.overallEfficiency);
  const planningInsight = getPlanningInsight(result.planningTimeMs, result.pathsConsidered);

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-sky-200 to-white overflow-hidden relative">
      {/* Confetti effect */}
      {result.completed && (
        <div className="absolute inset-0 pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-fall"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${3 + Math.random() * 2}s`,
                fontSize: `${16 + Math.random() * 16}px`,
              }}
            >
              {['🎁', '⭐', '❄️', '🎄'][Math.floor(Math.random() * 4)]}
            </div>
          ))}
        </div>
      )}

      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl max-w-lg w-full p-6 text-center">

            {/* Header */}
            <div className="mb-4">
              <SantaCharacter
                size="large"
                emotion={result.completed ? 'proud' : 'tired'}
              />
            </div>

            <h1 className={cn(
              'text-3xl font-black mb-2',
              result.completed ? 'text-green-600' : 'text-orange-600'
            )}>
              {result.completed ? '🎄 All Gifts Delivered! 🎄' : '⏰ Time Ran Out!'}
            </h1>

            <p className="text-gray-600 mb-6">
              {efficiencyInfo.emoji} {efficiencyInfo.message}
            </p>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              {/* Gifts */}
              <div className="bg-green-50 rounded-xl p-3">
                <div className="flex items-center justify-center gap-2 text-green-600 mb-1">
                  <Gift className="h-5 w-5" />
                  <span className="font-bold">Gifts</span>
                </div>
                <div className="text-2xl font-black text-green-700">
                  {result.housesDelivered}/{result.totalHouses}
                </div>
              </div>

              {/* Time */}
              <div className="bg-blue-50 rounded-xl p-3">
                <div className="flex items-center justify-center gap-2 text-blue-600 mb-1">
                  <Clock className="h-5 w-5" />
                  <span className="font-bold">Time</span>
                </div>
                <div className="text-2xl font-black text-blue-700">
                  {formatTime(result.timeUsed)}
                </div>
                <div className="text-xs text-blue-500">
                  Optimal: {formatTime(result.optimalTime)}
                </div>
              </div>

              {/* Cost (if applicable) */}
              {result.costUsed > 0 && (
                <div className="bg-yellow-50 rounded-xl p-3">
                  <div className="flex items-center justify-center gap-2 text-yellow-600 mb-1">
                    <Coins className="h-5 w-5" />
                    <span className="font-bold">Cost</span>
                  </div>
                  <div className="text-2xl font-black text-yellow-700">
                    {result.costUsed}
                  </div>
                  <div className="text-xs text-yellow-500">
                    Optimal: {result.optimalCost}
                  </div>
                </div>
              )}

              {/* Efficiency */}
              <div className="bg-purple-50 rounded-xl p-3">
                <div className="flex items-center justify-center gap-2 text-purple-600 mb-1">
                  <TrendingUp className="h-5 w-5" />
                  <span className="font-bold">Efficiency</span>
                </div>
                <div className="text-2xl font-black text-purple-700">
                  {Math.round(result.overallEfficiency)}%
                </div>
              </div>
            </div>

            {/* Thinking Insights - Per ARCHITECT.md Commandment #8 */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left">
              <div className="flex items-center gap-2 text-gray-700 font-bold mb-2">
                <Brain className="h-5 w-5" />
                Your Thinking
              </div>

              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Planning time:</span>
                  <span className="font-medium">{formatPlanningTime(result.planningTimeMs)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Paths explored:</span>
                  <span className="font-medium">{result.pathsConsidered}</span>
                </div>
                <div className="flex justify-between">
                  <span>Route changes:</span>
                  <span className="font-medium">{result.routeChanges}</span>
                </div>
              </div>

              <p className="text-xs text-gray-500 mt-3 italic">
                {planningInsight}
              </p>
            </div>

            {/* Route visualization */}
            <div className="bg-white/50 rounded-2xl p-4 mb-6 border border-white/50 shadow-inner">
              <div className="text-sm font-black text-gray-700 mb-4 flex items-center justify-center gap-2 uppercase tracking-wide">
                <Brain className="h-5 w-5 text-purple-500" />
                Your Journey
              </div>

              <div className="flex flex-wrap justify-center gap-2 items-center">
                {result.route.map((nodeId, index) => {
                  const level = getLevelById(result.levelId);
                  const color = getHouseColor(nodeId, result.levelId);
                  const isStart = nodeId === 'start';

                  // Calculate strictly consistent House Number matches Map logic
                  const housesOnly = level?.nodes.filter(n => n.type !== 'start') || [];
                  const houseIndex = housesOnly.findIndex(n => n.id === nodeId) + 1;

                  return (
                    <div key={`${nodeId}-${index}`} className="flex items-center animate-in fade-in slide-in-from-bottom-2" style={{ animationDelay: `${index * 150}ms` }}>

                      <div className="flex flex-col items-center">
                         <span className="text-[10px] uppercase font-bold text-gray-400 mb-1">
                           Step {index + 1}
                         </span>

                         <div
                          className={cn(
                            "px-4 py-3 rounded-xl flex flex-col items-center gap-1 shadow-md border-2 transform transition-all hover:scale-110 hover:-rotate-2 bg-white",
                             isStart ? "border-green-200" : "border-gray-100"
                          )}
                          style={{ backgroundColor: !isStart ? color : '#f0fdf4' }}
                        >
                          <span className="text-2xl filter drop-shadow-sm">{isStart ? '🎅' : '🏠'}</span>
                          <span className={cn(
                            "text-xs font-black uppercase tracking-tight",
                            isStart ? "text-green-700" : "text-gray-700"
                          )}>
                            {isStart ? 'Start' : `House ${houseIndex}`}
                          </span>
                        </div>
                      </div>

                      {index < result.route.length - 1 && (
                        <div className="mx-1 mt-4 text-gray-300">
                          <ArrowRight className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2">
              <Button
                onClick={onNext}
                className={cn(
                  'w-full py-5 text-lg font-bold rounded-xl',
                  'bg-gradient-to-r from-green-500 to-green-600',
                  'hover:from-green-600 hover:to-green-700'
                )}
              >
                <ArrowRight className="mr-2 h-5 w-5" />
                Next Level 🎄
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={onReplay}
                  className="flex-1"
                >
                  <RotateCcw className="mr-2 h-4 w-4" />
                  Try Again
                </Button>

                <Button
                  variant="ghost"
                  onClick={onBackToGames}
                  className="flex-1"
                >
                  <Home className="mr-2 h-4 w-4" />
                  Games
                </Button>
              </div>
            </div>

            {/* Parent insight */}
            <div className="mt-6 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500">
                👨‍👩‍👧 Parents: This game develops route planning, cost-benefit analysis,
                and algorithmic thinking through consequence-based learning.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CSS for animations */}
      <style>{`
        @keyframes fall {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(110vh) rotate(360deg);
            opacity: 0;
          }
        }
        .animate-fall {
          animation: fall linear infinite;
        }
      `}</style>
    </div>
  );
}

