// @languagebee-mode
/**
 * LanguageBee — Quick Placement Check (UI)
 *
 * A ~30-second, shame-free self-report shown once per language to older
 * children (ages 8+). The child taps "I know it" or "New to me" for one word
 * per CEFR level; the engine maps the answers to an honest ZPD starting level.
 *
 * Pedagogy:
 * - No "correct/incorrect" framing — pure self-report (Commandment #1).
 * - Always skippable ("Start from the beginning") — never forced (Commandment #4).
 * - Compares to nobody; sets the child's own starting point only.
 */

import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { tUI } from './i18n/i18n';
import { buildPlacementProbe, recommendStartingLevel } from './engine/placement';
import type { AgeBand } from '@pequemente/shared/types/languagebee';
import type { CEFRLevel, TargetLanguage } from './types/languageBeeLanguage';

interface PlacementCheckProps {
  language: TargetLanguage;
  ageBand: AgeBand;
  /** UI/support language for labels. */
  uiLang: string;
  /** Called with the recommended ZPD starting level. */
  onComplete: (startLevel: CEFRLevel) => void;
  /** Called when the child chooses to start from the beginning (A1). */
  onSkip: () => void;
}

export function PlacementCheck({
  language,
  ageBand,
  uiLang,
  onComplete,
  onSkip,
}: PlacementCheckProps) {
  const probe = useMemo(() => buildPlacementProbe(language, ageBand), [language, ageBand]);
  const probedLevels = useMemo(() => probe.map(p => p.level), [probe]);

  const [index, setIndex] = useState(0);
  const [known, setKnown] = useState<Set<CEFRLevel>>(() => new Set());

  // No probe content (no words for this band) → start at the beginning.
  useEffect(() => {
    if (probe.length === 0) onSkip();
  }, [probe.length, onSkip]);

  if (probe.length === 0) return null;

  const finish = (knownLevels: Set<CEFRLevel>) => {
    onComplete(recommendStartingLevel(probedLevels, knownLevels, ageBand));
  };

  const answer = (knowsIt: boolean) => {
    const nextKnown = new Set(known);
    if (knowsIt) nextKnown.add(probe[index].level);
    if (index + 1 >= probe.length) {
      finish(nextKnown);
      return;
    }
    setKnown(nextKnown);
    setIndex(index + 1);
  };

  const item = probe[index];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50 p-4 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-7 h-7 text-purple-600" />
            <h1 className="text-2xl font-bold text-gray-900">{tUI('placementTitle', uiLang)}</h1>
          </div>
          <p className="text-sm text-gray-600">{tUI('placementBody', uiLang)}</p>
        </div>

        {/* Progress dots */}
        <div className="flex items-center justify-center gap-1.5 mb-4">
          {probe.map((p, i) => (
            <span
              key={p.level}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-6 bg-purple-600' : i < index ? 'w-2 bg-purple-300' : 'w-2 bg-gray-200'
              }`}
            />
          ))}
        </div>

        <motion.div
          key={item.level}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="bg-white/90 backdrop-blur border-2 border-purple-100 mb-5">
            <CardContent className="pt-8 pb-8 text-center">
              <div className="text-6xl mb-3" aria-hidden="true">{item.emoji}</div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{item.word}</div>
              <p className="text-sm text-gray-500 mt-3">{tUI('placementPrompt', uiLang)}</p>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <Button
            onClick={() => answer(true)}
            className="h-14 text-base font-semibold bg-purple-600 hover:bg-purple-700"
          >
            ✓ {tUI('placementKnowIt', uiLang)}
          </Button>
          <Button
            onClick={() => answer(false)}
            variant="outline"
            className="h-14 text-base font-semibold border-2"
          >
            ✨ {tUI('placementShowMe', uiLang)}
          </Button>
        </div>

        <div className="text-center">
          <button
            onClick={onSkip}
            className="text-sm font-medium text-gray-500 hover:text-purple-700 underline-offset-2 hover:underline transition-colors"
          >
            {tUI('placementSkip', uiLang)}
          </button>
        </div>
      </div>
    </div>
  );
}
