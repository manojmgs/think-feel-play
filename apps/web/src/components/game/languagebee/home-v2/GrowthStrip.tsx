// @languagebee-mode
/**
 * Neutral learning-level information for the child home.
 */
import { Button } from '@/components/ui/button';
import { PILOT_CONFIG } from '../domain/pilotConfig';
import { tUI } from '../i18n/i18n';
import type { LanguageCEFRProgress } from '../types/languageBeeLanguage';
import { getLevelUpProgress } from '../engine/levelUpProgress';

export interface GrowthStripProps {
  readonly progress: LanguageCEFRProgress;
  readonly ageBand: string;
  readonly lang: string;
  readonly onContinueLearning?: () => void;
}

const PANEL_STYLE = {
  background: 'linear-gradient(160deg, var(--color-surface-2, #ede9fe), var(--color-card, #fff))',
  border: '2px solid var(--color-border-soft, rgba(0,0,0,0.06))',
  color: 'var(--color-heading, #1f2937)',
};

export function GrowthStrip({ progress, ageBand, lang, onContinueLearning }: GrowthStripProps) {
  const view = getLevelUpProgress(progress, ageBand);
  return (
    <section className="rounded-3xl p-5" style={PANEL_STYLE}>
      <h3 className="text-lg font-bold">{tUI('learningProgressTitle', lang)}</h3>
      {PILOT_CONFIG.showCefrBadges && (
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex gap-2">
            <dt className="font-semibold">{tUI('currentLearningLevel', lang)}:</dt>
            <dd>{view.currentLevel}</dd>
          </div>
          {view.nextLevel && (
            <div className="flex gap-2">
              <dt className="font-semibold">{tUI('nextLearningStep', lang)}:</dt>
              <dd>{view.nextLevel}</dd>
            </div>
          )}
        </dl>
      )}
      {PILOT_CONFIG.showCefrBadges && !view.nextLevel && (
        <p className="mt-2 text-sm">{tUI('highestLearningLevel', lang)}</p>
      )}
      {onContinueLearning && (
        <Button
          onClick={onContinueLearning}
          className="mt-4 w-full rounded-2xl text-base font-bold"
          style={{ background: 'var(--theme-primary, #7c3aed)', color: '#fff' }}
        >
          {tUI('continueLearning', lang)}
        </Button>
      )}
    </section>
  );
}
