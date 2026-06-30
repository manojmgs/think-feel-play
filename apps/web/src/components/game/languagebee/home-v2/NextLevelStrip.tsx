// @languagebee-mode
/**
 * NextLevelStrip — "how close am I to my next level?" (child home, motivating).
 *
 * Reads the pure `getLevelUpProgress` view-model (single source of truth shared
 * with the parent dashboard) and renders a game-like climb: current → next CEFR
 * badges, a growth bar, and a challenge-positive line. Shame-free: never shows a
 * deficit as failure, only "words to grow" and an encouraging push. No points,
 * badges, XP, or streaks (Commandment 3).
 */
import { motion } from 'framer-motion';
import { tUI } from '../i18n/i18n';
import type { LanguageBeeUIKey } from '../i18n/i18n';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';
import { getLevelUpProgress } from '../engine/levelUpProgress';

export interface NextLevelStripProps {
  readonly progress: LanguageCEFRProgress;
  readonly ageBand: string;
  readonly lang: string;
}

/** Which motivating line to show, by climb state. */
function messageKey(atCeiling: boolean, isReady: boolean): LanguageBeeUIKey {
  if (atCeiling) return 'homeNextLevelChampion';
  if (isReady) return 'homeNextLevelReady';
  return 'homeNextLevelKeepGoing';
}

export function NextLevelStrip({ progress, ageBand, lang }: NextLevelStripProps) {
  const view = getLevelUpProgress(progress, ageBand);
  const showWordsLeft = !view.atCeiling && !view.isReady && view.wordsRemaining > 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 }}
      className="rounded-3xl p-5"
      style={{
        background: 'linear-gradient(160deg, var(--color-surface-2, #ede9fe), var(--color-card, #fff))',
        border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
        color: 'var(--color-heading, #1f2937)',
      }}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-bold">{tUI('homeNextLevelTitle', lang)}</h3>
        <div className="flex items-center gap-1.5" aria-hidden>
          <LevelBadge level={view.currentLevel} />
          {view.atCeiling ? (
            <span className="text-xl">🏆</span>
          ) : (
            <>
              <span className="text-sm font-bold" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>→</span>
              <LevelBadge level={view.nextLevel ?? view.currentLevel} muted />
            </>
          )}
        </div>
      </div>

      <div
        className="mt-4 h-3 w-full overflow-hidden rounded-full"
        style={{ background: 'var(--color-border-soft, rgba(0,0,0,0.08))' }}
        role="progressbar"
        aria-valuenow={view.wordsPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #a78bfa, #f0abfc)' }}
          initial={{ width: 0 }}
          animate={{ width: `${view.wordsPercent}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">{tUI(messageKey(view.atCeiling, view.isReady), lang)}</p>
        {showWordsLeft && (
          <div className="flex items-baseline gap-1 whitespace-nowrap">
            <span className="text-2xl font-extrabold" style={{ color: 'var(--color-heading, #6d28d9)' }}>
              {view.wordsRemaining}
            </span>
            <span className="text-xs" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
              {tUI('wordsToLevelUp', lang)}
            </span>
          </div>
        )}
      </div>
    </motion.section>
  );
}

function LevelBadge({ level, muted = false }: { level: string; muted?: boolean }) {
  return (
    <span
      className="rounded-full px-2.5 py-0.5 text-sm font-extrabold"
      style={{
        background: muted ? 'var(--color-surface-2, #ede9fe)' : 'var(--color-heading, #6d28d9)',
        color: muted ? 'var(--color-text-secondary, #6b7280)' : 'var(--color-card, #fff)',
        border: muted ? '1px solid var(--color-border-soft, rgba(0,0,0,0.12))' : 'none',
      }}
    >
      {level}
    </span>
  );
}
