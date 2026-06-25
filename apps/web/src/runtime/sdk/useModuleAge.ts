/**
 * useModuleAge — Age-adaptation hook for modules.
 *
 * Provides age-appropriate configuration without modules
 * hardcoding age-band logic themselves.
 *
 * @example
 * function MyGame({ playerAge }) {
 *   const age = useModuleAge(playerAge);
 *
 *   return (
 *     <div style={{ fontSize: age.fontSize }}>
 *       {age.maxChoices <= 3 ? <SimpleView /> : <DetailedView />}
 *     </div>
 *   );
 * }
 */

import { useMemo } from 'react';
import { resolveAgeGroup, type AgeGroup } from '@/components/game/_platform/types/ageBands';
import { isBloomAllowedForAge, BLOOM_GATING_BY_AGE, type BloomLevel } from '@pequemente/shared/types/bloom';
import {
  MIN_TOUCH_TARGETS,
  MAX_UI_ITEMS,
  MAX_PROMPT_LENGTH,
  FEEDBACK_TIMING,
} from '../MobileRuntime';

export interface UseModuleAgeReturn {
  /** Resolved age band (e.g., '8-10'). */
  readonly ageGroup: AgeGroup;
  /** Minimum touch target size (px). */
  readonly minTouchTarget: number;
  /** Maximum simultaneous UI items (working memory limit). */
  readonly maxChoices: number;
  /** Maximum prompt text length (characters). */
  readonly maxPromptLength: number;
  /** Feedback timing constraints. */
  readonly feedbackTiming: { maxDelayMs: number; displayMs: number };
  /** Whether TTS is required (mandatory for 3-7). */
  readonly ttsRequired: boolean;
  /** Whether TTS should auto-play (mandatory for 3-7). */
  readonly ttsAutoPlay: boolean;
  /** Allowed Bloom levels for this age band. */
  readonly allowedBloomLevels: readonly BloomLevel[];
  /** Check if a specific Bloom level is allowed. */
  isBloomAllowed: (level: BloomLevel) => boolean;
  /** Recommended font size (px). */
  readonly fontSize: number;
  /** Recommended line height. */
  readonly lineHeight: number;
}

export function useModuleAge(playerAge: number): UseModuleAgeReturn {
  const ageGroup = useMemo(() => resolveAgeGroup(playerAge), [playerAge]);

  return useMemo((): UseModuleAgeReturn => {
    const allowedBloomLevels = BLOOM_GATING_BY_AGE[ageGroup];
    const ttsRequired = ageGroup === '3-5' || ageGroup === '6-7';

    return {
      ageGroup,
      minTouchTarget: MIN_TOUCH_TARGETS[ageGroup],
      maxChoices: MAX_UI_ITEMS[ageGroup],
      maxPromptLength: MAX_PROMPT_LENGTH[ageGroup],
      feedbackTiming: FEEDBACK_TIMING[ageGroup],
      ttsRequired,
      ttsAutoPlay: ttsRequired,
      allowedBloomLevels,
      isBloomAllowed: (level: BloomLevel) => isBloomAllowedForAge(level, ageGroup),
      fontSize: getFontSize(ageGroup),
      lineHeight: getLineHeight(ageGroup),
    };
  }, [ageGroup]);
}

function getFontSize(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5': return 24;
    case '6-7': return 20;
    case '8-10': return 18;
    case '11-13': return 16;
    case '14-18': return 16;
  }
}

function getLineHeight(ageGroup: AgeGroup): number {
  switch (ageGroup) {
    case '3-5': return 1.8;
    case '6-7': return 1.6;
    case '8-10': return 1.5;
    case '11-13': return 1.5;
    case '14-18': return 1.4;
  }
}
