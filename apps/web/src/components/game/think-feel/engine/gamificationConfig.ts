/**
 * Think-Feel Age-Band Gamification Config
 *
 * Consumed by UI components — never branch on ageBand in JSX.
 * Every property has a pedagogical reason; do not change values
 * without updating doc/modules/THINK_FEEL_MODULE.md §8.
 *
 * showScores MUST be false — MODULE_BIBLE Commandment #4
 * minTapTargetPx MUST be 48 — mobile-first standard
 * ttsAutoPlay MUST be true for '3-5' and '5-7' — MODULE_BIBLE §8
 *
 * @see doc/KID_THEMES.md
 * @see doc/DESIGN_SYSTEM.md
 * @module think-feel/engine
 */
import type { AgeBand } from '../types/dimensions';

export interface AgeBandGamificationConfig {
  readonly ageBand: AgeBand;
  /** Visual style of character/mascot */
  readonly characterStyle: 'animal-large' | 'named-character' | 'human' | 'minimal' | 'none';
  /** Button rendering mode for choices */
  readonly choiceButtonStyle: 'illustrated-tile' | 'illustrated-label' | 'text-card' | 'clean-card';
  /** Non-score reward mechanic shown after correct path */
  readonly rewardMechanic: 'confetti-animal' | 'sticker' | 'xp-badge' | 'skill-tree' | 'insight-journal';
  /** Progress visualisation style */
  readonly progressStyle: 'star-trail' | 'garden' | 'adventure-map' | 'skill-rings' | 'analytics';
  /** Whether to show the character's name in UI */
  readonly showCharacterName: boolean;
  /** Minimum tap target — always 48px, listed for test assertions */
  readonly minTapTargetPx: 48;
  /** ALWAYS false — MODULE_BIBLE Commandment #4 (no scores to children) */
  readonly showScores: false;
  /** Whether to show session streak counter */
  readonly showStreakCounter: boolean;
  /** Auto-play TTS — MUST be true for '3-5' and '5-7' per MODULE_BIBLE §8 */
  readonly ttsAutoPlay: boolean;
  /** Max choices shown — AGE_COGNITIVE_PROFILES: 3 for 3-5, 4 for 5-7 */
  readonly maxChoices: 3 | 4 | 5 | 6;
}

export const GAMIFICATION_CONFIG: Record<AgeBand, AgeBandGamificationConfig> = {
  '3-5': {
    ageBand: '3-5',
    characterStyle: 'animal-large',
    choiceButtonStyle: 'illustrated-tile',
    rewardMechanic: 'confetti-animal',
    progressStyle: 'star-trail',
    showCharacterName: true,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: false,
    ttsAutoPlay: true,
    maxChoices: 3,
  },
  '5-7': {
    ageBand: '5-7',
    characterStyle: 'named-character',
    choiceButtonStyle: 'illustrated-label',
    rewardMechanic: 'sticker',
    progressStyle: 'garden',
    showCharacterName: true,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: false,
    ttsAutoPlay: true,
    maxChoices: 4,
  },
  '8-10': {
    ageBand: '8-10',
    characterStyle: 'human',
    choiceButtonStyle: 'text-card',
    rewardMechanic: 'xp-badge',
    progressStyle: 'adventure-map',
    showCharacterName: true,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: true,
    ttsAutoPlay: false,
    maxChoices: 4,
  },
  '11-13': {
    ageBand: '11-13',
    characterStyle: 'minimal',
    choiceButtonStyle: 'clean-card',
    rewardMechanic: 'skill-tree',
    progressStyle: 'skill-rings',
    showCharacterName: false,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: true,
    ttsAutoPlay: false,
    maxChoices: 5,
  },
  '14-17': {
    ageBand: '14-17',
    characterStyle: 'none',
    choiceButtonStyle: 'clean-card',
    rewardMechanic: 'insight-journal',
    progressStyle: 'analytics',
    showCharacterName: false,
    minTapTargetPx: 48,
    showScores: false,
    showStreakCounter: false,
    ttsAutoPlay: false,
    maxChoices: 5,
  },
};

