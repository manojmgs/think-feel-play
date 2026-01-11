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

  const attemptMoveTo = (to: HanoiPoleIndex) => {
    if (selectedFrom == null || selectedDisk == null) return;

    const ok = canMove(poles, selectedFrom, to);
    if (!ok) {
      setMessage(t('game.hanoi.tips.illegalMove') || 'Try a different tower.');
      // keep selection for quick retry
      return;
    }

    const res = applyMove(poles, selectedFrom, to);
    if (!res) {
      setMessage(t('game.hanoi.tips.illegalMove') || 'Try a different tower.');
      return;
    }

    playCorrect();
    setPoles(res.poles);
    setMoves((m) => m + 1);
    setLastMove(res.move);
    clearSelection();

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

    // Builder/Strategist: we keep selection and allow player to tap destination
    // We can also highlight destination pole visually.
    setHintTo(move.to);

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

    // "Goal Glow" logic: highlight goal tower if a valid move is possible (Starter tier only)
    const canMoveToGoal =
      options.tier === 'starter' &&
      selectedDisk != null &&
      isGoal &&
      canMove(poles, selectedFrom!, 2); // safe bang because we check selectedDisk != null

    const glowClass = canMoveToGoal ? 'ring-4 ring-yellow-400/50 animate-pulse' : '';

    return `relative flex-1 rounded-3xl border-2 p-3 sm:p-4 transition-all select-none ${
      isSelectedFrom ? 'border-primary shadow-kid' : 'border-border'
    } ${goalBg} ${isHint ? 'ring-4 ring-yellow-300/70' : ''} ${glowClass}`;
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

  return (
    <div className="fixed inset-0 bg-background overflow-hidden relative">
      <div className="relative z-10 w-full h-full safe-area-inset flex flex-col">
        {/* Top bar */}
        <div className="flex items-center justify-between p-4 shrink-0 z-20">
          <Button variant="ghost" onClick={onBack} className="h-10 w-10 p-0 rounded-full bg-white/50 backdrop-blur-sm hover:bg-white/80 border border-transparent shadow-sm">
            <span className="text-xl">🔙</span>
          </Button>

          <div className="flex flex-col items-center pointer-events-none select-none">
            <h1 className="text-xl sm:text-2xl font-black text-foreground tracking-tight drop-shadow-sm">
              {t('game.hanoi.title')}
            </h1>
            <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground bg-white/40 px-3 py-1 rounded-full backdrop-blur-sm mt-1">
              <span>{t('game.hanoi.moves')}: <b className="text-primary">{moves}</b></span>
              <span className="w-px h-3 bg-foreground/20" />
              <span>Goal: <b className="text-foreground/80">{optimal}</b></span>
              {options.timerEnabled && (
                <>
                  <span className="w-px h-3 bg-foreground/20" />
                  <span>⏱️ {timeLabel()}</span>
                </>
              )}
            </div>
          </div>

          <div className="w-10" /> {/* Spacer for balance */}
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

              // Starter tier: highlight legal destinations when selected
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
                      return (
                        <div
                          key={disk}
                          className={`
                            relative mb-[2px] sm:mb-1 rounded-full 
                            ${color} shadow-sm border border-black/5 
                            transition-all duration-200 ease-out
                            ${selected ? '-translate-y-4 scale-110 shadow-xl ring-2 ring-white z-50 brightness-110' : ''}
                          `}
                          style={{
                            width: `${diskWidth(disk)}%`,
                            height: 'clamp(24px, 5vh, 32px)',
                            maxWidth: '100%'
                          }}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (top === disk) selectFromPole(poleIdx);
                          }}
                        >
                          {/* Plastic look highlight */}
                          <div className="absolute inset-x-0 top-0 h-[30%] bg-white/20 rounded-t-[3px]" />

                          {/* Lego studs */}
                          <div className="flex justify-center gap-1.5 absolute -top-[4px] left-0 right-0 w-full px-2 opacity-90">
                             {/* Only show few studs for simple look */}
                             <div className="w-[6px] h-[4px] bg-inherit brightness-110 rounded-t-sm" />
                             <div className="w-[6px] h-[4px] bg-inherit brightness-110 rounded-t-sm" />
                          </div>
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
      </div>
    </div>
  );
};

export default HanoiGame;

