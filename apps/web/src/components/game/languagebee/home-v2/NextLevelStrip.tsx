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
import { Button } from '@/components/ui/button';
import { tUI } from '../i18n/i18n';
import type { LanguageBeeUIKey } from '../i18n/i18n';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';
import { getLevelUpProgress, type LevelUpProgress } from '../engine/levelUpProgress';

export interface NextLevelStripProps {
  readonly progress: LanguageCEFRProgress;
  readonly ageBand: string;
  readonly lang: string;
  /** Launch play to keep climbing. Omitted → no CTA (read-only contexts). */
  readonly onAccept?: () => void;
}

/** Words-left threshold where we switch to goal-gradient "so close" framing. */
const NEAR_GOAL = 3;

interface StripState {
  readonly messageKey: LanguageBeeUIKey;
  readonly showWordsLeft: boolean;
  readonly ctaKey: LanguageBeeUIKey | null; // null → no CTA (mastery reached)
  readonly celebrate: boolean; // ready-to-promote glow
}

/** Pick the motivating message, count visibility, CTA, and celebration state. */
function selectState(v: LevelUpProgress): StripState {
  if (v.isMasteryComplete)
    return { messageKey: 'homeNextLevelChampion', showWordsLeft: false, ctaKey: null, celebrate: false };
  if (v.atCeiling)
    return { messageKey: 'homeNextLevelAgeGated', showWordsLeft: false, ctaKey: 'homeNextLevelCtaKeep', celebrate: false };
  if (v.isReady)
    return { messageKey: 'homeNextLevelReady', showWordsLeft: false, ctaKey: 'homeNextLevelCta', celebrate: true };
  if (v.wordsRemaining === 0)
    return { messageKey: 'homeNextLevelAccuracyGate', showWordsLeft: false, ctaKey: 'homeNextLevelCta', celebrate: false };
  if (v.wordsRemaining <= NEAR_GOAL)
    return { messageKey: 'homeNextLevelSoClose', showWordsLeft: true, ctaKey: 'homeNextLevelCta', celebrate: false };
  return { messageKey: 'homeNextLevelKeepGoing', showWordsLeft: true, ctaKey: 'homeNextLevelCta', celebrate: false };
}

export function NextLevelStrip({ progress, ageBand, lang, onAccept }: NextLevelStripProps) {
  const view = getLevelUpProgress(progress, ageBand);
  const state = selectState(view);
  const target = view.nextLevel ?? view.lockedNextLevel;
  const barLabel = `Level ${view.currentLevel}${target ? ` to ${target}` : ''}, ${view.wordsPercent}%`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={
        state.celebrate
          ? { opacity: 1, y: 0, boxShadow: ['0 0 0 rgba(167,139,250,0)', '0 0 26px rgba(167,139,250,0.55)', '0 0 0 rgba(167,139,250,0)'] }
          : { opacity: 1, y: 0 }
      }
      transition={state.celebrate ? { boxShadow: { repeat: Infinity, duration: 2 }, default: { delay: 0.15 } } : { delay: 0.15 }}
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
          {view.isMasteryComplete ? (
            <span className="text-xl">🏆</span>
          ) : (
            <>
              <span className="text-sm font-bold" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>→</span>
              <LevelBadge level={target ?? view.currentLevel} muted glow={state.celebrate} />
            </>
          )}
        </div>
      </div>

      <div
        className="mt-4 h-3 w-full overflow-hidden rounded-full"
        style={{ background: 'var(--color-border-soft, rgba(0,0,0,0.08))' }}
        role="progressbar"
        aria-label={barLabel}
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
        <p className="text-sm font-semibold">{tUI(state.messageKey, lang)}</p>
        {state.showWordsLeft && (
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

      {state.ctaKey && onAccept && (
        <Button
          onClick={onAccept}
          className="mt-4 w-full rounded-2xl text-base font-bold"
          style={{ background: 'var(--theme-primary, #7c3aed)', color: '#fff' }}
        >
          {tUI(state.ctaKey, lang)}
        </Button>
      )}
    </motion.section>
  );
}

function LevelBadge({ level, muted = false, glow = false }: { level: string; muted?: boolean; glow?: boolean }) {
  return (
    <motion.span
      className="rounded-full px-2.5 py-0.5 text-sm font-extrabold"
      animate={glow ? { scale: [1, 1.12, 1] } : undefined}
      transition={glow ? { repeat: Infinity, duration: 1.6, ease: 'easeInOut' } : undefined}
      style={{
        background: muted ? 'var(--color-surface-2, #ede9fe)' : 'var(--color-heading, #6d28d9)',
        color: muted ? 'var(--color-text-secondary, #6b7280)' : 'var(--color-card, #fff)',
        border: muted ? '1px solid var(--color-border-soft, rgba(0,0,0,0.12))' : 'none',
      }}
    >
      {level}
    </motion.span>
  );
}
