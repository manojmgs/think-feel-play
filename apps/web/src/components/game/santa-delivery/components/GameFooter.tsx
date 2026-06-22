/**
 * GameFooter — sticky bottom action zone for SantaGame.
 *
 * Contains: collapsible context menu (Help + Reset) and the primary
 * Start Delivery CTA button.
 * Extracted from SantaGame.tsx to keep that file under 150 LOC.
 *
 * @see SantaGame.tsx
 */
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { HelpCircle, RotateCcw, Play, Gift } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SantaMobileButton } from '../SantaMobileSystem';
import type { SantaGameState } from '../types';

interface GameFooterProps {
  readonly gameState: SantaGameState;
  readonly isAnimating: boolean;
  readonly canStartDelivery: boolean;
  readonly isMenuOpen: boolean;
  readonly onStartDelivery: () => Promise<void>;
  readonly onReset: () => void;
  readonly onShowHelp: () => void;
  readonly triggerHaptic: (opts: { type: string }) => void;
  readonly t: (key: string) => string;
}

/** Sticky footer: optional context menu + primary CTA. */
export function GameFooter({
  gameState,
  isAnimating,
  canStartDelivery,
  isMenuOpen,
  onStartDelivery,
  onReset,
  onShowHelp,
  t,
}: GameFooterProps) {
  return (
    <div className="pointer-events-auto flex flex-col items-center w-full z-20">
      {/* Context menu (help + reset) */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 flex gap-3 p-2 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50"
          >
            <Button
              variant="ghost"
              className="flex-col gap-1 h-auto py-2 px-4 hover:bg-sky-50 rounded-xl"
              onClick={onShowHelp}
            >
              <div className="bg-sky-100 p-2 rounded-full text-sky-600">
                <HelpCircle className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-bold text-slate-600 uppercase">Help</span>
            </Button>

            <div className="w-px bg-gray-200 my-2" />

            <Button
              variant="ghost"
              className="flex-col gap-1 h-auto py-2 px-4 hover:bg-red-50 rounded-xl"
              onClick={onReset}
              disabled={gameState.selectedPath.length < 2 || isAnimating}
            >
              <div
                className={cn(
                  'p-2 rounded-full',
                  gameState.selectedPath.length < 2 ? 'bg-gray-100 text-gray-400' : 'bg-red-100 text-red-600',
                )}
              >
                <RotateCcw className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-bold text-slate-600 uppercase">Reset</span>
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Primary CTA */}
      <motion.div
        className="w-full max-w-md px-4 pb-6 sm:pb-8"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
      >
        <SantaMobileButton
          onClick={onStartDelivery}
          disabled={!canStartDelivery || isAnimating}
          hapticPattern={{ type: 'impact' }}
          baseSize={64}
          variant="primary"
          className={cn(
            'w-full h-16 sm:h-20 text-xl sm:text-2xl font-black rounded-[2rem] transition-all relative overflow-hidden group',
            isAnimating
              ? 'bg-gradient-to-r from-orange-400 to-orange-500 border-none shadow-none cursor-default'
              : canStartDelivery
                ? 'bg-gradient-to-b from-green-500 to-green-600 border-b-4 border-green-700 shadow-[0_8px_20px_rgba(22,163,74,0.4)] hover:translate-y-[1px] hover:border-b-[3px] active:translate-y-[3px] active:border-b-0'
                : 'bg-slate-200 text-slate-400 border-b-4 border-slate-300',
          )}
        >
          <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="flex items-center justify-center gap-3 drop-shadow-sm relative z-10">
            {isAnimating ? (
              <>
                <span className="animate-spin text-2xl">❄️</span>
                {t('game.santa.ui.delivering')}
              </>
            ) : (
              <>
                {canStartDelivery ? <Play className="h-8 w-8 fill-current" /> : <Gift className="h-6 w-6 opacity-50" />}
                {canStartDelivery ? t('game.santa.ui.startDelivery') : t('game.santa.startScreen.planRoute')}
              </>
            )}
          </span>
        </SantaMobileButton>
      </motion.div>
    </div>
  );
}

