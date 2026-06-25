// @languagebee-mode
// Enforces: LANGUAGE_AGE_RULES.md, SELF_COMPARISON_SYSTEM.md, WORD_PRIORITY_INSTRUCTIONS.md

import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import type { AgeBand, LanguageGameType } from '@pequemente/shared/types/languagebee';
import {
  loadLanguageBeeUnlockState,
  getHighestUnlockedBand,
  UNLOCK_REQUIREMENTS,
  type LanguageBeeKeyValueStoragePort,
} from '@/components/game/languagebee/domain/languageBeeUnlockRepository';

const AGE_BANDS_ORDER: AgeBand[] = ['3-5', '6-7', '8-10', '11-13', '14-18'];

function bandLabel(band: AgeBand): string {
  const map: Record<AgeBand, string> = {
    '3-5': '3–5 (Starter)',
    '6-7': '5–7 (Builder)',
    '8-10': '8–10 (Confident)',
    '11-13': '11–13 (Strong)',
    '14-18': '14–17 (Advanced)',
  };
  return map[band] || band;
}

function modeLabel(mode: LanguageGameType): string {
  const map: Partial<Record<LanguageGameType, string>> = {
    pronunciation: 'Speak & Learn',
    flashcard: 'Word Match',
    'meaning-to-word': 'Word Recall',
    'sentence-to-word': 'Fill the Blank',
    'emotion-matching': 'Feeling Words',
    'mixed-practice': 'Word Challenge',
    'rewrite-tone': 'Rewrite Tone',
    'argument-debate': 'Argument & Debate',
  };
  return map[mode] || mode;
}

export interface LanguageBeeProgressWidgetProps {
  profileId: string;
  storage?: LanguageBeeKeyValueStoragePort; // defaults to window.localStorage
  animationDelay?: number;
}

/**
 * Parent-facing wow-moment widget.
 * Shows the child’s LanguageBee age-mode unlock ladder.
 * Local-first in Phase 1; premium sync can hydrate the same storage later.
 */
export function LanguageBeeProgressWidget({
  profileId,
  storage,
  animationDelay = 0.42,
}: LanguageBeeProgressWidgetProps) {
  const safeStorage: LanguageBeeKeyValueStoragePort | undefined = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!safeStorage) return null;

  const state = loadLanguageBeeUnlockState(safeStorage, profileId);
  const highestUnlocked = getHighestUnlockedBand(state);
  const highestIdx = AGE_BANDS_ORDER.indexOf(highestUnlocked);
  const nextBand = AGE_BANDS_ORDER[highestIdx + 1] as AgeBand | undefined;

  const requirements = UNLOCK_REQUIREMENTS[highestUnlocked] ?? [];
  const recordForBand = state.bestAccuracyByBandAndMode?.[highestUnlocked] ?? {};

  const perModeProgress = requirements.map((mode) => {
    const best = Math.max(0, Math.min(100, Math.round(recordForBand[mode] ?? 0)));
    return { mode, best, passed: best >= 80 };
  });

  const passedCount = perModeProgress.filter(p => p.passed).length;
  const unlockPercent = perModeProgress.length === 0 ? 0 : Math.round((passedCount / perModeProgress.length) * 100);

  const isFullyUnlocked = nextBand ? state.unlockedAgeBands.includes(nextBand) : true;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: animationDelay }}
    >
      <Card className="border border-purple-200 bg-gradient-to-br from-purple-50 to-white">
        <CardHeader>
          <CardTitle className="text-lg flex items-center justify-between">
            <span>🐝 LanguageBee Progress</span>
            <Badge variant="secondary" className="text-xs">
              Unlocked: {bandLabel(highestUnlocked)}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-3">
          {nextBand ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-muted-foreground">Next unlock</span>
                <span className="font-bold">{bandLabel(nextBand)}</span>
              </div>

              {isFullyUnlocked ? (
                <div className="p-3 rounded-lg border border-green-200 bg-green-50 text-sm">
                  <div className="font-bold text-green-700">✅ Next age mode unlocked</div>
                  <div className="text-green-700/80">
                    They earned it with practice and accuracy (80%+).
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Unlock progress</span>
                    <span>{unlockPercent}%</span>
                  </div>
                  <Progress value={unlockPercent} className="h-2" />

                  <div className="space-y-2">
                    {perModeProgress.map(({ mode, best, passed }) => (
                      <div key={mode} className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{modeLabel(mode)}</span>
                        <span className={passed ? 'font-bold text-green-700' : 'font-bold text-purple-700'}>
                          {best}%{passed ? ' ✅' : ' → 80%'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-muted-foreground italic">
                    Tip: short, frequent practice beats long sessions.
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-lg border border-purple-200 bg-white text-sm">
              <div className="font-bold text-purple-700">🌟 Top age mode reached</div>
              <div className="text-muted-foreground">
                Keep practicing for fluency and confidence.
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {AGE_BANDS_ORDER.map((band) => {
              const unlocked = state.unlockedAgeBands.includes(band);
              return (
                <Badge
                  key={band}
                  variant={unlocked ? 'default' : 'outline'}
                  className={unlocked ? 'bg-purple-600' : 'text-muted-foreground'}
                >
                  {band}
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.section>
  );
}
