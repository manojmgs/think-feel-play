// filepath: src/components/game/clock-quest/index.ts
// Clock Quest Components & Types Export

// Main game component (V2 with all features)
export { ClockQuestV2 as default } from './ClockQuestV2';
export { ClockQuestV2 } from './ClockQuestV2';


// Sub-components
export { InteractiveClock } from './InteractiveClock';
export { ExpertMode } from './ExpertMode';
export { GlobalSeasonalChallenge } from './GlobalSeasonalChallenge';
export { WorldMap } from './WorldMap';
export { default as ClockQuestParentHintDialog } from './ClockQuestParentHintDialog';

// Types
export * from './types';

// Data
export {
  CITIES,
  BADGES,
  TIER_LESSONS,
  ROMAN_NUMERALS,
  generateQuestions,
  generateSeasonalChallenges,
} from './data';

