/**
 * GameHeader — fixed top chrome for SantaGame.
 *
 * Contains: back button, Santa stats capsule (emotion avatar + timer/gifts),
 * and the hamburger menu toggle.
 * Extracted from SantaGame.tsx to keep that file under 150 LOC.
 *
 * @see SantaGame.tsx
 */
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, Gift, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { SantaCharacter } from '../SantaCharacter';
import { getLevelName } from '../engine';
import type { SantaLevel, SantaGameState, SantaEmotion } from '../types';
import type { SupportedLanguage } from '@/contexts/LanguageContext';

interface GameHeaderProps {
  readonly level: SantaLevel;
  readonly gameState: SantaGameState;
  readonly santaEmotion: SantaEmotion;
  readonly isMenuOpen: boolean;
  readonly language: SupportedLanguage;
  readonly isExplorer: boolean;
  readonly isPlanner: boolean;
  readonly showLiveTimer: boolean;
  readonly onBack: () => void;
  readonly onMenuToggle: () => void;
  readonly t: (key: string) => string;
}

// ── Inner capsule content — extracted to keep GameHeader cyclomatic ≤ 10 ──────

interface CapsuleProps {
  level: SantaLevel;
  gameState: SantaGameState;
  santaEmotion: SantaEmotion;
  language: SupportedLanguage;
  isExplorer: boolean;
  isPlanner: boolean;
  showLiveTimer: boolean;
  t: (key: string) => string;
}

function StatsCapsuleContent({ level, gameState, santaEmotion, language, isExplorer, isPlanner, showLiveTimer, t }: CapsuleProps) {
  const isLowTime = gameState.timeRemaining !== null && gameState.timeRemaining < 10;
  return (
    <div className="flex items-center gap-0.5 bg-white/80 backdrop-blur-md p-1 pl-1.5 rounded-full shadow-lg border border-white/40 ring-1 ring-black/5 mx-auto">
      {/* Emotional avatar */}
      <div className="relative">
        <SantaCharacter size="small" emotion={santaEmotion} className="h-9 w-9" />
        {gameState.phase === 'planning' && gameState.selectedPath.length > 2 && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1 -right-1 text-xs bg-yellow-400 rounded-full w-4 h-4 flex items-center justify-center shadow-sm border border-white">
            🤔
          </motion.div>
        )}
      </div>

      {/* Strategist+ stats */}
      {!isExplorer && !isPlanner && (
        <div className="flex items-center gap-2 px-2 border-l border-gray-200 ml-1">
          {showLiveTimer && level.timeLimit !== null && (
            <>
              <div className={cn('flex items-center gap-1 font-mono font-bold text-sm', isLowTime ? 'text-red-600 animate-pulse' : 'text-slate-600')}>
                <Clock className="h-3.5 w-3.5" />
                {gameState.timeRemaining ?? level.timeLimit}
              </div>
              <span className="text-gray-300">|</span>
            </>
          )}
          <div className="flex items-center gap-1 font-mono font-bold text-sm text-slate-600">
            <Gift className="h-3.5 w-3.5" />
            <span>{gameState.deliveredGifts}/{gameState.totalGifts}</span>
          </div>
        </div>
      )}

      {/* Planner: encouragement */}
      {isPlanner && (
        <div className="flex items-center gap-2 px-2 border-l border-gray-200 ml-1">
          <span className="text-xs font-medium text-green-700 whitespace-nowrap">{t('game.santa.planning.takeYourTime')}</span>
        </div>
      )}

      {/* Explorer: level name */}
      {isExplorer && (
        <span className="px-3 font-bold text-slate-700 text-sm">{getLevelName(level, language)}</span>
      )}
    </div>
  );
}

// ── GameHeader ─────────────────────────────────────────────────────────────────

/** Low-profile top bar: back ← capsule(avatar+stats) menu ≡ */
export function GameHeader({ level, gameState, santaEmotion, isMenuOpen, language, isExplorer, isPlanner, showLiveTimer, onBack, onMenuToggle, t }: GameHeaderProps) {
  return (
    <motion.header initial={{ y: -100 }} animate={{ y: 0 }} className="p-3 flex items-start justify-between pointer-events-auto">
      {/* Back button — 60 px on ages 3-5, 48 px on 5-7, 44 px for older */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onBack}
        aria-label={t('common.back') || 'Back'}
        className={cn(
          'bg-white/60 hover:bg-white/80 backdrop-blur-md shadow-md rounded-full text-slate-700 active:scale-95 transition-transform',
          level.ageGroup === '3-5' ? 'h-[60px] w-[60px]' : level.ageGroup === '5-7' ? 'h-12 w-12' : 'h-11 w-11',
        )}
      >
        <ArrowLeft className={cn(level.ageGroup === '3-5' ? 'h-8 w-8' : 'h-6 w-6')} />
      </Button>

      <div className="flex flex-col items-center gap-2">
        <StatsCapsuleContent level={level} gameState={gameState} santaEmotion={santaEmotion} language={language} isExplorer={isExplorer} isPlanner={isPlanner} showLiveTimer={showLiveTimer} t={t} />
      </div>

      {/* Hamburger menu toggle */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onMenuToggle}
        className={cn('h-10 w-10 backdrop-blur-md shadow-sm rounded-full transition-colors', isMenuOpen ? 'bg-slate-800 text-white' : 'bg-white/40 text-slate-700 hover:bg-white/60')}
      >
        <Menu className="h-6 w-6" />
      </Button>
    </motion.header>
  );
}
