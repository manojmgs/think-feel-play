/**
 * Santa's Delivery - How to Play Modal
 *
 * Educational popup explaining game rules, mechanics, and features
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Book, Map, Clock, Coins, Brain, Target, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const [activeTab, setActiveTab] = useState<'basics' | 'paths' | 'strategy'>('basics');
  const { t } = useLanguage();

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
            <h2 className="text-2xl font-black">{t('game.santa.startScreen.howToPlay')}</h2>
          </div>
          <p className="text-red-100 text-sm">{t('game.santa.startScreen.subtitle')}</p>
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
            🎮 {t('game.santa.startScreen.howToPlay')}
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
            🛣️ {t('game.santa.ui.startDelivery')}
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
            🧠 {t('game.santa.ui.yourThinking')}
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
                  {t('game.santa.startScreen.chooseChallenge')}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {t('game.santa.startScreen.subtitle')}
                </p>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <h4 className="font-bold text-blue-900 mb-2">📝 {t('game.santa.startScreen.howToPlay')}</h4>
                <ol className="space-y-2 text-sm text-blue-800">
                  <li><strong>1. {t('game.santa.ui.yourRoute')}</strong> - {t('game.santa.hints.planningTip')}</li>
                  <li><strong>2. {t('game.santa.ui.startDelivery')}</strong> - {t('game.santa.hints.clearIsFaster')}</li>
                  <li><strong>3. {t('game.santa.ui.resetRoute')}</strong> - {t('game.santa.hints.budgetTip')}</li>
                </ol>
              </div>

              <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                <h4 className="font-bold text-yellow-900 mb-2 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  {t('game.santa.ui.howToGet100') || 'Important Rule'}
                </h4>
                <p className="text-sm text-yellow-800">
                  <strong>{t('game.santa.ui.startDelivery')}</strong> - {t('game.santa.hints.planningTip')}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 mb-2">🏠 {t('game.santa.ui.yourJourney')}</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🎅</span>
                    <span><strong>{t('game.santa.ui.startDelivery')}</strong> - {t('game.santa.startScreen.subtitle')}</span>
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

          {/* Paths Tab - simplified to use translations where appropriate */}
          {activeTab === 'paths' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-gray-800 mb-3">🛣️ {t('game.santa.ui.startDelivery')}</h3>
                <p className="text-gray-600 mb-4">{t('game.santa.hints.clearIsFaster')}</p>
              </div>

              <div className="space-y-4">
                {/* Clear Path */}
                <div className="bg-white rounded-xl p-4 border-2 border-amber-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-1 bg-amber-700 rounded"></div>
                    <h4 className="font-black text-amber-900">{t('game.paths.clear') || 'Clear Road'}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{t('game.paths.clearDescription') || 'Fast and free.'}</p>
                </div>

                {/* Snowy Path */}
                <div className="bg-white rounded-xl p-4 border-2 border-blue-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-1 bg-blue-400 rounded" style={{ height: '4px', borderRadius: '50%' }}></div>
                    <h4 className="font-black text-blue-900">{t('game.paths.snowy') || 'Snowy Road ❄️'}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{t('game.paths.snowyDescription') || 'Slow - avoid if time pressured.'}</p>
                </div>

                {/* Toll Road */}
                <div className="bg-white rounded-xl p-4 border-2 border-yellow-300 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <Coins className="h-6 w-6 text-yellow-600" />
                    <h4 className="font-black text-yellow-900">{t('game.paths.toll') || 'Toll Road'}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{t('game.paths.tollDescription') || 'Fast but costs coins.'}</p>
                </div>

                {/* Blocked */}
                <div className="bg-white rounded-xl p-4 border-2 border-red-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">🚧</span>
                    <h4 className="font-black text-red-900">{t('game.paths.blocked') || 'Blocked Road'}</h4>
                  </div>
                  <p className="text-sm text-gray-600">{t('game.paths.blockedDescription') || 'Cannot be used.'}</p>
                </div>
              </div>

              <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  {t('game.timeLeft')}
                </h4>
                <p className="text-sm text-purple-800">{t('game.santa.hints.clearIsFaster')}</p>
              </div>
            </div>
          )}

          {/* Strategy Tab */}
          {activeTab === 'strategy' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-black text-gray-800 mb-3 flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-500" />
                  {t('game.santa.ui.yourThinking')}
                </h3>
                <p className="text-gray-600 mb-4">{t('game.santa.hints.planningTip')}</p>
              </div>

              <div className="space-y-4">
                <div className="bg-green-50 rounded-xl p-4 border border-green-200">
                  <h4 className="font-bold text-green-900 mb-2">✅ {t('game.santa.hints.planningTip')}</h4>
                  <p className="text-sm text-green-800">{t('game.santa.hints.planningTip')}</p>
                </div>

                <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
                  <h4 className="font-bold text-blue-900 mb-2">🎯 {t('game.santa.hints.clearIsFaster')}</h4>
                  <p className="text-sm text-blue-800">{t('game.santa.hints.clearIsFaster')}</p>
                </div>

                <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-200">
                  <h4 className="font-bold text-yellow-900 mb-2">💰 {t('game.santa.hints.budgetTip')}</h4>
                  <p className="text-sm text-yellow-800">{t('game.santa.hints.budgetTip')}</p>
                </div>

                <div className="bg-purple-50 rounded-xl p-4 border border-purple-200">
                  <h4 className="font-bold text-purple-900 mb-2">🔄 {t('game.santa.hints.clearIsFaster')}</h4>
                  <p className="text-sm text-purple-800">{t('game.santa.hints.clearIsFaster')}</p>
                </div>

                <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                  <h4 className="font-bold text-red-900 mb-2">⏱️ {t('game.timeLeft')}</h4>
                  <p className="text-sm text-red-800">{t('game.santa.hints.planningTip')}</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  {t('game.santa.ui.yourJourney')}
                </h4>
                <p className="text-sm text-purple-800 mb-3">
                  {t('game.santa.ui.yourThinking')} <strong>{t('game.santa.ui.yourJourney')}</strong> {t('game.santa.hints.planningTip')}
                </p>
                <ul className="text-xs text-purple-700 space-y-1 ml-4 list-disc">
                  <li><strong>95-100%:</strong> {t('game.santa.hints.perf') || 'Excellent! Nearly perfect planning!'}</li>
                  <li><strong>80-94%:</strong> {t('game.santa.hints.great') || 'Great job! Room for small improvements.'}</li>
                  <li><strong>60-79%:</strong> {t('game.santa.hints.good') || 'Good effort! Try a different route next time.'}</li>
                  <li><strong>Below 60%:</strong> {t('game.santa.hints.keepTrying') || 'Keep practicing! You\'ll get better!'}</li>
                </ul>
              </div>

              <div className="bg-gradient-to-br from-indigo-50 to-sky-50 rounded-xl p-4 border border-indigo-200">
                <h4 className="font-bold text-indigo-900 mb-2">🏠 Home base strategy (levels with a center)</h4>
                <p className="text-sm text-indigo-800 mb-2">
                  Sometimes the fastest plan is to return to the start between houses.
                </p>
                <ul className="text-xs text-indigo-700 space-y-1 ml-4 list-disc">
                  <li><strong>Try:</strong> Start → House → Start → House → Start…</li>
                  <li>Snowy roads are slower, so “crossing” between houses can cost extra time.</li>
                  <li>Watch the seconds printed on each road.</li>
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
            {t('game.santa.startScreen.howToPlay')} 🎅
          </Button>
        </div>

      </div>
    </div>
  );
}

export default HowToPlayModal;
