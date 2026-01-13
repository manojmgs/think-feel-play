import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, RotateCcw, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HanoiRod } from './HanoiRod';
import { ThemeSwitcher } from './ThemeSwitcher';
import { SoundToggle } from './SoundToggle';
import { HanoiSuccessModal } from './HanoiSuccessModal';
import {
  createInitialState,
  canMovePenguin,
  movePenguin,
  getValidTargetRods,
  runSelfTests,
} from '@/lib/hanoiEngine';
import { soundManager } from '@/lib/hanoiSounds';
import type { HanoiState, HanoiTheme, PenguinEmotion } from '@/types/hanoi';
import { THEME_COLORS } from '@/types/hanoi';
import type { HanoiStartOptions, HanoiTier } from './HanoiStartScreen';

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

export default function HanoiGame({ options, onWin, onBack }: HanoiGameProps) {
  const [state, setState] = useState<HanoiState>(() => createInitialState(options.disks));
  const [theme, setTheme] = useState<HanoiTheme>('winter');
  const [selectedRod, setSelectedRod] = useState<number | null>(null);
  const [validTargets, setValidTargets] = useState<number[]>([]);
  const [penguinEmotions, setPenguinEmotions] = useState<Record<string, PenguinEmotion>>({});
  const [showHelp, setShowHelp] = useState(false);
  const [testsRun, setTestsRun] = useState(false);

  // Timer start
  const [startTime] = useState(Date.now());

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
          const newState = movePenguin(state, selectedRod, rodIndex);
          setState(newState);
          soundManager.play('drop');

          // Set moved penguin to happy briefly
          const newTopIndex = newState.rods[rodIndex].length - 1;
          setPenguinEmotions({ [`${rodIndex}-${newTopIndex}`]: 'happy' });
          setTimeout(() => setPenguinEmotions({}), 1000);
        } else {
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
    [state, selectedRod]
  );

  const handleReset = () => {
    setState(createInitialState(options.disks));
    setSelectedRod(null);
    setValidTargets([]);
    setPenguinEmotions({});
  };

  const handleWinConfirm = () => {
      const timeMs = Date.now() - startTime;
      onWin({
        tier: options.tier,
        disks: options.disks,
        moves: state.moveCount,
        optimal: Math.pow(2, options.disks) - 1,
        timeMs
      });
  };

  return (
    <div
      className="min-h-screen flex flex-col font-kid"
      style={{ background: themeColors.background, transition: 'background 0.5s ease' }}
    >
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
            onClick={() => setShowHelp(!showHelp)}
            style={{ color: themeColors.body }}
            className="hover:bg-black/5 rounded-full"
            title="Help"
          >
            <HelpCircle className="h-6 w-6" />
          </Button>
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

      {/* Theme Switcher */}
      <div className="px-4 py-2">
        <ThemeSwitcher currentTheme={theme} onThemeChange={setTheme} />
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div
          className="mx-4 mb-4 p-6 rounded-2xl animate-scale-in max-w-lg mx-auto shadow-xl border-4"
          style={{ backgroundColor: themeColors.belly, borderColor: themeColors.highlight }}
        >
          <h3 className="text-xl font-bold mb-3 flex items-center gap-2" style={{ color: themeColors.body }}>
             <span>🐧</span> How to Play
          </h3>
          <ul className="text-base space-y-2 font-medium" style={{ color: themeColors.body }}>
            <li className="flex items-start gap-2">
                <span className="bg-white rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0 mt-0.5 shadow-sm">1</span>
                Move all penguins to the last tower (Right).
            </li>
            <li className="flex items-start gap-2">
                <span className="bg-white rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0 mt-0.5 shadow-sm">2</span>
                Only move the top penguin.
            </li>
            <li className="flex items-start gap-2">
                <span className="bg-white rounded-full w-6 h-6 flex items-center justify-center text-xs shrink-0 mt-0.5 shadow-sm">3</span>
                Big penguins can't sit on small penguins!
            </li>
          </ul>
        </div>
      )}

      {/* Game Area */}
      <div className="flex-1 flex items-center justify-center px-4 pb-8 overflow-hidden">
        <div className="flex items-end justify-center w-full max-w-4xl mx-auto">
          {state.rods.map((penguins: any, rodIndex: any) => (
            <HanoiRod
              key={rodIndex}
              penguins={penguins}
              rodIndex={rodIndex}
              theme={themeColors}
              themeName={theme}
             tier={options.tier}
              selectedRod={selectedRod}
              isValidTarget={validTargets.includes(rodIndex)}
              penguinEmotions={penguinEmotions}
              onRodClick={handleRodClick}
              onDragStart={handleDragStart}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
            />
          ))}
        </div>
      </div>

      {/* Stars indicator */}
      {theme === 'space' && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Success Modal */}
      {state.isSolved && (
        <HanoiSuccessModal
          moveCount={state.moveCount}
          theme={themeColors}
          themeName={theme}
          onPlayAgain={handleReset}
          onBack={handleWinConfirm}
          disks={options.disks}
        />
      )}
    </div>
  );
};
