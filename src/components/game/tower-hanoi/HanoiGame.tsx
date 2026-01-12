import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSoundEffects } from '@/hooks/useSoundEffects';
import type { HanoiStartOptions, HanoiTier } from './HanoiStartScreen';
import {
  HanoiPoleIndex,
  applyMove,
  canMove,
  createInitialPoles,
  isSolved,
  optimalMoveCount,
  suggestHintMove,
  type HanoiMove,
} from './hanoiLogic';
import ParentHintDialog from './ParentHintDialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export type HanoiGameResult = {
  tier: HanoiTier;
  disks: number;
  moves: number;
  optimal: number;
  timeMs: number;
};

interface HanoiGameProps {
  options: HanoiStartOptions;
  onWin: (result: HanoiGameResult) => void;
  onBack: () => void;
}

const DISK_COLORS = [
  'bg-red-400',
  'bg-orange-400',
  'bg-yellow-400',
  'bg-green-400',
  'bg-sky-400',
  'bg-indigo-400',
  'bg-purple-400',
  'bg-pink-400',
];

const GOAL_TOWER_COLORS = [
  'bg-rose-50',
  'bg-amber-50',
  'bg-lime-50',
  'bg-sky-50',
  'bg-violet-50',
];

const HanoiGame = ({ options, onWin, onBack }: HanoiGameProps) => {
  const { t } = useLanguage();
  const { playCorrect } = useSoundEffects();

  const [poles, setPoles] = useState<number[][]>(() => createInitialPoles(options.disks));
  const [selectedFrom, setSelectedFrom] = useState<HanoiPoleIndex | null>(null);
  const [selectedDisk, setSelectedDisk] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [lastMove, setLastMove] = useState<HanoiMove | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  // Penguin states
  type PenguinMood = 'idle' | 'happy' | 'sad' | 'hint';
  const [penguinVariantIndex, setPenguinVariantIndex] = useState<number>(0);
  const [penguinMood, setPenguinMood] = useState<Record<number, PenguinMood>>({ 0: 'idle', 1: 'idle', 2: 'idle' });
  const [flashRed, setFlashRed] = useState<Record<number, boolean>>({ 0: false, 1: false, 2: false });
  const [penguinOverlay, setPenguinOverlay] = useState<{ disk: number | null; active: boolean }>({ disk: null, active: false });

  // Dialogs
  const [parentHintOpen, setParentHintOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  type PenguinMode = 'overlay' | 'base' | 'disk-only' | 'penguin-only';

  const [penguinModeState, setPenguinModeState] = useState<PenguinMode>(() => {
    // Respect start-screen selection first
    const fromStart = options.penguinMode;
    if (fromStart === 'overlay' || fromStart === 'base' || fromStart === 'disk-only' || fromStart === 'penguin-only') {
      // If penguin-only requested but not starter tier, degrade gracefully to overlay
      if (fromStart === 'penguin-only' && options.tier !== 'starter') return 'overlay';
      return fromStart;
    }

    try {
      const saved = localStorage.getItem('hanoi_penguin_mode');
      if (saved === 'overlay' || saved === 'base' || saved === 'disk-only' || saved === 'penguin-only') {
        if (saved === 'penguin-only' && options.tier !== 'starter') return 'overlay';
        return saved;
      }
    } catch (e) {
      // ignore localStorage read issues
    }

    // Default: overlay for starter, disk-only for strategist to reduce distraction.
    return options.tier === 'strategist' ? 'disk-only' : 'overlay';
  });

  const [penguinAnimationsEnabled, setPenguinAnimationsEnabled] = useState<boolean>(() => {
    try {
      const s = localStorage.getItem('hanoi_penguin_animations');
      if (s === '0') return false;
      if (s === '1') return true;
    } catch (e) {
      // ignore
    }
    return true;
  });

  // Persist settings
  useEffect(() => {
    try {
      // Persist requested mode (even if we degraded for this tier, keep user's preference)
      localStorage.setItem('hanoi_penguin_mode', penguinModeState);
    } catch (e) {
      // ignore
    }
  }, [penguinModeState]);

  useEffect(() => {
    try {
      localStorage.setItem('hanoi_penguin_animations', penguinAnimationsEnabled ? '1' : '0');
    } catch (e) {
      // ignore
    }
  }, [penguinAnimationsEnabled]);

  // Timer
  const startTsRef = useRef<number>(Date.now());
  const [now, setNow] = useState(Date.now());

  const optimal = useMemo(() => optimalMoveCount(options.disks), [options.disks]);

  useEffect(() => {
    startTsRef.current = Date.now();
    setNow(Date.now());
    setMessage(null);
  }, [options.disks]);

  useEffect(() => {
    if (!options.timerEnabled) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [options.timerEnabled]);

  const elapsedMs = options.timerEnabled ? now - startTsRef.current : 0;

  const reset = () => {
    setPoles(createInitialPoles(options.disks));
    setSelectedFrom(null);
    setSelectedDisk(null);
    setMoves(0);
    setLastMove(null);
    setMessage(null);
    startTsRef.current = Date.now();
    setNow(Date.now());
    // reset penguin state
    setPenguinVariantIndex(0);
    setPenguinMood({ 0: 'idle', 1: 'idle', 2: 'idle' });
    setFlashRed({ 0: false, 1: false, 2: false });
    setPenguinOverlay({ disk: null, active: false });
  };

  const undo = () => {
    // A) Undo = single-step only for builder/strategist
    if (options.tier === 'starter') return;
    if (!lastMove) return;
    const reverse = applyMove(poles, lastMove.to, lastMove.from);
    if (!reverse) return;
    setPoles(reverse.poles);
    setMoves((m) => Math.max(0, m - 1));
    setLastMove(null);
    setSelectedFrom(null);
    setSelectedDisk(null);
    setMessage(null);
  };

  const clearSelection = () => {
    setSelectedFrom(null);
    setSelectedDisk(null);
  };

  const selectFromPole = (pole: HanoiPoleIndex) => {
    const disk = poles[pole][0];
    if (disk == null) return;
    setSelectedFrom(pole);
    setSelectedDisk(disk);
    setMessage(null);
  };

  const [showSparkle, setShowSparkle] = useState<HanoiPoleIndex | null>(null);

  // Helper: set mood with timeout
  const setMoodTemporarily = (pole: HanoiPoleIndex, mood: PenguinMood, ms = 700) => {
    setPenguinMood((m) => ({ ...m, [pole]: mood }));
    setTimeout(() => {
      setPenguinMood((m) => ({ ...m, [pole]: 'idle' }));
    }, ms);
  };

  // Helper: flash red briefly for illegal drop
  const flashRedBrief = (pole: HanoiPoleIndex, ms = 700) => {
    // Only flash red for Starter tier (early learning), per request
    if (options.tier !== 'starter') return;
    setFlashRed((f) => ({ ...f, [pole]: true }));
    setTimeout(() => setFlashRed((f) => ({ ...f, [pole]: false })), ms);
  };

  const attemptMoveTo = (to: HanoiPoleIndex) => {
    if (selectedFrom == null || selectedDisk == null) return;

    const ok = canMove(poles, selectedFrom, to);
    if (!ok) {
      setMessage(t('game.hanoi.tips.illegalMove') || 'Try a different tower.');

      // Visual feedback: red flash and sad penguin
      flashRedBrief(to, 700);
      setMoodTemporarily(to, 'sad', 700);

      // keep selection for quick retry
      return;
    }

    const res = applyMove(poles, selectedFrom, to);
    if (!res) {
      setMessage(t('game.hanoi.tips.illegalMove') || 'Try a different tower.');
      flashRedBrief(to, 700);
      setMoodTemporarily(to, 'sad', 700);
      return;
    }

    playCorrect();
    setPoles(res.poles);
    setMoves((m) => m + 1);
    setLastMove(res.move);
    clearSelection();

    // Penguin alternation: increment variant and toggle overlay on moved disk
    setPenguinVariantIndex((i) => (i + 1) % 3);
    setPenguinOverlay({ disk: res.move.disk, active: true });
    setTimeout(() => setPenguinOverlay({ disk: null, active: false }), 900);

    // Mood: happy near destination
    setMoodTemporarily(to, 'happy', 700);

    // Reward animation if moved to goal tower (index 2)
    if (to === 2) {
      setShowSparkle(2);
      setTimeout(() => setShowSparkle(null), 800);
    }

    if (isSolved(res.poles, options.disks, 2)) {
      const timeMs = Date.now() - startTsRef.current;
      onWin({
        tier: options.tier,
        disks: options.disks,
        moves: moves + 1,
        optimal,
        timeMs: options.timerEnabled ? timeMs : 0,
      });
    }
  };

  const onTowerTap = (pole: HanoiPoleIndex) => {
    // If nothing selected: select from this pole (top disk)
    if (selectedFrom == null || selectedDisk == null) {
      selectFromPole(pole);
      return;
    }

    // If selected and tapped same pole: clear
    if (selectedFrom === pole) {
      clearSelection();
      return;
    }

    attemptMoveTo(pole);
  };

  const hint = () => {
    if (!options.hintsEnabled) return;

    const move = suggestHintMove(poles);

    // Starter: direct highlight + auto-select
    setSelectedFrom(move.from);
    setSelectedDisk(move.disk);
    setMessage(t('game.hanoi.hint') + ': ' + t('game.hanoi.tips.trySmallest'));

    // highlight destination pole visually and penguin points
    setHintTo(move.to);
    setMoodTemporarily(move.to, 'hint', 1200);

    // Clear hint highlight after a moment
    setTimeout(() => setHintTo(null), 1600);
  };

  const [hintTo, setHintTo] = useState<HanoiPoleIndex | null>(null);

  const goalProgress = poles[2].length; // correct disks on final tower

  const towerClasses = (idx: HanoiPoleIndex) => {
    const isHint = hintTo === idx;
    const isSelectedFrom = selectedFrom === idx;

    const isGoal = idx === 2;
    const progressStep = Math.min(GOAL_TOWER_COLORS.length - 1, Math.floor((goalProgress / Math.max(1, options.disks)) * GOAL_TOWER_COLORS.length));
    const goalBg = isGoal ? GOAL_TOWER_COLORS[progressStep] : 'bg-white/40';

    // Stronger "Goal Glow" logic for legal moves: use for all tiers
    const canDrop = selectedDisk != null && canMove(poles, selectedFrom ?? 0, idx);
    const glowClass = (selectedDisk != null && canDrop) ? 'ring-6 ring-green-400/60 animate-pulse' : '';

    // If red flash active for this tower
    const redFlash = flashRed[idx] ? 'ring-6 ring-red-400/70 bg-red-50 animate-pulse' : '';

    return `relative flex-1 rounded-3xl border-2 p-3 sm:p-4 transition-all select-none ${
      isSelectedFrom ? 'border-primary shadow-kid' : 'border-border'
    } ${goalBg} ${isHint ? 'ring-4 ring-yellow-300/70' : ''} ${glowClass} ${redFlash}`;
  };

  const diskWidth = (disk: number) => {
    // disk=1 smallest
    const min = 35; // smallest disk width in percent (reduced for clearer small/large separation)
    const max = 100; // must be <=100 so CSS maxWidth: '100%' doesn't clamp multiple disks to the same size

    // Normalized position in [0..1] where 0 = smallest, 1 = largest
    const tNorm = (disk - 1) / Math.max(1, options.disks - 1);

    // Use an ease-out curve so larger disks grow faster and differences near the top are more pronounced.
    // f(t) = 1 - (1 - t)^pow   (pow > 1 yields an ease-out curve)
    const pow = 1.8; // slightly stronger ease-out to exaggerate top-end differences
    const curved = 1 - Math.pow(1 - tNorm, pow);

    const width = Math.round(min + (max - min) * curved);
    // Ensure bounds
    return Math.min(Math.max(width, min), max);
  };

  const timeLabel = () => {
    const ms = elapsedMs;
    const s = Math.floor(ms / 1000);
    const m = Math.floor(s / 60);
    const ss = (s % 60).toString().padStart(2, '0');
    return `${m}:${ss}`;
  };

  // Replace PenguinSVG with img-based SVG assets
  const penguinSrc = (variant: number) => `/assets/penguins/penguin-${variant % 3}.svg`;

  const PenguinImg = ({ variant = 0, mood = 'idle' as PenguinMood, size = 26, scale = 1 }: { variant?: number; mood?: PenguinMood; size?: number; scale?: number }) => {
    let moodClass = '';
    if (penguinAnimationsEnabled) {
      moodClass = mood === 'happy' ? 'penguin-bounce' : mood === 'hint' ? 'penguin-pulse' : mood === 'sad' ? 'penguin-sad' : '';
    } else {
      moodClass = mood === 'sad' ? 'penguin-sad' : '';
    }

    return (
      <img
        src={penguinSrc(variant)}
        alt="penguin"
        className={`${moodClass} pointer-events-none select-none`}
        style={{ width: size, height: size, transform: `scale(${scale})`, display: 'block', transformOrigin: 'bottom center' }}
      />
    );
  };

  // Derived visibility flags for penguin modes
  const showDisks = penguinModeState !== 'penguin-only';
  const showBasePenguins = penguinModeState === 'base' || penguinModeState === 'overlay' || penguinModeState === 'penguin-only';
  const showOverlayPenguins = penguinModeState === 'overlay' || penguinModeState === 'penguin-only';

  return (
    <div className="fixed inset-0 bg-background overflow-hidden relative">
      <div className="relative z-10 w-full h-full safe-area-inset flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between p-4 shrink-0 z-20">
          <Button
            variant="ghost"
            onClick={onBack}
            className="h-10 w-10 p-0 rounded-full bg-white/50 backdrop-blur-sm hover:bg-white/80 border border-transparent shadow-sm"
          >
            <span className="text-xl">🔙</span>
          </Button>

          <div className="flex flex-col items-center pointer-events-none select-none">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight drop-shadow-sm">
              {t('game.hanoi.title')}
            </h1>
            <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground bg-white/40 px-3 py-1 rounded-full backdrop-blur-sm mt-1">
              <span>
                {t('game.hanoi.moves')}: <b className="text-primary">{moves}</b>
              </span>
              <span className="w-px h-3 bg-foreground/20" />
              <span>
                Goal: <b className="text-foreground/80">{optimal}</b>
              </span>
              {options.timerEnabled && (
                <>
                  <span className="w-px h-3 bg-foreground/20" />
                  <span>⏱️ {timeLabel()}</span>
                </>
              )}
            </div>
          </div>

          <div className="w-10 flex items-center justify-center">
            <button
              aria-label="Parent tips"
              onClick={() => setParentHintOpen(true)}
              className="h-8 w-8 rounded-full bg-white/60 hover:bg-white/80 shadow-sm mr-2"
            >
              <span className="text-sm font-bold">?</span>
            </button>
            <button
              aria-label="Settings"
              onClick={() => setSettingsOpen(true)}
              className="h-8 w-8 rounded-full bg-white/60 hover:bg-white/80 shadow-sm"
            >
              <span className="text-sm">⚙️</span>
            </button>
          </div>
        </div>

        {/* Message Area (Floating) */}
        <div className="h-12 flex items-center justify-center shrink-0 px-4 pointer-events-none mb-2">
          {message ? (
            <div className="bg-foreground/80 text-background px-4 py-2 rounded-full font-bold text-sm animate-in fade-in slide-in-from-bottom-2 shadow-lg backdrop-blur-md">
              {message}
            </div>
          ) : (
            <div className="text-muted-foreground/40 text-sm italic">
              {t('game.hanoi.rule1')}
            </div>
          )}
        </div>

        {/* Game Area (Centered Towers) */}
        <div className="flex-1 flex flex-col justify-center items-center px-2 pb-4 min-h-0">
          <div className="w-full max-w-[600px] aspect-[4/3] max-h-[60vh] flex items-end justify-center gap-2 sm:gap-4 p-2 sm:p-6">
            {([0, 1, 2] as HanoiPoleIndex[]).map((poleIdx) => {
              const top = poles[poleIdx][0] ?? null;
              const canDrop = selectedFrom != null && selectedDisk != null ? canMove(poles, selectedFrom, poleIdx) : false;

              const starterRing =
                options.tier === 'starter' && selectedDisk != null && canDrop
                  ? 'ring-4 ring-green-400/50 shadow-[0_0_20px_rgba(74,222,128,0.4)]'
                  : '';

              return (
                <button
                  key={poleIdx}
                  className={`${towerClasses(poleIdx)} ${starterRing} h-full touch-manipulation active:scale-[0.98]`}
                  onClick={() => onTowerTap(poleIdx)}
                >
                  <div className="absolute left-1/2 bottom-0 top-8 -translate-x-1/2 w-3 sm:w-4 rounded-t-full bg-gradient-to-b from-slate-200 to-slate-400 opacity-80" />
                  <div className="absolute bottom-0 left-0 right-0 h-4 sm:h-5 bg-gradient-to-r from-slate-300 to-slate-400 rounded-b-[18px] opacity-50" />

                  {/* Penguins near base (if enabled) */}
                  {showBasePenguins && (
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 z-40 pointer-events-none">
                      <PenguinImg variant={(penguinVariantIndex + poleIdx) % 3} mood={penguinMood[poleIdx] ?? 'idle'} size={28} />
                    </div>
                  )}

                  <div className="relative z-10 flex flex-col items-center justify-end h-full pb-4 sm:pb-6 w-full px-1">
                    {/* Sparkle effect on goal tower */}
                    {poleIdx === 2 && showSparkle === 2 && (
                      <div className="absolute top-10 left-1/2 -translate-x-1/2 pointer-events-none z-50 flex justify-center">
                        <div className="text-4xl animate-bounce absolute -left-8 -top-4">✨</div>
                        <div className="text-5xl animate-bounce">✨</div>
                        <div className="text-4xl animate-bounce absolute -right-8 -top-4" style={{ animationDelay: '0.1s' }}>✨</div>
                      </div>
                    )}

                    {poles[poleIdx].map((disk) => {
                      const selected = selectedDisk === disk && selectedFrom === poleIdx;
                      const color = DISK_COLORS[(disk - 1) % DISK_COLORS.length];

                      // Penguin-Only Mode: Calculate family sizes
                      // disk 1 = baby, disk 2 = sibling, disk 3 = parent...
                      // Use discrete scaling for clear hierarchy
                      const penguinScale = !showDisks ? 1 + (disk - 1) * 0.5 : 1; // More dramatic scaling for penguin-only
                      const penguinSizeBase = !showDisks ? 50 : 20; // Much larger base size for characters

                      return (
                        <div
                          key={disk}
                          className={`
                            relative mb-[2px] sm:mb-1 rounded-full
                            ${showDisks ? color : ''} 
                            transition-all duration-200 ease-out
                            ${selected ? '-translate-y-4 scale-110 z-50 brightness-110' : ''}
                            ${showDisks ? 'shadow-sm border border-black/5 hover:border-black/10' : ''}
                            ${selected && showDisks ? 'shadow-xl ring-2 ring-white' : ''}
                          `}
                          style={{
                            width: showDisks ? `${diskWidth(disk)}%` : `${70 + (disk * 15)}px`, // Wider touch target
                            height: showDisks ? 'clamp(24px, 5vh, 32px)' : 'clamp(50px, 10vh, 70px)', // Taller for characters
                            maxWidth: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'end', // Align penguins to bottom of their "row"
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (top === disk) selectFromPole(poleIdx);
                          }}
                        >
                          {/* Standard Disk Visuals */}
                          {showDisks && (
                            <>
                              {/* Plastic look highlight */}
                              <div className="absolute inset-x-0 top-0 h-[30%] bg-white/20 rounded-t-[3px]" />
                              {/* Lego studs */}
                              <div className="flex justify-center gap-1.5 absolute -top-[4px] left-0 right-0 w-full px-2 opacity-90">
                                <div className="w-[6px] h-[4px] bg-inherit brightness-110 rounded-t-sm" />
                                <div className="w-[6px] h-[4px] bg-inherit brightness-110 rounded-t-sm" />
                              </div>
                            </>
                          )}

                          {/* Penguin-Only Mode Render */}
                          {!showDisks && (
                            <div className="relative -bottom-1 drop-shadow-xl filter pointer-events-none transition-transform">
                              {/* Using explicit different variants for family members if possible, else scale */}
                              <PenguinImg
                                variant={disk - 1} // Cycle variants 0, 1, 2 for distinctive family look
                                mood={penguinMood[poleIdx] === 'sad' && selected ? 'sad' : 'idle'} // React to selection/errors
                                size={penguinSizeBase}
                                scale={penguinScale}
                              />
                              {/* Optional: Add a little "label" or accessory based on size if scaling isn't enough */}
                            </div>
                          )}

                          {/* Overlay Penguin (Normal Mode) */}
                          {showOverlayPenguins && penguinOverlay.active && penguinOverlay.disk === disk && (
                            <div className="absolute left-1/2 -translate-x-1/2 -top-3 pointer-events-none z-40">
                              <PenguinImg variant={penguinVariantIndex} mood="happy" size={20} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="p-4 safe-bottom pb-8 z-20 bg-gradient-to-t from-background via-background/95 to-transparent">
          <div className="flex gap-3 max-w-md mx-auto">
            <Button
              variant="outline"
              size="lg"
              className="flex-1 h-14 rounded-2xl border-2 font-bold text-muted-foreground hover:text-foreground hover:bg-muted/50 active:scale-95 transition-transform"
              onClick={reset}
            >
              🔄 {t('game.hanoi.reset')}
            </Button>

            {options.hintsEnabled && (
              <Button
                size="lg"
                className="flex-1 h-14 rounded-2xl font-bold bg-gradient-fun shadow-kid hover:brightness-110 active:scale-95 transition-transform"
                onClick={hint}
              >
                💡 {t('game.hanoi.hint')}
              </Button>
            )}

            {options.tier !== 'starter' && (
              <Button
                variant="outline"
                size="lg"
                className="flex-1 h-14 rounded-2xl border-2 font-bold text-muted-foreground hover:text-foreground hover:bg-muted/50 active:scale-95 transition-transform"
                onClick={undo}
                disabled={!lastMove}
              >
                Start Over
              </Button>
            )}
          </div>
        </div>

        <ParentHintDialog open={parentHintOpen} onOpenChange={setParentHintOpen} />

        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogContent className="max-w-sm w-full">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">Game settings</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">Playful helpers and motion.</DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-4">
              <div>
                <div className="font-semibold">Penguin mode</div>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <button
                    className={`py-2 rounded ${penguinModeState === 'overlay' ? 'bg-primary/10 border border-primary' : 'border border-border'}`}
                    onClick={() => setPenguinModeState('overlay')}
                  >
                    Overlay
                  </button>
                  <button
                    className={`py-2 rounded ${penguinModeState === 'base' ? 'bg-primary/10 border border-primary' : 'border border-border'}`}
                    onClick={() => setPenguinModeState('base')}
                  >
                    Base
                  </button>
                  <button
                    className={`py-2 rounded ${penguinModeState === 'disk-only' ? 'bg-primary/10 border border-primary' : 'border border-border'}`}
                    onClick={() => setPenguinModeState('disk-only')}
                  >
                    Disk only
                  </button>
                  <button
                    className={`py-2 rounded ${penguinModeState === 'penguin-only' ? 'bg-primary/10 border border-primary' : 'border border-border'} ${options.tier !== 'starter' ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={() => {
                      if (options.tier !== 'starter') {
                        setMessage('Penguin-only is best for Starter level.');
                        return;
                      }
                      setPenguinModeState('penguin-only');
                    }}
                  >
                    Penguin only
                  </button>
                </div>
                {options.tier !== 'starter' && (
                  <div className="text-xs text-muted-foreground mt-2">
                    Penguin-only is recommended for Starter level (ages 5–7). For bigger puzzles, disks help kids plan.
                  </div>
                )}
              </div>

              <label className="flex items-center justify-between p-2 rounded border border-border">
                <div>
                  <div className="font-semibold">Penguin animations</div>
                  <div className="text-xs text-muted-foreground">Also respects system “reduce motion”.</div>
                </div>
                <input
                  type="checkbox"
                  checked={penguinAnimationsEnabled}
                  onChange={(e) => setPenguinAnimationsEnabled(e.target.checked)}
                />
              </label>

              <div className="pt-2">
                <Button className="w-full" onClick={() => setSettingsOpen(false)}>
                  Done
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default HanoiGame;

