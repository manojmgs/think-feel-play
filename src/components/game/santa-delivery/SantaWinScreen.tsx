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

// Generate efficiency hint comparing player route vs optimal
// NOTE: Does NOT show the optimal route (that's cheating!) - only coaching hints
const getEfficiencyHint = (result: SantaGameResult, level: ReturnType<typeof getLevelById>): string | null => {
  if (!level || result.overallEfficiency >= 95) return null; // Already near perfect

  const timeDiff = result.timeUsed - result.optimalTime;
  const costDiff = result.costUsed - result.optimalCost;

  // Find what went wrong
  const hints: string[] = [];

  if (timeDiff > 5) {
    hints.push(`⏱️ You took ${timeDiff}s longer than optimal. Try finding shorter paths!`);
  }

  if (costDiff > 0) {
    hints.push(`💰 You spent ${costDiff} more coins. Look for free paths!`);
  }

  if (result.route.length > level.optimalRoute.length) {
    hints.push(`📍 The optimal route had ${level.optimalRoute.length} steps, yours had ${result.route.length}.`);
  }

  // Add general strategy hints based on age group
  if (hints.length > 0) {
    if (level.ageGroup === '5-7') {
      hints.push(`💡 Tip: Clear paths are faster than snowy paths!`);
    } else if (level.ageGroup === '8-10') {
      hints.push(`💡 Tip: Planning your whole route before starting helps!`);
    } else if (level.ageGroup === '11-13') {
      hints.push(`💡 Tip: Sometimes spending money saves time, or vice versa!`);
    }

    return `💡 **How to improve:**\n\n${hints.join('\n\n')}`;
  }

  return null;
};

export function SantaWinScreen({ result, onReplay, onNext, onBackToGames }: SantaWinScreenProps) {
  const efficiencyInfo = getEfficiencyMessage(result.overallEfficiency);
  const planningInsight = getPlanningInsight(result.planningTimeMs, result.pathsConsidered);
  const level = getLevelById(result.levelId);
  const efficiencyHint = getEfficiencyHint(result, level);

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

            {/* Stats Grid - Game Cards */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {/* Gifts Card */}
              <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-green-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 p-1 opacity-10">
                  <Gift className="h-16 w-16" />
                </div>
                <div className="text-green-600 font-bold mb-1 uppercase tracking-wider text-xs">Delivered</div>
                <div className="text-3xl font-black text-green-700 flex items-baseline gap-1">
                  {result.housesDelivered}
                  <span className="text-sm text-green-400 font-bold">/{result.totalHouses}</span>
                </div>
              </div>

              {/* Time Card */}
              <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-blue-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
                <div className="absolute top-0 right-0 p-1 opacity-10">
                  <Clock className="h-16 w-16" />
                </div>
                <div className="text-blue-600 font-bold mb-1 uppercase tracking-wider text-xs">Time</div>
                <div className="text-3xl font-black text-blue-700">
                  {formatTime(result.timeUsed)}
                </div>
                <div className="text-[10px] bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full mt-1 font-bold">
                  Best: {formatTime(result.optimalTime)}
                </div>
              </div>

              {/* Efficiency Card (Full Width if no cost, else half) */}
              <div className={cn(
                "relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-purple-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform",
                result.costUsed === 0 ? "col-span-2" : ""
              )}>
                <div className="absolute top-0 right-0 p-1 opacity-10">
                  <TrendingUp className="h-16 w-16" />
                </div>
                <div className="text-purple-600 font-bold mb-1 uppercase tracking-wider text-xs">Route Efficiency</div>
                <div className="text-4xl font-black text-purple-700 drop-shadow-sm">
                  {Math.round(result.overallEfficiency)}%
                </div>
              </div>

              {/* Cost Card (Conditional) */}
              {result.costUsed > 0 && (
                <div className="relative overflow-hidden bg-white rounded-2xl p-4 shadow-[0_4px_0_0_rgba(0,0,0,0.05)] border-2 border-yellow-100 flex flex-col items-center justify-center group hover:scale-[1.02] transition-transform">
                  <div className="absolute top-0 right-0 p-1 opacity-10">
                    <Coins className="h-16 w-16" />
                  </div>
                  <div className="text-yellow-600 font-bold mb-1 uppercase tracking-wider text-xs">Cost</div>
                  <div className="text-3xl font-black text-yellow-700">
                    {result.costUsed}
                  </div>
                </div>
              )}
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

            {/* Efficiency Improvement Hint */}
            {efficiencyHint && (
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 mb-6 text-left border-2 border-yellow-200">
                <div className="flex items-center gap-2 text-orange-700 font-bold mb-3">
                  <TrendingUp className="h-5 w-5" />
                  How to Get 100% Efficiency
                </div>

                <div className="space-y-2 text-sm text-gray-700 whitespace-pre-line">
                  {efficiencyHint.split('\n').map((line, i) => {
                    if (line.startsWith('💡') || line.startsWith('✨')) {
                      return <p key={i} className="font-bold text-orange-600 mt-2">{line}</p>;
                    }
                    if (line.trim()) {
                      return <p key={i} className="ml-4">{line}</p>;
                    }
                    return null;
                  })}
                </div>
              </div>
            )}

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
            <div className="space-y-4">
              <Button
                onClick={onNext}
                className={cn(
                  'w-full py-8 text-2xl font-black rounded-3xl shadow-[0_8px_0_0_#15803d]',
                  'bg-gradient-to-r from-green-500 to-green-600 border-2 border-green-400',
                  'hover:from-green-600 hover:to-green-700 hover:shadow-[0_10px_0_0_#15803d] hover:-translate-y-1',
                  'active:translate-y-2 active:shadow-none transition-all animate-pulse-subtle'
                )}
              >
                <div className="flex items-center gap-3 drop-shadow-md">
                  <span>Next Level</span>
                  <ArrowRight className="h-8 w-8 stroke-[3px]" />
                </div>
              </Button>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={onReplay}
                  className="flex-1 h-14 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-wide"
                >
                  <RotateCcw className="mr-2 h-5 w-5" />
                  Replay Level
                </Button>

                <Button
                  variant="outline"
                  onClick={onBackToGames}
                  className="flex-1 h-14 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-wide"
                >
                  <Home className="mr-2 h-5 w-5" />
                  Main Menu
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

