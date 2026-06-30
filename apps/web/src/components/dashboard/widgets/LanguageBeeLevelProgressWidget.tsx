// @languagebee-mode
/**
 * LanguageBeeLevelProgressWidget — parent-facing CEFR climb.
 *
 * Shows, per language the child has started, their current CEFR level and how
 * close they are to the next one. Reuses the SAME pure engine as the child home
 * (`getLevelUpProgress`) so parent and learner never disagree (single source of
 * truth). Tone is factual and encouraging — growth/skill language only, never
 * deficit or scoring. Local-first like its sibling widgets.
 */
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  loadMultiLangState,
  type LanguageProgressStoragePort,
} from '@/components/game/languagebee/domain/multiLangProgressRepository';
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
  storage?: LanguageProgressStoragePort; // defaults to window.localStorage
  animationDelay?: number;
}

function statusLine(
  isMasteryComplete: boolean,
  atCeiling: boolean,
  isReady: boolean,
  wordsRemaining: number,
  nextLevel: string | null,
): string {
  if (isMasteryComplete) return 'Top level reached 🏆';
  if (atCeiling) return 'New levels unlock as they grow';
  if (isReady) return `Ready to advance to ${nextLevel}`;
  return `${wordsRemaining} more words to reach ${nextLevel}`;
}

export function LanguageBeeLevelProgressWidget({
  profileId,
  ageBand,
  storage,
  animationDelay = 0.34,
}: LanguageBeeLevelProgressWidgetProps) {
  const safeStorage: LanguageProgressStoragePort | undefined =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!safeStorage) return null;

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
            <span>🐝 Language Level Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.map(({ language, view }) => {
            const label = LANGUAGE_LABELS[language] ?? { flag: '🌍', name: language.toUpperCase() };
            return (
              <div key={language} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-700">
                    {label.flag} {label.name}
                  </span>
                  <Badge variant="secondary" className="text-xs font-bold">
                    {view.currentLevel}
                    {!view.atCeiling && ` → ${view.nextLevel}`}
                  </Badge>
                </div>
                <Progress value={view.wordsPercent} className="h-2" />
                <p className="text-xs text-slate-500">
                  {statusLine(view.isMasteryComplete, view.atCeiling, view.isReady, view.wordsRemaining, view.nextLevel)}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </motion.section>
  );
}
