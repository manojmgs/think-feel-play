/**
 * Kid Themes Configuration - moved into kid-theme module
 */

import { AGE_BANDS, AGE_BAND_ORDER, type AgeBand } from '@/config/ageBands';

export const THEME_NAMES = {
  CANDY_LAND: 'candy-land',
  ADVENTURE_ISLAND: 'adventure-island',
  SPACE_QUEST: 'space-quest',
  NEON_CITY: 'neon-city',
  CYBER_CORE: 'cyber-core',
} as const;

export type ThemeName = typeof THEME_NAMES[keyof typeof THEME_NAMES];

export type ThemeFamily = 'island' | 'cyber' | 'academic';

export interface ThemeConfig {
  id: ThemeName;
  name: string;
  emoji: string;
  description: string;
  ageBand: AgeBand;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    success: string;
    warning: string;
    error: string;
    gradient: string;
  };
  typography: {
    fontFamily: string;
    headingWeight: number;
    bodySize: string;
    headingSize: string;
    buttonSize: string;
  };
  layout: {
    borderRadius: string;
    buttonHeight: string;
    touchTargetMin: string;
    spacing: string;
    cardPadding: string;
  };
  animation: {
    duration: string;
    easing: string;
    bouncy: boolean;
    particles: boolean;
    intensity: 'low' | 'medium' | 'high';
  };
  sound: {
    style: 'playful' | 'adventure' | 'scifi' | 'electronic' | 'minimal';
    volume: number;
  };
  mascot: {
    emoji: string;
    name: string;
    greeting: string;
  };
}

