/**
 * Premium, age-aware experience configuration layer
 * Single source of truth for age-specific premium UX behaviors.
 */
import { AGE_BANDS, type AgeBand } from '@/config/ageBands';

export type UIDensity = 'very-low' | 'low' | 'medium' | 'high';
export type MotionLevel = 'very-low' | 'low' | 'balanced' | 'playful' | 'controlled';
export type RewardStyle = 'stickers' | 'stickers-and-badges' | 'xp-badges-missions' | 'badges-streaks' | 'mastery-progress';
export type LanguageTone = 'simple' | 'friendly' | 'adventurous' | 'skillful' | 'mature';


export interface AgeExperienceConfig {
  ageBand: AgeBand;
  label: string;
  shortLabel: string;
  themePickerTitle: string;
  themePickerSubtitle?: string;
  themePickerResetLabel: string;
  recommendedSectionTitle: string;
  allThemesSectionTitle: string;
  uiDensity: UIDensity;
  motionLevel: MotionLevel;
  rewardStyle: RewardStyle;
  languageTone: LanguageTone;
  maxRecommendedThemesVisible: number;
  showMascotGreeting: boolean;
  showDetailedDescriptions: boolean;
  allowHighMotion: boolean;
  preferredCardSize: 'large' | 'medium' | 'compact';
}

export const AGE_EXPERIENCE: Record<AgeBand, AgeExperienceConfig> = {
  [AGE_BANDS.TINY_EXPLORERS]: {
    ageBand: AGE_BANDS.TINY_EXPLORERS,
    label: 'Tiny Explorers (3-5)',
    shortLabel: '3-5',
    themePickerTitle: 'Pick Your Play World',
    themePickerSubtitle: 'Tap a world to start playing.',
    themePickerResetLabel: 'Use my best world',
    recommendedSectionTitle: '✨ Recommended for you',
    allThemesSectionTitle: '🎨 All themes',
    uiDensity: 'very-low',
    motionLevel: 'playful',
    rewardStyle: 'stickers',
    languageTone: 'simple',
    maxRecommendedThemesVisible: 3,
    showMascotGreeting: true,
    showDetailedDescriptions: false,
    allowHighMotion: false,
    preferredCardSize: 'large',
  },
  [AGE_BANDS.EARLY_EXPLORERS]: {
    ageBand: AGE_BANDS.EARLY_EXPLORERS,
    label: 'Early Explorers (5-7)',
    shortLabel: '5-7',
    themePickerTitle: 'Choose Your Adventure',
    themePickerSubtitle: 'Where do you want to learn today?',
    themePickerResetLabel: 'Use my best world',
    recommendedSectionTitle: '✨ Recommended for you',
    allThemesSectionTitle: '🎨 All themes',
    uiDensity: 'low',
    motionLevel: 'playful',
    rewardStyle: 'stickers-and-badges',
    languageTone: 'friendly',
    maxRecommendedThemesVisible: 4,
    showMascotGreeting: true,
    showDetailedDescriptions: false,
    allowHighMotion: true,
    preferredCardSize: 'large',
  },
  [AGE_BANDS.YOUNG_THINKERS]: {
    ageBand: AGE_BANDS.YOUNG_THINKERS,
    label: 'Young Thinkers (8-10)',
    shortLabel: '8-10',
    themePickerTitle: 'Choose Your Quest World',
    themePickerSubtitle: 'Pick a world and start your mission.',
    themePickerResetLabel: 'Reset to recommended',
    recommendedSectionTitle: 'Recommended worlds',
    allThemesSectionTitle: 'All themes',
    uiDensity: 'medium',
    motionLevel: 'balanced',
    rewardStyle: 'xp-badges-missions',
    languageTone: 'adventurous',
    maxRecommendedThemesVisible: 4,
    showMascotGreeting: true,
    showDetailedDescriptions: true,
    allowHighMotion: true,
    preferredCardSize: 'medium',
  },
  [AGE_BANDS.PRETEENS]: {
    ageBand: AGE_BANDS.PRETEENS,
    label: 'Preteens (11-13)',
    shortLabel: '11-13',
    themePickerTitle: 'Choose Your Learning Style',
    themePickerSubtitle: 'Customize how your dashboard feels.',
    themePickerResetLabel: 'Reset to recommended',
    recommendedSectionTitle: 'Recommended worlds',
    allThemesSectionTitle: 'All themes',
    uiDensity: 'medium',
    motionLevel: 'controlled',
    rewardStyle: 'badges-streaks',
    languageTone: 'skillful',
    maxRecommendedThemesVisible: 6,
    showMascotGreeting: false,
    showDetailedDescriptions: true,
    allowHighMotion: false,
    preferredCardSize: 'medium',
  },
  [AGE_BANDS.TEENS]: {
    ageBand: AGE_BANDS.TEENS,
    label: 'Teens (14-17)',
    shortLabel: '14-17',
    themePickerTitle: 'Choose Your Focus Mode',
    themePickerSubtitle: 'Set up a space that helps you learn better.',
    themePickerResetLabel: 'Reset to recommended',
    recommendedSectionTitle: 'Recommended worlds',
    allThemesSectionTitle: 'All themes',
    uiDensity: 'high',
    motionLevel: 'very-low',
    rewardStyle: 'mastery-progress',
    languageTone: 'mature',
    maxRecommendedThemesVisible: 8,
    showMascotGreeting: false,
    showDetailedDescriptions: true,
    allowHighMotion: false,
    preferredCardSize: 'compact',
  },
};

export function getAgeExperience(ageBand: AgeBand): AgeExperienceConfig {
  return AGE_EXPERIENCE[ageBand];
}

export default AGE_EXPERIENCE;

