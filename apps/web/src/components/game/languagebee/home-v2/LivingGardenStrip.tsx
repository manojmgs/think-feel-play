// @languagebee-mode
/**
 * LivingGardenStrip — progress shown as a place that grows (Phase 1, AC1.4/1.5).
 *
 * Flowers grown = words mastered; plants to tend = open mistakes. Absence is a
 * warm welcome, never loss/streak. Only meaningful once growth exists; otherwise
 * an inviting empty bed — never a bare "0", never points/badges.
 */
import { motion } from 'framer-motion';
import { tUI } from '../i18n/i18n';
import type { LivingProgress, AbsenceTone } from '../domain/livingProgress';

export interface LivingGardenStripProps {
  readonly living: LivingProgress;
  readonly lang: string;
}

const WELCOME_KEY: Record<AbsenceTone, 'homeWelcomeFresh' | 'homeWelcomeReturning' | 'homeWelcomeBack'> = {
  fresh: 'homeWelcomeFresh',
  returning: 'homeWelcomeReturning',
  'welcome-back': 'homeWelcomeBack',
};

export function LivingGardenStrip({ living, lang }: LivingGardenStripProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-3xl p-5"
      style={{
        background: 'linear-gradient(160deg, var(--color-surface-2, #ecfccb), var(--color-card, #fff))',
        border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
        color: 'var(--color-heading, #1f2937)',
      }}
    >
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold">{tUI('homeGardenTitle', lang)}</h3>
        <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
          {tUI(WELCOME_KEY[living.absenceTone], lang)}
        </span>
      </div>

      {living.hasAnyGrowth ? (
        <div className="mt-4 flex gap-6">
          <Stat emoji="🌻" value={living.wordsGrown} label={tUI('homeFlowersGrownLabel', lang)} />
          {living.plantsNeedingCare > 0 && (
            <Stat emoji="🌱" value={living.plantsNeedingCare} label={tUI('homePlantsToTendLabel', lang)} />
          )}
        </div>
      ) : (
        <p className="mt-3 text-sm" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>
          {tUI('homeEmptyGarden', lang)}
        </p>
      )}
    </motion.section>
  );
}

function Stat({ emoji, value, label }: { emoji: string; value: number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-3xl" aria-hidden>{emoji}</span>
      <div className="leading-tight">
        <div className="text-2xl font-extrabold">{value}</div>
        <div className="text-xs" style={{ color: 'var(--color-text-secondary, #6b7280)' }}>{label}</div>
      </div>
    </div>
  );
}
