import { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HanoiRod } from './HanoiRod';
import { ThemeSwitcher } from './ThemeSwitcher';
import { SoundToggle } from './SoundToggle';
import { HanoiSuccessModal } from './HanoiSuccessModal';
import { ThemedBackground } from './ThemedBackground';
import PieceStyleSwitcher, { type HanoiPieceStyle } from './PieceStyleSwitcher';
import {
  createInitialState,
  canMovePenguin,
  movePenguin,
  getValidTargetRods,
  runSelfTests,
} from '@/lib/hanoiEngine';
import { soundManager } from '@/lib/hanoiSounds';
import {
  saveHanoiPersonalBest,
  getHanoiPersonalBest
} from '@/services/game/HanoiPersonalBestService';
import { AnalyticsService } from '@/services/AnalyticsService';
import { useAuth } from '@/contexts/useAuth';
import type { HanoiState, HanoiTheme, PenguinEmotion } from '@pequemente/shared/types/hanoi';
import { THEME_COLORS } from '@pequemente/shared/types/hanoi';
import type { HanoiStartOptions, HanoiTier } from './HanoiStartScreen';
import { APP_CONFIG } from '@/config/appConfig';
import { recordSeconds, canStartSession, remainingSeconds } from '@/services/playtimeLimit';
import HanoiHintModal from './HanoiHintModal';
import { markHanoiHintShown, resetHanoiHintAttempt, shouldShowHanoiStuckHint } from './hanoiHintGate';
import { getCurrentProfileId } from '@/services/game/UnifiedSessionService';

export type HanoiGameResult = {
    tier: HanoiTier;
    disks: number;
    moves: number;
    optimal: number;
    timeMs: number;
    planningTimeMs: number;       // Time before first move (thinking time)
    isNewPersonalBest: boolean;   // Whether this beat previous best
    previousBest: number | null;  // Previous best moves (null if first attempt)
  };

interface HanoiGameProps {
    options: HanoiStartOptions;
    onWin: (result: HanoiGameResult) => void;
    onBack: () => void;
}

