import { useMemo, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { EnableSoundsPrompt } from './EnableSoundsPrompt';

export type HanoiTier = 'baby' | 'little' | 'clever' | 'master';

export type HanoiStartOptions = {
  tier: HanoiTier;
  disks: number;
  hintsEnabled: boolean;
  timerEnabled: boolean;
  penguinMode?: 'overlay' | 'base' | 'disk-only' | 'penguin-only';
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
  const [penguinMode, setPenguinMode] = useState<'overlay' | 'base' | 'disk-only' | 'penguin-only'>(() => {
    try {
      const saved = localStorage.getItem('hanoi_penguin_mode');
      if (saved === 'overlay' || saved === 'base' || saved === 'disk-only' || saved === 'penguin-only') return saved as 'overlay' | 'base' | 'disk-only' | 'penguin-only';
    } catch (e) {
      // localStorage may be unavailable in some test environments; ignore safely
      // console.debug('localStorage unavailable for hanoi_penguin_mode', e);
    }
    return 'overlay';
  });

  const [showEnableSoundsPrompt, setShowEnableSoundsPrompt] = useState(false);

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
      nextHints = true; // gentle help by default
      nextTimer = false; // no timer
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
      nextTimer = true; // allow challenge for older kids
    }

    setHintsEnabled(nextHints);
    setTimerEnabled(nextTimer);

    // persist penguin choice so it carries into games started later
    try { localStorage.setItem('hanoi_penguin_mode', penguinMode); } catch (e) { /* ignore write errors */ }

    // Mobile-first: start immediately when a kid chooses a level.
    onStart({
      tier: next,
      disks: (tiers.find((x) => x.id === next) ?? tiers[0]).disks,
      hintsEnabled: nextHints,
      timerEnabled: nextTimer,
      penguinMode,
    });
  };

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

            <div className="grid gap-3 mb-5">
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

            <div className="grid gap-3 text-left mb-6">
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

              <div className="p-4 rounded-2xl border border-border bg-muted/20">
                <div className="font-bold mb-2">Penguin mode</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setPenguinMode('overlay')}
                    className={`py-3 rounded-lg text-sm font-medium ${penguinMode === 'overlay' ? 'bg-primary/10 border border-primary' : 'bg-white/0 border border-border'}`}>
                    Overlay on disks
                  </button>
                  <button
                    onClick={() => setPenguinMode('base')}
                    className={`py-3 rounded-lg text-sm font-medium ${penguinMode === 'base' ? 'bg-primary/10 border border-primary' : 'bg-white/0 border border-border'}`}>
                    Base only
                  </button>
                  <button
                    onClick={() => setPenguinMode('disk-only')}
                    className={`py-3 rounded-lg text-sm font-medium ${penguinMode === 'disk-only' ? 'bg-primary/10 border border-primary' : 'bg-white/0 border border-border'}`}>
                    Disk only
                  </button>
                  <button
                    onClick={() => setPenguinMode('penguin-only')}
                    className={`py-3 rounded-lg text-sm font-medium ${penguinMode === 'penguin-only' ? 'bg-primary/10 border border-primary' : 'bg-white/0 border border-border'}`}>
                    Penguin only
                  </button>
                </div>
                <div className="text-xs text-muted-foreground mt-2">Choose how playful helpers appear — you can change it later in the game.</div>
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
    </div>
  );
};

export default HanoiStartScreen;
