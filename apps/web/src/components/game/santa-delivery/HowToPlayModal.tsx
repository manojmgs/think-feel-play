/**
 * Santa's Delivery - How to Play Modal
 *
 * Educational popup — all colors driven by CSS tokens (.pm-*) so the modal
 * adapts automatically to every kid-theme game world.
 *
 * Token classes used:
 *   .pm-modal-wrap        — border-radius + shadow from --theme-modal-radius
 *   .pm-modal-header      — header bg/text from --theme-modal-header-bg/text
 *   .pm-modal-subtitle    — header subtitle from --theme-modal-sub-text
 *   .pm-modal-tabs        — tab-bar bg
 *   .pm-tab-trigger       — inactive tab
 *   .pm-tab-active        — active tab indicator
 *   .pm-modal-body        — content area bg
 *   .pm-modal-footer      — footer bg + border
 *   .pm-cta-btn           — primary action button with press feedback
 *   .pm-info-card         — insight (blue) panel
 *   .pm-info-card-warn    — warning (yellow) panel
 *   .pm-info-card-success — success (green) panel
 *   .pm-info-card-neutral — neutral (gray) panel
 *   .pm-game-heading      — typography tokens applied to headings
 */
import { useState } from 'react';
import { X, Book, Map, Clock, Coins, Brain, Target, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/contexts/LanguageContext';

/* ────────────────────────────────────────────────────────
   Sub-components: one per tab — keeps parent complexity ≤10
   ──────────────────────────────────────────────────────── */
function TabBasics({ t }: { t: (k: string) => string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg pm-game-heading pm-heading mb-3 flex items-center gap-2">
          <Map className="h-5 w-5 theme-text-primary" />
          {t('game.santa.startScreen.chooseChallenge')}
        </h3>
        <p className="pm-text-secondary leading-relaxed">{t('game.santa.startScreen.subtitle')}</p>
      </div>
      <div className="pm-info-card">
        <h4 className="font-bold mb-2">📝 {t('game.santa.startScreen.howToPlay')}</h4>
        <ol className="space-y-2 text-sm">
          <li><strong>1. {t('game.santa.ui.yourRoute')}</strong> — {t('game.santa.hints.planningTip')}</li>
          <li><strong>2. {t('game.santa.ui.startDelivery')}</strong> — {t('game.santa.hints.clearIsFaster')}</li>
          <li><strong>3. {t('game.santa.ui.resetRoute')}</strong> — {t('game.santa.hints.budgetTip')}</li>
        </ol>
      </div>
      <div className="pm-info-card-warn">
        <h4 className="font-bold mb-2 flex items-center gap-2">
          <Target className="h-4 w-4" />
          {t('game.santa.ui.howToGet100') || 'Important Rule'}
        </h4>
        <p className="text-sm">
          <strong>{t('game.santa.ui.startDelivery')}</strong> — {t('game.santa.hints.planningTip')}
        </p>
      </div>
      <div>
        <h4 className="pm-game-heading pm-heading mb-2">🏠 {t('game.santa.ui.yourJourney')}</h4>
        <div className="space-y-2 text-sm pm-text-secondary">
          <div className="flex items-center gap-2"><span className="text-xl">🎅</span><span><strong className="pm-text">{t('game.santa.ui.startDelivery')}</strong> — {t('game.santa.startScreen.subtitle')}</span></div>
          <div className="flex items-center gap-2"><span className="text-xl">🏠</span><span><strong className="pm-text">HOUSE 1, HOUSE 2…</strong> — Delivery destinations</span></div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full text-white text-xs font-bold" style={{ background: 'var(--theme-primary)' }}>1</span>
            <span><strong className="pm-text">Bubble badge</strong> — Number of gifts needed</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabPaths({ t }: { t: (k: string) => string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg pm-game-heading pm-heading mb-3">🛣️ {t('game.santa.ui.startDelivery')}</h3>
        <p className="pm-text-secondary mb-4">{t('game.santa.hints.clearIsFaster')}</p>
      </div>
      <div className="space-y-4">
        <div className="pm-info-card-warn">
          <div className="flex items-center gap-3 mb-2"><div className="w-12 h-1 rounded" style={{ background: 'var(--theme-warning, #FFB347)' }}></div><h4>{t('game.paths.clear') || 'Clear Road'}</h4></div>
          <p className="text-sm pm-text-secondary">{t('game.paths.clearDescription') || 'Fast and free.'}</p>
        </div>
        <div className="pm-info-card">
          <div className="flex items-center gap-3 mb-2"><div className="w-12 rounded" style={{ height: '4px', background: 'var(--theme-secondary, #2196F3)', borderRadius: '50%' }}></div><h4>{t('game.paths.snowy') || 'Snowy Road ❄️'}</h4></div>
          <p className="text-sm pm-text-secondary">{t('game.paths.snowyDescription') || 'Slow — avoid if time‑pressured.'}</p>
        </div>
        <div className="pm-info-card-warn">
          <div className="flex items-center gap-3 mb-2"><Coins className="h-6 w-6" style={{ color: 'var(--theme-warning, #FF9800)' }} /><h4>{t('game.paths.toll') || 'Toll Road'}</h4></div>
          <p className="text-sm pm-text-secondary">{t('game.paths.tollDescription') || 'Fast but costs coins.'}</p>
        </div>
        <div className="pm-info-card-neutral">
          <div className="flex items-center gap-3 mb-2"><span className="text-2xl">🚧</span><h4>{t('game.paths.blocked') || 'Blocked Road'}</h4></div>
          <p className="text-sm pm-text-secondary">{t('game.paths.blockedDescription') || 'Cannot be used.'}</p>
        </div>
      </div>
      <div className="pm-info-card">
        <h4 className="font-bold mb-2 flex items-center gap-2"><Clock className="h-4 w-4" />{t('game.timeLeft')}</h4>
        <p className="text-sm pm-text-secondary">{t('game.santa.hints.clearIsFaster')}</p>
      </div>
    </div>
  );
}

function TabStrategy({ t }: { t: (k: string) => string }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg pm-game-heading pm-heading mb-3 flex items-center gap-2">
          <Brain className="h-5 w-5 theme-text-accent" />
          {t('game.santa.ui.yourThinking')}
        </h3>
        <p className="pm-text-secondary mb-4">{t('game.santa.hints.planningTip')}</p>
      </div>
      <div className="space-y-4">
        <div className="pm-info-card-success"><h4 className="font-bold mb-2">✅ {t('game.santa.hints.planningTip')}</h4><p className="text-sm pm-text-secondary">{t('game.santa.hints.planningTip')}</p></div>
        <div className="pm-info-card"><h4 className="font-bold mb-2">🎯 {t('game.santa.hints.clearIsFaster')}</h4><p className="text-sm pm-text-secondary">{t('game.santa.hints.clearIsFaster')}</p></div>
        <div className="pm-info-card-warn"><h4 className="font-bold mb-2">💰 {t('game.santa.hints.budgetTip')}</h4><p className="text-sm pm-text-secondary">{t('game.santa.hints.budgetTip')}</p></div>
        <div className="pm-info-card-neutral"><h4 className="font-bold mb-2">🔄 {t('game.santa.hints.clearIsFaster')}</h4><p className="text-sm pm-text-secondary">{t('game.santa.hints.clearIsFaster')}</p></div>
        <div className="pm-info-card-neutral"><h4 className="font-bold mb-2">⏱️ {t('game.timeLeft')}</h4><p className="text-sm pm-text-secondary">{t('game.santa.hints.planningTip')}</p></div>
      </div>
      <div className="pm-info-card-success">
        <h4 className="font-bold mb-2 flex items-center gap-2"><TrendingUp className="h-4 w-4" />{t('game.santa.ui.yourJourney')}</h4>
        <p className="text-sm pm-text-secondary mb-3">{t('game.santa.ui.yourThinking')} <strong className="pm-text">{t('game.santa.ui.yourJourney')}</strong> {t('game.santa.hints.planningTip')}</p>
        <ul className="text-xs pm-text-secondary space-y-1 ml-4 list-disc">
          <li><strong className="pm-text">95–100%:</strong> {t('game.santa.hints.perf') || 'Excellent! Nearly perfect planning!'}</li>
          <li><strong className="pm-text">80–94%:</strong> {t('game.santa.hints.great') || 'Great job! Room for small improvements.'}</li>
          <li><strong className="pm-text">60–79%:</strong> {t('game.santa.hints.good') || 'Good effort! Try a different route next time.'}</li>
          <li><strong className="pm-text">Below 60%:</strong> {t('game.santa.hints.keepTrying') || "Keep practicing! You'll get better!"}</li>
        </ul>
      </div>
      <div className="pm-info-card">
        <h4 className="font-bold mb-2">🏠 Home base strategy</h4>
        <p className="text-sm pm-text-secondary mb-2">Sometimes the fastest plan is to return to the start between houses.</p>
        <ul className="text-xs pm-text-secondary space-y-1 ml-4 list-disc">
          <li><strong className="pm-text">Try:</strong> Start → House → Start → House → Start…</li>
          <li>Snowy roads are slower — "crossing" between houses can cost extra time.</li>
          <li>Watch the seconds printed on each road.</li>
        </ul>
      </div>
    </div>
  );
}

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
      {/* Modal shell — radius + shadow from theme tokens */}
      <div className="pm-modal-wrap max-w-2xl w-full max-h-[85vh] overflow-hidden animate-in slide-in-from-bottom-4">

        {/* ── Header — bg + text color from --theme-modal-header-bg/text ── */}
        <div className="pm-modal-header p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-3 mb-2">
            <Book className="h-8 w-8" />
            <h2 className="text-2xl pm-game-heading">{t('game.santa.startScreen.howToPlay')}</h2>
          </div>
          <p className="text-sm pm-modal-subtitle">{t('game.santa.startScreen.subtitle')}</p>
        </div>

        {/* ── Tabs — bar bg + per-tab indicator from tokens ── */}
        <div className="pm-modal-tabs flex">
          {(
            [
              { id: 'basics',   label: t('game.santa.startScreen.howToPlay'), emoji: '🎮' },
              { id: 'paths',    label: t('game.santa.ui.startDelivery'),      emoji: '🛣️' },
              { id: 'strategy', label: t('game.santa.ui.yourThinking'),       emoji: '🧠' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex-1 px-4 py-3 text-sm transition-colors pm-tab-trigger',
                activeTab === tab.id && 'pm-tab-active',
              )}
            >
              {tab.emoji} {tab.label}
            </button>
          ))}
        </div>

        {/* ── Content — dispatches to extracted tab sub-components ── */}
        <div className="pm-modal-body p-6 overflow-y-auto max-h-[calc(85vh-200px)]">
          {activeTab === 'basics'   && <TabBasics   t={t} />}
          {activeTab === 'paths'    && <TabPaths    t={t} />}
          {activeTab === 'strategy' && <TabStrategy t={t} />}
        </div>

        {/* ── Footer — bg from tokens ── */}
        <div className="pm-modal-footer p-4">
          <button
            onClick={onClose}
            className="pm-cta-btn w-full py-3 text-base font-bold"
          >
            {t('game.santa.startScreen.howToPlay')} 🎅
          </button>
        </div>

      </div>
    </div>
  );
}

export default HowToPlayModal;