// Themes content (copied from original config)
export const THEMES: Record<ThemeName, ThemeConfig> = {
  [THEME_NAMES.CANDY_LAND]: {
    id: THEME_NAMES.CANDY_LAND,
    name: 'Candy Land',
    emoji: '🌈',
    description: 'Sweet and colorful world for little ones',
    ageBand: AGE_BANDS.TINY_EXPLORERS,
    colors: {
      primary: '#FF6B9D',
      secondary: '#FFE66D',
      accent: '#4ECDC4',
      background: '#FFF5F7',
      surface: '#FFFFFF',
      text: '#2D1B4E',
      textMuted: '#8B7AA3',
      success: '#7ED957',
      warning: '#FFB347',
      error: '#FF6B6B',
      gradient: 'linear-gradient(135deg, #FF6B9D 0%, #FFE66D 50%, #4ECDC4 100%)',
    },
    typography: {
      fontFamily: '"Nunito", "Comic Sans MS", cursive',
      headingWeight: 800,
      bodySize: '1.125rem',
      headingSize: '2rem',
      buttonSize: '1.25rem',
    },
    layout: {
      borderRadius: '24px',
      buttonHeight: '64px',
      touchTargetMin: '56px',
      spacing: '16px',
      cardPadding: '24px',
    },
    animation: {
      duration: '0.4s',
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      bouncy: true,
      particles: true,
      intensity: 'high',
    },
    sound: { style: 'playful', volume: 0.6 },
    mascot: { emoji: '🐰', name: 'Bunny', greeting: "Let's play!" },
  },
  [THEME_NAMES.ADVENTURE_ISLAND]: {
    id: THEME_NAMES.ADVENTURE_ISLAND,
    name: 'Adventure Island',
    emoji: '🏝️',
    description: 'Explore magical islands and discover treasures',
    ageBand: AGE_BANDS.EARLY_EXPLORERS,
    colors: {
      primary: '#4CAF50',
      secondary: '#2196F3',
      accent: '#FF9800',
      background: '#E8F5E9',
      surface: '#FFFFFF',
      text: '#1B5E20',
      textMuted: '#66BB6A',
      success: '#8BC34A',
      warning: '#FFC107',
      error: '#FF5722',
      gradient: 'linear-gradient(135deg, #4CAF50 0%, #2196F3 50%, #FF9800 100%)',
    },
    typography: {
      fontFamily: '"Quicksand", "Arial Rounded MT Bold", sans-serif',
      headingWeight: 700,
      bodySize: '1.0625rem',
      headingSize: '1.75rem',
      buttonSize: '1.125rem',
    },
    layout: { borderRadius: '20px', buttonHeight: '56px', touchTargetMin: '48px', spacing: '14px', cardPadding: '20px' },
    animation: { duration: '0.35s', easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)', bouncy: true, particles: true, intensity: 'high' },
    sound: { style: 'adventure', volume: 0.5 },
    mascot: { emoji: '🦊', name: 'Fox', greeting: 'Ready for adventure?' },
  },
  [THEME_NAMES.SPACE_QUEST]: {
    id: THEME_NAMES.SPACE_QUEST,
    name: 'Space Quest',
    emoji: '🚀',
    description: 'Blast off into the cosmos and unlock mysteries',
    ageBand: AGE_BANDS.YOUNG_THINKERS,
    colors: {
      primary: '#7C4DFF',
      secondary: '#00BCD4',
      accent: '#FF4081',
      background: '#1A1A2E',
      surface: '#16213E',
      text: '#FFFFFF',
      textMuted: '#B8C5D6',
      success: '#00E676',
      warning: '#FFAB00',
      error: '#FF5252',
      gradient: 'linear-gradient(135deg, #7C4DFF 0%, #00BCD4 50%, #FF4081 100%)',
    },
    typography: { fontFamily: '"Orbitron", "Exo 2", sans-serif', headingWeight: 700, bodySize: '1rem', headingSize: '1.5rem', buttonSize: '1rem' },
    layout: { borderRadius: '16px', buttonHeight: '52px', touchTargetMin: '44px', spacing: '12px', cardPadding: '16px' },
    animation: { duration: '0.3s', easing: 'cubic-bezier(0.4, 0, 0.2, 1)', bouncy: false, particles: true, intensity: 'medium' },
    sound: { style: 'scifi', volume: 0.4 },
    mascot: { emoji: '🤖', name: 'Robo', greeting: 'Mission briefing ready!' },
  },
  [THEME_NAMES.NEON_CITY]: {
    id: THEME_NAMES.NEON_CITY,
    name: 'Neon City',
    emoji: '⚡',
    description: 'Enter the glowing streets of tomorrow',
    ageBand: AGE_BANDS.PRETEENS,
    colors: { primary: '#E91E63', secondary: '#00E5FF', accent: '#76FF03', background: '#0D0D0D', surface: '#1A1A1A', text: '#FFFFFF', textMuted: '#9E9E9E', success: '#00E676', warning: '#FF9100', error: '#FF1744', gradient: 'linear-gradient(135deg, #E91E63 0%, #00E5FF 50%, #76FF03 100%)' },
    typography: { fontFamily: '"Rajdhani", "Share Tech Mono", monospace', headingWeight: 600, bodySize: '0.9375rem', headingSize: '1.375rem', buttonSize: '0.9375rem' },
    layout: { borderRadius: '12px', buttonHeight: '48px', touchTargetMin: '44px', spacing: '10px', cardPadding: '14px' },
    animation: { duration: '0.25s', easing: 'cubic-bezier(0.4, 0, 0.2, 1)', bouncy: false, particles: true, intensity: 'medium' },
    sound: { style: 'electronic', volume: 0.35 },
    mascot: { emoji: '🐱', name: 'Neko', greeting: "What's up?" },
  },
  [THEME_NAMES.CYBER_CORE]: {
    id: THEME_NAMES.CYBER_CORE,
    name: 'Cyber Core',
    emoji: '🎮',
    description: 'Premium gaming experience for serious players',
    ageBand: AGE_BANDS.TEENS,
    colors: { primary: '#FFD700', secondary: '#1E88E5', accent: '#FF6D00', background: '#0A0A0A', surface: '#141414', text: '#FAFAFA', textMuted: '#757575', success: '#00C853', warning: '#FFD600', error: '#D50000', gradient: 'linear-gradient(135deg, #FFD700 0%, #1E88E5 100%)' },
    typography: { fontFamily: '"Inter", "Roboto", system-ui, sans-serif', headingWeight: 600, bodySize: '0.875rem', headingSize: '1.25rem', buttonSize: '0.875rem' },
    layout: { borderRadius: '8px', buttonHeight: '44px', touchTargetMin: '40px', spacing: '8px', cardPadding: '12px' },
    animation: { duration: '0.2s', easing: 'cubic-bezier(0.4, 0, 0.2, 1)', bouncy: false, particles: false, intensity: 'low' },
    sound: { style: 'minimal', volume: 0.3 },
    mascot: { emoji: '🦅', name: 'Phoenix', greeting: 'Ready to level up?' },
  },
};

