/**
 * MissionIntro — rich, scripted opening cutscene for Santa's Delivery.
 *
 * Shown ONCE on the first-ever attempt (gated by `attempts` in SantaGame) and
 * auto-skipped on every replay. Composes three pure layers over a full-screen
 * overlay:
 *   ParallaxVillage (backdrop) → SleighFlyby (hero motion) → CutsceneLines (UI).
 *
 * Motion is reduced for `prefers-reduced-motion` AND low-end devices
 * (perf budget), falling back to a calm static scene that still steps lines.
 *
 * @see useMissionIntro (pacing + TTS)
 * @see cutsceneScript.ts (content)
 * @see ARCHITECT.md Commandment #9 (Wow Moments)
 */

import { motion } from 'framer-motion';
import { tField } from '@pequemente/shared/types/localizedString';
import { useLanguage } from '@/contexts/LanguageContext';
import { getCutsceneScript } from '../../engine/cutsceneScript';
import { useMissionIntro } from '../../hooks/useMissionIntro';
import { useSantaMobile } from '../../SantaMobileSystem';
import type { SantaAgeGroup } from '../../types/core';
import { ParallaxVillage } from './ParallaxVillage';
import { SleighFlyby } from './SleighFlyby';
import { CutsceneLines } from './CutsceneLines';

interface MissionIntroProps {
  readonly ageBand: SantaAgeGroup;
  readonly playerAge?: number;
  readonly onComplete: () => void;
}

export function MissionIntro({ ageBand, playerAge, onComplete }: MissionIntroProps) {
  const { language } = useLanguage();
  const { isLowEndDevice } = useSantaMobile();
  const script = getCutsceneScript(ageBand);

  const { lineIndex, currentLine, totalLines, isLastLine, next, skip, reducedMotion } =
    useMissionIntro({ script, playerAge, onComplete });

  // Honour both accessibility preference and device perf budget.
  const lowMotion = reducedMotion || isLowEndDevice;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={currentLine}
      className="fixed inset-0 z-50 overflow-hidden font-kid select-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <ParallaxVillage reducedMotion={lowMotion} />
      <SleighFlyby reducedMotion={lowMotion} />

      <CutsceneLines
        ageBand={ageBand}
        line={currentLine}
        lineIndex={lineIndex}
        totalLines={totalLines}
        isLastLine={isLastLine}
        nextLabel={tField(script.nextLabel, language)}
        startLabel={tField(script.startLabel, language)}
        skipLabel={tField(script.skipLabel, language)}
        reducedMotion={lowMotion}
        onNext={next}
        onSkip={skip}
      />
    </motion.div>
  );
}
