/**
 * WinActions — action buttons + parent insight footer for SantaWinScreen.
 *
 * Three buttons: Next Level (primary), Replay, Back to Menu.
 * Parent insight note at the bottom.
 * Extracted from SantaWinScreen.tsx to keep that file under 150 LOC.
 *
 * @see SantaWinScreen.tsx
 */
import { Button } from '@/components/ui/button';
import { RotateCcw, ArrowRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WinActionsProps {
  readonly onNext: () => void;
  readonly onReplay: () => void;
  readonly onBackToGames: () => void;
  readonly t: (key: string) => string;
}

/** Next Level (primary) + Replay | Menu (secondary pair) + parent note. */
export function WinActions({ onNext, onReplay, onBackToGames, t }: WinActionsProps) {
  return (
    <>
      <div className="space-y-4">
        <Button
          onClick={onNext}
          className={cn(
            'w-full py-8 text-2xl font-black rounded-3xl shadow-[0_8px_0_0_#15803d]',
            'bg-gradient-to-r from-green-500 to-green-600 border-2 border-green-400',
            'hover:from-green-600 hover:to-green-700 hover:shadow-[0_10px_0_0_#15803d] hover:-translate-y-1',
            'active:translate-y-2 active:shadow-none transition-all animate-pulse-subtle',
          )}
        >
          <span className="flex items-center gap-3 drop-shadow-md">
            {t('game.santa.ui.nextLevel')}
            <ArrowRight className="h-8 w-8" />
          </span>
        </Button>

        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={onReplay}
            className="flex-1 h-14 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-wide"
          >
            <RotateCcw className="mr-2 h-5 w-5" />
            {t('game.santa.ui.replay')}
          </Button>

          <Button
            variant="outline"
            onClick={onBackToGames}
            className="flex-1 h-14 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700 transition-all uppercase tracking-wide"
          >
            <Home className="mr-2 h-5 w-5" />
            {t('game.santa.ui.menu')}
          </Button>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500">
          👨‍👩‍👧 Parents: This game develops route planning, cost-benefit analysis,
          and algorithmic thinking through consequence-based learning.
        </p>
      </div>
    </>
  );
}