export default function HanoiGame({ options, onWin, onBack }: HanoiGameProps) {
  const { user } = useAuth();
  const profileIdForAnalytics = getCurrentProfileId(user?.id);
  const analyticsDisplayName = user?.displayName || user?.emailOrPhone || profileIdForAnalytics;

  const [state, setState] = useState<HanoiState>(() => createInitialState(options.disks));
  const [theme, setTheme] = useState<HanoiTheme>('winter');
  const [pieceStyle, setPieceStyle] = useState<HanoiPieceStyle>(() => options.pieceStyle ?? 'penguin');
  const [selectedRod, setSelectedRod] = useState<number | null>(null);
  const [validTargets, setValidTargets] = useState<number[]>([]);
  const [penguinEmotions, setPenguinEmotions] = useState<Record<string, PenguinEmotion>>({});
  const [testsRun, setTestsRun] = useState(false);

  // Timer start (total game time)
  const [startTime] = useState(Date.now());

  // Planning time tracking - per ARCHITECT.md Section 8: Track planning time for Ages 8+
  const [puzzleDisplayTime] = useState<number>(Date.now());
  const [firstMoveTime, setFirstMoveTime] = useState<number | null>(null);
  const planningTimeRef = useRef<number>(0);
  // Playtime enforcement for demo/guest profiles: batch-record seconds every 5s
  const playtimeAccRef = useRef<number>(0);
  const playtimeIntervalRef = useRef<number | null>(null);

  const themeColors = THEME_COLORS[theme];

  const isBabyTier = options.tier === 'baby';

  // Run self-tests once on mount
  useEffect(() => {
    if (!testsRun) {
      runSelfTests();
      setTestsRun(true);
    }
  }, [testsRun]);

  // Play win sound
  useEffect(() => {
    if (state.isSolved) {
      soundManager.play('win');
      // Set all penguins to proud
      const proudEmotions: Record<string, PenguinEmotion> = {};
      state.rods.forEach((rod, rodIndex) => {
        rod.forEach((_, penguinIndex) => {
          proudEmotions[`${rodIndex}-${penguinIndex}`] = 'proud';
        });
      });
      setPenguinEmotions(proudEmotions);

      // Trigger win callback after delay
      // const timeMs = Date.now() - startTime;
      // setTimeout(() => {
        // onWin({
            // tier: options.tier,
            // disks: options.disks,
            // moves: state.moveCount,
            // optimal: Math.pow(2, options.disks) - 1, // Simplified optimal calculation
            // timeMs
        // });
      // }, 2000);
    }
  }, [state.isSolved, state.rods/* , options.tier, options.disks, startTime, onWin */]);

  const handleRodClick = useCallback(
    (rodIndex: number) => {
      if (state.isSolved) return;

      if (selectedRod === null) {
        // Select this rod if it has penguins
        if (state.rods[rodIndex].length > 0) {
          setSelectedRod(rodIndex);
          setValidTargets(getValidTargetRods(state, rodIndex));
          soundManager.play('pick');

          // Set top penguin to happy
          const topIndex = state.rods[rodIndex].length - 1;
          setPenguinEmotions({ [`${rodIndex}-${topIndex}`]: 'happy' });
        }
      } else if (selectedRod === rodIndex) {
        // Deselect
        setSelectedRod(null);
        setValidTargets([]);
        setPenguinEmotions({});
      } else {
        // Try to move
        const moveResult = canMovePenguin(state, selectedRod, rodIndex);

        if (moveResult.valid) {
          // Track planning time on first successful move (tap path)
          if (firstMoveTime === null) {
            const planningMs = Date.now() - puzzleDisplayTime;
            setFirstMoveTime(Date.now());
            planningTimeRef.current = planningMs;

            AnalyticsService.trackEvent('planning_completed', {
              userId: user?.id,
              emailOrPhone: user?.emailOrPhone,
              displayName: analyticsDisplayName,
              details: {
                gameId: 'tower-hanoi',
                tier: options.tier,
                disks: options.disks,
                planningTimeMs: planningMs,
                inputMethod: 'tap',
              },
            });
          }

          invalidMoveStreakRef.current = 0;
          lastValidMoveAtRef.current = Date.now();

          const newState = movePenguin(state, selectedRod, rodIndex);
          setState(newState);
          soundManager.play('drop');

          // Set moved penguin to happy briefly
          const newTopIndex = newState.rods[rodIndex].length - 1;
          setPenguinEmotions({ [`${rodIndex}-${newTopIndex}`]: 'happy' });
          setTimeout(() => setPenguinEmotions({}), 1000);
        } else {
          invalidMoveStreakRef.current += 1;
          soundManager.play('invalid');

          // Show warning on the penguin that was trying to move
          const topIndex = state.rods[selectedRod].length - 1;
          setPenguinEmotions({ [`${selectedRod}-${topIndex}`]: 'warning' });
          setTimeout(() => setPenguinEmotions({}), 800);
        }

        setSelectedRod(null);
        setValidTargets([]);
      }
    },
    [state, selectedRod]
  );

  const handleDragStart = useCallback((rodIndex: number) => {
    setSelectedRod(rodIndex);
    setValidTargets(getValidTargetRods(state, rodIndex));
    soundManager.play('pick');
  }, [state]);

  const handleDrop = useCallback(
    (rodIndex: number) => {
      if (selectedRod === null || selectedRod === rodIndex) {
        setSelectedRod(null);
        setValidTargets([]);
        return;
      }

      const moveResult = canMovePenguin(state, selectedRod, rodIndex);

      if (moveResult.valid) {
        // Track planning time on first successful move (drag-and-drop path)
        if (firstMoveTime === null) {
          const planningMs = Date.now() - puzzleDisplayTime;
          setFirstMoveTime(Date.now());
          planningTimeRef.current = planningMs;

          AnalyticsService.trackEvent('planning_completed', {
            userId: user?.id,
            emailOrPhone: user?.emailOrPhone,
            displayName: analyticsDisplayName,
            details: {
              gameId: 'tower-hanoi',
              tier: options.tier,
              disks: options.disks,
              planningTimeMs: planningMs,
              inputMethod: 'drag',
            },
          });
        }

        invalidMoveStreakRef.current = 0;
        lastValidMoveAtRef.current = Date.now();

        const newState = movePenguin(state, selectedRod, rodIndex);
        setState(newState);
        soundManager.play('drop');

        const newTopIndex = newState.rods[rodIndex].length - 1;
        setPenguinEmotions({ [`${rodIndex}-${newTopIndex}`]: 'happy' });
        setTimeout(() => setPenguinEmotions({}), 1000);
      } else {
        soundManager.play('invalid');

        const topIndex = state.rods[selectedRod].length - 1;
        setPenguinEmotions({ [`${selectedRod}-${topIndex}`]: 'warning' });
        setTimeout(() => setPenguinEmotions({}), 800);
      }

      setSelectedRod(null);
      setValidTargets([]);
    },
    [state, selectedRod, firstMoveTime, puzzleDisplayTime, user?.id, options.tier, options.disks]
  );

  const handleReset = () => {
    setState(createInitialState(options.disks));
    setSelectedRod(null);
    setValidTargets([]);
    setPenguinEmotions({});
    // Reset planning time tracking on reset
    setFirstMoveTime(null);
    planningTimeRef.current = 0;
    try {
      const profileId = getCurrentProfileId(user?.id);
      resetHanoiHintAttempt(profileId, options.disks);
    } catch {
      // ignore
    }
    lastValidMoveAtRef.current = Date.now();
    invalidMoveStreakRef.current = 0;
    hintArmedRef.current = false;
  };

  // Start and manage demo playtime recording
  useEffect(() => {
    try {
      const guestJson = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
      const profileId = guestJson ? JSON.parse(guestJson).id : 'guest-1';

      // If no time left, prevent playing
      if (!canStartSession(profileId)) {
        const rem = remainingSeconds(profileId);
        alert(`Demo daily limit reached. ${Math.ceil(rem / 60)} minutes remaining.`);
        onBack();
        return;
      }

      // Start interval to accumulate seconds and persist in batches
      playtimeAccRef.current = 0;
      playtimeIntervalRef.current = window.setInterval(() => {
        playtimeAccRef.current += 1;
        if (playtimeAccRef.current >= 5) {
          // record in 5s batches
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      }, 1000) as unknown as number;

      return () => {
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      };
    } catch (e) {
      console.warn('Playtime tracking init failed', e);
    }
  }, []);

  // When puzzle is solved, flush any accumulated playtime immediately
  useEffect(() => {
    if (state.isSolved) {
      try {
        const guestJson = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
        const profileId = guestJson ? JSON.parse(guestJson).id : 'guest-1';
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
          playtimeIntervalRef.current = null;
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      } catch (e) {
        console.warn('Flush playtime on win failed', e);
      }
    }
  }, [state.isSolved]);

  const handleWinConfirm = () => {
      const timeMs = Date.now() - startTime;
      const planningTimeMs = planningTimeRef.current;
      const userId = user?.id || 'anonymous';

      // Get previous personal best before saving new one
      const previousBestRecord = getHanoiPersonalBest(userId, options.disks);
      const previousBest = previousBestRecord?.bestMoves || null;

      // Save personal best (returns true if this is a new record)
      const isNewPersonalBest = saveHanoiPersonalBest(
        userId,
        options.disks,
        state.moveCount,
        planningTimeMs,
        options.tier
      );

      // Ensure any remaining playtime is flushed before reporting win
      try {
        const guestJson = localStorage.getItem(APP_CONFIG.GUEST_PROFILE_KEY);
        const profileId = guestJson ? JSON.parse(guestJson).id : 'guest-1';
        if (playtimeIntervalRef.current) {
          clearInterval(playtimeIntervalRef.current);
          playtimeIntervalRef.current = null;
        }
        if (playtimeAccRef.current > 0) {
          recordSeconds(profileId, playtimeAccRef.current);
          playtimeAccRef.current = 0;
        }
      } catch (e) {
        console.warn('Flush playtime before win failed', e);
      }

      onWin({
        tier: options.tier,
        disks: options.disks,
        moves: state.moveCount,
        optimal: Math.pow(2, options.disks) - 1,
        timeMs,
        planningTimeMs,
        isNewPersonalBest,
        previousBest,
      });
  };

  const [hintOpen, setHintOpen] = useState(false);
  const [hintTier, setHintTier] = useState<'nudge' | 'show-targets'>('nudge');
  const [hintMessage, setHintMessage] = useState('');
  const lastValidMoveAtRef = useRef<number>(Date.now());
  const invalidMoveStreakRef = useRef<number>(0);
  const hintArmedRef = useRef(false);

  // Show hints when stuck
  useEffect(() => {
    try {
      if (state.isSolved) return;
      if (hintOpen) return;

      const profileId = getCurrentProfileId(user?.id);
      const nowMs = Date.now();
      const optimalMoves = Math.pow(2, options.disks) - 1;

      const decision = shouldShowHanoiStuckHint(
        {
          profileId,
          disks: options.disks,
          nowMs,
          moveCount: state.moveCount,
          optimalMoves,
          msSinceLastValidMove: nowMs - lastValidMoveAtRef.current,
          invalidMoveStreak: invalidMoveStreakRef.current,
        },
        { cooldownMs: 120_000, maxPerAttempt: 1 }
      );

      if (decision.show && decision.reason && decision.tier) {
        // Arm once per condition detection to prevent repeated open on re-render.
        if (hintArmedRef.current) return;
        hintArmedRef.current = true;

        setHintTier(decision.tier);
        if (decision.reason === 'invalid-streak') {
          setHintMessage("Try a smaller penguin first. Big penguins can't sit on small ones.");
        } else if (decision.reason === 'idle') {
          setHintMessage('Pause, then look for a safe next move. You’ve got this.');
        } else {
          setHintMessage('Let’s highlight the safe landing spots for your next move.');
        }

        setHintOpen(true);

        AnalyticsService.trackEvent('HANOI_HINT_SHOWN', {
          userId: user?.id,
          details: {
            profileId,
            disks: options.disks,
            moveCount: state.moveCount,
            optimalMoves,
            reason: decision.reason,
            tier: decision.tier,
          },
        });
      }
    } catch {
      // never block
    }
  }, [hintOpen, options.disks, state.isSolved, state.moveCount, user?.id]);

  return (
    <div
      className="min-h-screen flex flex-col font-kid"
      style={{ background: themeColors.background, transition: 'background 0.5s ease' }}
    >
      {/* Animated themed background */}
      <ThemedBackground theme={theme} />

      {/* Header */}
      <header className="p-4 flex items-center justify-between shadow-sm relative z-20">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center gap-2 text-lg font-bold hover:bg-black/5"
          style={{ color: themeColors.body }}
        >
          <ArrowLeft className="h-6 w-6" />
          <span className="hidden sm:inline">Back</span>
        </Button>

        <div className="flex items-center gap-2">
          {!isBabyTier && (
            <span
              className="text-xl font-bold px-6 py-2 rounded-full shadow-sm animate-fade-in"
              style={{ backgroundColor: themeColors.belly, color: themeColors.body }}
            >
              Moves: {state.moveCount}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <SoundToggle />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleReset}
            style={{ color: themeColors.body }}
            className="hover:bg-black/5 rounded-full"
            title="Restart"
          >
            <RotateCcw className="h-6 w-6" />
          </Button>
        </div>
      </header>

      {/* Controls row */}
      <div className="px-4 py-2 flex items-center justify-center gap-3 flex-wrap relative z-20">
        <ThemeSwitcher currentTheme={theme} onThemeChange={setTheme} />
        <PieceStyleSwitcher value={pieceStyle} onChange={setPieceStyle} theme={themeColors} />
      </div>

      {/* Game area */}
      <main className="flex-1 flex flex-col items-center justify-center relative z-10 px-2 pb-16">
        <div className="flex items-end justify-center">
          {state.rods.map((rod, rodIndex) => (
            <HanoiRod
              key={rodIndex}
              penguins={rod}
              rodIndex={rodIndex}
              theme={themeColors}
              themeName={theme}
              tier={options.tier}
              pieceStyle={pieceStyle}
              selectedRod={selectedRod}
              isValidTarget={validTargets.includes(rodIndex)}
              penguinEmotions={penguinEmotions}
              onRodClick={handleRodClick}
              onDragStart={handleDragStart}
              onDragOver={() => {}}
              onDrop={handleDrop}
            />
          ))}
        </div>
      </main>

      <HanoiSuccessModal
        open={state.isSolved}
        theme={themeColors}
        themeName={theme}
        disks={options.disks}
        moves={state.moveCount}
        optimal={Math.pow(2, options.disks) - 1}
        onPlayAgain={() => {
          handleReset();
        }}
        onContinue={handleWinConfirm}
      />

      <HanoiHintModal
        open={hintOpen}
        hintTier={hintTier}
        message={hintMessage}
        onClose={() => {
          setHintOpen(false);
          hintArmedRef.current = false;
        }}
        onContinue={() => {
          try {
            const profileId = getCurrentProfileId(user?.id);
            markHanoiHintShown(profileId, options.disks, Date.now());
          } catch {
            // ignore
          }

          if (hintTier === 'show-targets') {
            // If a rod is selected, highlight valid targets; otherwise gently highlight nothing until selection.
            if (selectedRod !== null) {
              setValidTargets(getValidTargetRods(state, selectedRod));
            }
          }

          setHintOpen(false);
          hintArmedRef.current = false;

          AnalyticsService.trackEvent('HANOI_HINT_USED', {
            userId: user?.id,
            details: {
              disks: options.disks,
              moveCount: state.moveCount,
              hintTier,
            },
          });
        }}
      />

      {/* Parent hint intentionally only on the Start screen now */}
    </div>
  );
}