export function getThemeForAgeBand(ageBand: AgeBand): ThemeConfig {
  const themeMap: Record<AgeBand, ThemeName> = {
    [AGE_BANDS.TINY_EXPLORERS]: THEME_NAMES.CANDY_LAND,
    [AGE_BANDS.EARLY_EXPLORERS]: THEME_NAMES.ADVENTURE_ISLAND,
    [AGE_BANDS.YOUNG_THINKERS]: THEME_NAMES.SPACE_QUEST,
    [AGE_BANDS.PRETEENS]: THEME_NAMES.NEON_CITY,
    [AGE_BANDS.TEENS]: THEME_NAMES.CYBER_CORE,
  };
  return THEMES[themeMap[ageBand]];
}

export function getTheme(name: ThemeName): ThemeConfig {
  return THEMES[name];
}

export function isValidThemeName(themeId: string): themeId is ThemeName {
  return Object.prototype.hasOwnProperty.call(THEMES, themeId);
}

export function getAllThemes(): ThemeConfig[] {
  return Object.values(THEMES);
}

const ISLAND_THEME_IDS = new Set<ThemeName>([THEME_NAMES.CANDY_LAND, THEME_NAMES.ADVENTURE_ISLAND]);

export function getThemeFamily(themeId: ThemeName): ThemeFamily {
  if (ISLAND_THEME_IDS.has(themeId)) return 'island';
  return 'cyber';
}

function getThemeDistance(themeAgeBand: AgeBand, ageBand: AgeBand): number {
  const themeAgeBandIndex = AGE_BAND_ORDER.indexOf(themeAgeBand);
  const targetAgeBandIndex = AGE_BAND_ORDER.indexOf(ageBand);
  return Math.abs(themeAgeBandIndex - targetAgeBandIndex);
}

export function getNearestThemeForFamily(themeFamily: ThemeFamily, ageBand: AgeBand): ThemeConfig | null {
  const candidateThemes = getAllThemes().filter((theme) => getThemeFamily(theme.id) === themeFamily);

  if (candidateThemes.length === 0) {
    return null;
  }

  return candidateThemes
    .slice()
    .sort((leftTheme, rightTheme) => {
      const leftAgeBandIndex = AGE_BAND_ORDER.indexOf(leftTheme.ageBand);
      const rightAgeBandIndex = AGE_BAND_ORDER.indexOf(rightTheme.ageBand);
      const distanceDelta = getThemeDistance(leftTheme.ageBand, ageBand) - getThemeDistance(rightTheme.ageBand, ageBand);

      if (distanceDelta !== 0) return distanceDelta;
      return leftAgeBandIndex - rightAgeBandIndex;
    })[0] ?? null;
}

export function getThemeForFamilyAndAgeBand(themeFamily: ThemeFamily, ageBand: AgeBand): ThemeConfig | null {
  return getNearestThemeForFamily(themeFamily, ageBand);
}

export function isThemeAppropriateForAge(theme: ThemeName, ageBand: AgeBand): boolean {
  const themeConfig = THEMES[theme];
  const ageBandIndex = Object.values(AGE_BANDS).indexOf(ageBand);
  const themeAgeBandIndex = Object.values(AGE_BANDS).indexOf(themeConfig.ageBand);
  return Math.abs(ageBandIndex - themeAgeBandIndex) <= 1;
}

export function getAppropriateThemesForAge(ageBand: AgeBand): ThemeConfig[] {
  return getAllThemes().filter(theme => isThemeAppropriateForAge(theme.id, ageBand));
}

export function generateThemeCSSVariables(theme: ThemeConfig): Record<string, string> {
  return {
    '--theme-primary': theme.colors.primary,
    '--theme-secondary': theme.colors.secondary,
    '--theme-accent': theme.colors.accent,
    '--theme-background': theme.colors.background,
    '--theme-surface': theme.colors.surface,
    '--theme-text': theme.colors.text,
    '--theme-text-muted': theme.colors.textMuted,
    '--theme-success': theme.colors.success,
    '--theme-warning': theme.colors.warning,
    '--theme-error': theme.colors.error,
    '--theme-gradient': theme.colors.gradient,
    '--theme-font-family': theme.typography.fontFamily,
    '--theme-heading-weight': String(theme.typography.headingWeight),
    '--theme-body-size': theme.typography.bodySize,
    '--theme-heading-size': theme.typography.headingSize,
    '--theme-button-size': theme.typography.buttonSize,
    '--theme-border-radius': theme.layout.borderRadius,
    '--theme-button-height': theme.layout.buttonHeight,
    '--theme-touch-target': theme.layout.touchTargetMin,
    '--theme-spacing': theme.layout.spacing,
    '--theme-card-padding': theme.layout.cardPadding,
    '--theme-animation-duration': theme.animation.duration,
    '--theme-animation-easing': theme.animation.easing,
  };
}


