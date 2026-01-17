/**
 * Santa's Delivery - How to Play Modal
 *
 * Educational popup explaining game rules, mechanics, and features
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Book, Map, Clock, Coins, Brain, Target, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const [activeTab, setActiveTab] = useState<'basics' | 'paths' | 'strategy'>('basics');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom-4">

        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <Book className="h-8 w-8" />
            <h2 className="text-2xl font-black">How to Play</h2>
          </div>
          <p className="text-red-100 text-sm">Help Santa deliver gifts by planning the best routes!</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          <button
            onClick={() => setActiveTab('basics')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-bold transition-colors',
              activeTab === 'basics'
                ? 'bg-white text-red-600 border-b-2 border-red-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            🎮 Basics
          </button>
          <button
            onClick={() => setActiveTab('paths')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-bold transition-colors',
              activeTab === 'paths'
                ? 'bg-white text-red-600 border-b-2 border-red-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            🛣️ Paths
          </button>
          <button
            onClick={() => setActiveTab('strategy')}
            className={cn(
              'flex-1 px-4 py-3 text-sm font-bold transition-colors',
              activeTab === 'strategy'
                ? 'bg-white text-red-600 border-b-2 border-red-600'
                : 'text-gray-600 hover:text-gray-900'
            )}
          >
            🧠 Strategy
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(85vh-200px)]">

          {/* Basics Tab */}
          {activeTab === 'basics' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-gray-800 mb-3 flex items-center gap-2">
                  <Map className="h-5 w-5 text-red-500" />
                  The Mission
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  Santa needs to deliver gifts to all the houses before morning! Your job is to plan the fastest route.
                </p>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <h4 className="font-bold text-blue-900 mb-2">📝 How to Play:</h4>
                <ol className="space-y-2 text-sm text-blue-800">
                  <li><strong>1. See the Map:</strong> Houses show gift bubbles (🎁). Paths connect them.</li>
                  <li><strong>2. Plan Your Route:</strong> Tap houses in order. Watch your route build!</li>
                  <li><strong>3. Lock It In:</strong> Tap "START DELIVERY" when ready.</li>
                  <li><strong>4. Watch Santa:</strong> He'll follow your exact plan—no changes!</li>
                  <li><strong>5. Learn & Replay:</strong> See your efficiency and try to beat it!</li>
                </ol>
              </div>

              <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                <h4 className="font-bold text-yellow-900 mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Important Rule
                </h4>
                <p className="text-sm text-yellow-800">
                  <strong>Once you start delivery, you can't change the route!</strong> This teaches you to think ahead and plan carefully.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-2">🏠 Reading the Map:</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎅</span>
                    <span><strong>START</strong> - Where Santa begins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🏠</span>
                    <span><strong>HOUSE 1, HOUSE 2...</strong> - Delivery destinations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-6 h-6 rounded-full bg-red-500 text-white text-center text-xs leading-6">1</span>
                    <span><strong>Red bubble</strong> - Number of gifts needed</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Paths Tab */}
          {activeTab === 'paths' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-gray-800 mb-3">
                  🛣️ Understanding Path Types
                </h3>
                <p className="text-gray-600 mb-4">
                  Not all roads are equal! Different paths have different speeds and costs.
                </p>
              </div>

              <div className="space-y-4">
                {/* Clear Path */}
                <div className="bg-white rounded-xl p-4 border-2 border-amber-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-1 bg-amber-700 rounded"></div>
                    <h4 className="font-black text-amber-900">Clear Road</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    <strong>Speed:</strong> Fast ⚡<br />
                    <strong>Cost:</strong> Free 💚<br />
                    <strong>Tip:</strong> Always prefer these when available!
                  </p>
                </div>

                {/* Snowy Path */}
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-1 bg-blue-400 rounded" style={{ height: '4px', borderRadius: '50%' }}></div>
                    <h4 className="font-black text-blue-900">Snowy Road ❄️</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    <strong>Speed:</strong> Slow 🐌<br />
                    <strong>Cost:</strong> Free 💚<br />
                    <strong>Visual:</strong> Curvy blue path<br />
                    <strong>Tip:</strong> Takes 30-50% longer. Avoid if you have time pressure!
                  </p>
                </div>

                {/* Toll Road */}
                <div className="bg-white rounded-xl p-4 border-2 border-yellow-300 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <Coins className="h-6 w-6 text-yellow-600" />
                    <h4 className="font-black text-yellow-900">Toll Road 💰</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    <strong>Speed:</strong> Fast ⚡<br />
                    <strong>Cost:</strong> Coins required 💰<br />
                    <strong>Visual:</strong> Gold path with coin symbol<br />
                    <strong>Tip:</strong> Worth it if you're running out of time!
                  </p>
                </div>

                {/* Blocked */}
                <div className="bg-white rounded-xl p-4 border-2 border-red-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">🚧</span>
                    <h4 className="font-black text-red-900">Blocked Road</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    <strong>Speed:</strong> Can't use ❌<br />
                    <strong>Visual:</strong> Red zigzag path<br />
                    <strong>Tip:</strong> Plan around it—find another route!
                  </p>
                </div>
              </div>

              <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Time Labels
                </h4>
                <p className="text-sm text-purple-800">
                  Each path shows how many seconds it takes (like "4s" or "6s"). Add them up to estimate your total time!
                </p>
              </div>
            </div>
          )}

          {/* Strategy Tab */}
          {activeTab === 'strategy' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-gray-800 mb-3 flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-500" />
                  Winning Strategies
                </h3>
                <p className="text-gray-600 mb-4">
                  These tips will help you plan better routes and improve your efficiency!
                </p>
              </div>

              <div className="space-y-4">
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <h4 className="font-bold text-green-900 mb-2">✅ Plan Before You Start</h4>
                  <p className="text-sm text-green-800">
                    Take a few seconds to look at the whole map. Where are all the houses? Which paths are fastest? Planning saves time!
                  </p>
                </div>

                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <h4 className="font-bold text-blue-900 mb-2">🎯 Nearby Houses First</h4>
                  <p className="text-sm text-blue-800">
                    Usually, visiting the closest house next is smart. Going far away and coming back wastes time.
                  </p>
                </div>

                <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                  <h4 className="font-bold text-yellow-900 mb-2">💰 Budget Wisely</h4>
                  <p className="text-sm text-yellow-800">
                    If you have limited coins, save them for shortcuts that save the most time. Don't waste coins on short paths!
                  </p>
                </div>

                <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                  <h4 className="font-bold text-purple-900 mb-2">🔄 Sometimes Go Back</h4>
                  <p className="text-sm text-purple-800">
                    If houses are arranged in a circle around the start, it's often faster to return to the center between deliveries!
                  </p>
                </div>

                <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                  <h4 className="font-bold text-red-900 mb-2">⏱️ Watch the Clock</h4>
                  <p className="text-sm text-red-800">
                    When you see a time limit (like "20 seconds"), add up path times as you plan. Make sure you can finish in time!
                  </p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Understanding Efficiency
                </h4>
                <p className="text-sm text-purple-800 mb-3">
                  After each level, you'll see your <strong>efficiency percentage</strong>. This compares your route to the best possible route.
                </p>
                <ul className="text-xs text-purple-700 space-y-1 ml-4 list-disc">
                  <li><strong>95-100%:</strong> Excellent! Nearly perfect planning!</li>
                  <li><strong>80-94%:</strong> Great job! Room for small improvements.</li>
                  <li><strong>60-79%:</strong> Good effort! Try a different route next time.</li>
                  <li><strong>Below 60%:</strong> Keep practicing! You'll get better!</li>
                </ul>
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <Button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold py-3 rounded-xl"
          >
            Got it! Let's Play 🎅
          </Button>
        </div>

      </div>
    </div>
  );
}

export default HowToPlayModal;
