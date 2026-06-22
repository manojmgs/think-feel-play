import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { EnableSoundsPrompt } from './EnableSoundsPrompt';
import PieceStyleSwitcher, { type HanoiPieceStyle } from './PieceStyleSwitcher';
import { THEME_COLORS } from '@pequemente/shared/types/hanoi';
import ParentHintDialog from './ParentHintDialog';

export type HanoiTier = 'baby' | 'little' | 'clever' | 'master';

export type HanoiStartOptions = {
  tier: HanoiTier;
  disks: number;
  hintsEnabled: boolean;
  timerEnabled: boolean;
  pieceStyle: HanoiPieceStyle;
};

interface HanoiStartScreenProps {
  onStart: (options: HanoiStartOptions) => void;
  onBack: () => void;
}

const HanoiStartScreen = ({ onStart, onBack }: HanoiStartScreenProps) => {
  const { t } = useLanguage();

  const tiers = useMemo(
    () => [
      { id: 'baby' as const, disks: 2, label: t('game.hanoi.tier.baby') }, // ages 3-5
      { id: 'little' as const, disks: 3, label: t('game.hanoi.tier.little') }, // ages 5-8
      { id: 'clever' as const, disks: 4, label: t('game.hanoi.tier.clever') }, // ages 9-12
      { id: 'master' as const, disks: 6, label: t('game.hanoi.tier.master') }, // ages 12-15
    ],
    [t]
  );

  const [tier, setTier] = useState<HanoiTier>('little');
  const [hintsEnabled, setHintsEnabled] = useState(true);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [pieceStyle, setPieceStyle] = useState<HanoiPieceStyle>(() => {
    try {
      const saved = localStorage.getItem('hanoi_piece_style');
      if (saved === 'penguin' || saved === 'disk') return saved;
    } catch {
      // ignore
    }
    return 'penguin';
  });

  const [showEnableSoundsPrompt, setShowEnableSoundsPrompt] = useState(false);
  const [showParentHints, setShowParentHints] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('hanoi_sounds_enabled');
      if (saved === null) {
        // only show prompt if no preference exists
        setShowEnableSoundsPrompt(true);
      }
    } catch (e) {
      // ignore storage errors and don't show prompt
    }
  }, []);

  // Default toggles based on tier
  const handleSelectTier = (next: HanoiTier) => {
    setTier(next);

    let nextHints = hintsEnabled;
    let nextTimer = timerEnabled;

    // Age-group sensible defaults
    if (next === 'baby') {
      nextHints = true;
      nextTimer = false;
    }
    if (next === 'little') {
      nextHints = true;
      nextTimer = false;
    }
    if (next === 'clever') {
      nextHints = false;
      nextTimer = false;
    }
    if (next === 'master') {
      nextHints = false;
      nextTimer = true;
    }

    setHintsEnabled(nextHints);
    setTimerEnabled(nextTimer);
  };

  const handleApplyAndStart = () => {
    // persist so future starts keep the same style
    try {
      localStorage.setItem('hanoi_piece_style', pieceStyle);
    } catch {
      // ignore
    }

    onStart({
      tier,
      disks: (tiers.find((x) => x.id === tier) ?? tiers[0]).disks,
      hintsEnabled,
      timerEnabled,
      pieceStyle,
    });
  };

  const themePreview = THEME_COLORS.winter;

  return (
    <div className="fixed inset-0 bg-background overflow-hidden relative">
      <div className="relative z-10 w-full h-full overflow-y-auto safe-area-inset">
        <div className="min-h-full flex flex-col items-center justify-center p-4">
          <div className="game-card max-w-xl w-full text-center slide-up my-auto">
            <div className="flex items-center justify-between mb-4">
              <Button variant="ghost" onClick={onBack}>
                ← {t('common.back')}
              </Button>
              <div className="text-2xl">🗼🧱</div>
              <div className="w-[72px]" />
            </div>

            <h1 className="text-kid-2xl sm:text-kid-3xl font-black text-gradient-fun mb-2">
              {t('game.hanoi.title')}
            </h1>
            <p className="text-kid-sm text-muted-foreground mb-4">
              {t('game.hanoi.rule1')} {t('game.hanoi.rule2')}
            </p>

            {/* Parent tips CTA (placed under rules for parents to find easily) */}
            <div className="mb-4">
              <button
                onClick={() => setShowParentHints(true)}
                className="text-sm font-semibold px-3 py-2 rounded-full bg-indigo-50 text-indigo-900 shadow-sm"
              >
                Parent tips
              </button>
            </div>

            <div className="grid gap-3 mb-4">
              {tiers.map((x) => (
                <button
                  key={x.id}
                  onClick={() => handleSelectTier(x.id)}
                  className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                    tier === x.id
                      ? 'border-primary bg-primary/5 shadow-kid'
                      : 'border-border hover:border-primary/40 hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold">{x.label}</div>
                    <div className="text-sm text-muted-foreground">{x.disks}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="grid gap-3 text-left mb-4">
              <label className="flex items-center justify-between p-4 rounded-2xl border border-border bg-muted/20">
                <div>
                  <div className="font-bold">{t('game.hanoi.hint')}</div>
                  <div className="text-xs text-muted-foreground">Gentle help when you need it</div>
                </div>
                <input
                  type="checkbox"
                  className="h-5 w-5"
                  checked={hintsEnabled}
                  onChange={(e) => setHintsEnabled(e.target.checked)}
                />
              </label>

              {/* Piece style: only two options */}
              <div className="p-4 rounded-2xl border border-border bg-muted/20">
                <div className="font-bold mb-2">Pieces</div>
                <PieceStyleSwitcher value={pieceStyle} onChange={setPieceStyle} theme={themePreview} />
                <div className="text-xs text-muted-foreground mt-2">
                  Choose Penguins for playful learning, or Disks for the classic puzzle look.
                </div>
              </div>

              {tier === 'master' && (
                <label className="flex items-center justify-between p-4 rounded-2xl border border-border bg-muted/20">
                  <div>
                    <div className="font-bold">{t('game.hanoi.time')}</div>
                    <div className="text-xs text-muted-foreground">Optional challenge timer</div>
                  </div>
                  <input
                    type="checkbox"
                    className="h-5 w-5"
                    checked={timerEnabled}
                    onChange={(e) => setTimerEnabled(e.target.checked)}
                  />
                </label>
              )}
            </div>

            <Button className="w-full rounded-2xl py-6 text-lg font-black" onClick={handleApplyAndStart}>
              Apply & Start
            </Button>

            <div className="mt-4 text-xs text-muted-foreground">
              <div>{t('game.hanoi.rule1')}</div>
              <div>{t('game.hanoi.rule2')}</div>
            </div>
          </div>
        </div>
      </div>
      {showEnableSoundsPrompt && (
        <EnableSoundsPrompt onDone={() => setShowEnableSoundsPrompt(false)} />
      )}
      {showParentHints && (
        <ParentHintDialog open={showParentHints} onOpenChange={setShowParentHints} tier={tier} />
      )}
    </div>
  );
};

export default HanoiStartScreen;
