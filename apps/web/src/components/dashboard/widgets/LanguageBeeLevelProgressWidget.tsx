// @languagebee-mode
/**
 * LanguageBeeLevelProgressWidget — parent-facing learning progress.
 *
 * Shows, per language the child has started, their current learning level and
 * progress toward the next one. Reuses the SAME pure engine as the child home
 * (`getLevelUpProgress`) so parent and learner never disagree (single source of
 * truth). Tone is factual and encouraging — growth/skill language only, never
 * deficit or scoring. Local-first like its sibling widgets.
 */
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { BrowserLocalStorageAdapter } from '@/components/game/infra/storage/browserLocalStorageAdapter';
import {
  loadMultiLangState,
  type LanguageProgressStoragePort,
} from '@/components/game/languagebee/domain/multiLangProgressRepository';
import {
  getPilotSupportLanguage,
  isPilotLanguage,
} from '@/components/game/languagebee/domain/pilotConfig';
import { getLevelUpProgress } from '@/components/game/languagebee/engine/levelUpProgress';
import type { TargetLanguage } from '@/components/game/languagebee/types/languageBeeLanguage';

const LANGUAGE_LABELS: Record<string, { flag: string; name: string }> = {
  en: { flag: '🇬🇧', name: 'English' },
  es: { flag: '🇪🇸', name: 'Spanish' },
  fr: { flag: '🇫🇷', name: 'French' },
  hi: { flag: '🇮🇳', name: 'Hindi' },
};

export interface LanguageBeeLevelProgressWidgetProps {
  profileId: string;
  ageBand: string;
  storage?: LanguageProgressStoragePort;
  animationDelay?: number;
}

function statusLine(
  atCeiling: boolean,
  isReady: boolean,
  wordsRemaining: number,
  nextLevel: string | null,
): string {
  if (atCeiling) return 'Currently learning at the highest CEFR level (C2).';
  if (isReady) return `Practice evidence meets the criteria to explore ${nextLevel}.`;
  return `${wordsRemaining} more practice words toward ${nextLevel}.`;
}

function pilotDirectionLabel(language: TargetLanguage): string | null {
  if (!isPilotLanguage(language)) return null;
  const supportLanguage = getPilotSupportLanguage(language);
  return `${LANGUAGE_LABELS[language].name} practice with ${LANGUAGE_LABELS[supportLanguage].name} help`;
}

export function LanguageBeeLevelProgressWidget({
  profileId,
  ageBand,
  storage,
  animationDelay = 0.34,
}: LanguageBeeLevelProgressWidgetProps) {
  const safeStorage: LanguageProgressStoragePort = storage ?? new BrowserLocalStorageAdapter();

  const state = loadMultiLangState(safeStorage, profileId);
  if (!state || state.startedLanguages.length === 0) return null;

  const rows = state.startedLanguages
    .map((language: TargetLanguage) => {
      const progress = state.languageProgress[language];
      return progress ? { language, view: getLevelUpProgress(progress, ageBand) } : null;
    })
    .filter((row): row is { language: TargetLanguage; view: ReturnType<typeof getLevelUpProgress> } => row !== null);

  if (rows.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card className="border border-purple-200 bg-gradient-to-br from-purple-50 to-white">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <span>🐝 Language Learning Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.map(({ language, view }) => {
            const label = LANGUAGE_LABELS[language] ?? { flag: '🌍', name: language.toUpperCase() };
            const direction = pilotDirectionLabel(language);
            return (
              <div key={language} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-700">
                    {label.flag} {label.name}
                  </span>
                  {direction && <span className="text-xs text-slate-500">{direction}</span>}
                  <Badge variant="secondary" className="text-xs font-bold">
                    Current learning level: {view.currentLevel}
                  </Badge>
                </div>
                {!view.atCeiling && (
                  <p className="text-xs text-slate-500">Next available level: {view.nextLevel}</p>
                )}
                <Progress value={view.wordsPercent} className="h-2" />
                <p className="text-xs text-slate-500">
                  {statusLine(view.atCeiling, view.isReady, view.wordsRemaining, view.nextLevel)}
                </p>
              </div>
            );
          })}
          <p className="text-xs text-slate-500">
            Practice activity is progress evidence, not proof of demonstrated CEFR proficiency.
          </p>
        </CardContent>
      </Card>
    </motion.section>
  );
}
