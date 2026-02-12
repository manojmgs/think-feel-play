/**
 * Kid Themes Configuration - Child Psychology Based Design
 *
 * 5 themes designed for each age band based on child development psychology:
 *
 * 🌈 Ages 3-5 (Tiny Explorers): "Candy Land" - Bright, bubbly, large touch targets
 * 🏝️ Ages 5-7 (Early Explorers): "Adventure Island" - Playful exploration, nature
 * 🚀 Ages 8-10 (Young Thinkers): "Space Quest" - Discovery, science, cool factor
 * ⚡ Ages 11-13 (Preteens): "Neon City" - Tech-savvy, edgy, social
 * 🎮 Ages 14-17 (Teens): "Cyber Core" - Mature, minimalist, gaming aesthetic
 *
 * Child Psychology Principles Applied:
 * - 3-5: High contrast, large elements, familiar characters, warm colors
 * - 5-7: Story-driven, nature themes, achievement celebrations
 * - 8-10: Cool factor, space/science, growing independence
 * - 11-13: Social identity, edgy but safe, customization
 * - 14-17: Mature aesthetics, gaming culture, respect for intelligence
 */

import { AGE_BANDS, type AgeBand } from './ageBands';

// ============================================
// Theme Definitions
// ============================================

export const THEME_NAMES = {
  CANDY_LAND: 'candy-land',
  ADVENTURE_ISLAND: 'adventure-island',
  SPACE_QUEST: 'space-quest',
  NEON_CITY: 'neon-city',
  CYBER_CORE: 'cyber-core',
} as const;

export type ThemeName = typeof THEME_NAMES[keyof typeof THEME_NAMES];

// ============================================
// Theme Configuration
// ============================================

export interface ThemeConfig {
  id: ThemeName;
  name: string;
  emoji: string;
  description: string;
  ageBand: AgeBand;

  // Colors (CSS variables)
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

  // Typography
  typography: {
    fontFamily: string;
    headingWeight: number;
    bodySize: string;
    headingSize: string;
    buttonSize: string;
  };

  // Spacing & Layout (mobile-first)
  layout: {
    borderRadius: string;
    buttonHeight: string;
    touchTargetMin: string;
    spacing: string;
    cardPadding: string;
  };

  // Animation preferences
  animation: {
    duration: string;
    easing: string;
    bouncy: boolean;
    particles: boolean;
    intensity: 'low' | 'medium' | 'high';
  };

  // Sound preferences
  sound: {
    style: 'playful' | 'adventure' | 'scifi' | 'electronic' | 'minimal';
    volume: number;
  };

  // Mascot/Character
  mascot: {
    emoji: string;
    name: string;
    greeting: string;
  };
}

// ============================================
// Theme Configurations by Age Band
// ============================================

export const THEMES: Record<ThemeName, ThemeConfig> = {
  // 🌈 Ages 3-5: Candy Land
  // Psychology: Warm, safe, large targets, high contrast, familiar shapes
  [THEME_NAMES.CANDY_LAND]: {
    id: THEME_NAMES.CANDY_LAND,
    name: 'Candy Land',
    emoji: '🌈',
    description: 'Sweet and colorful world for little ones',
    ageBand: AGE_BANDS.TINY_EXPLORERS,
    colors: {
      primary: '#FF6B9D',      // Warm pink - nurturing, safe
      secondary: '#FFE66D',    // Sunny yellow - happiness
      accent: '#4ECDC4',       // Teal - calm accent
      background: '#FFF5F7',   // Soft pink white - warm
      surface: '#FFFFFF',
      text: '#2D1B4E',         // Deep purple - readable
      textMuted: '#8B7AA3',
      success: '#7ED957',      // Bright green - celebration
      warning: '#FFB347',      // Orange - gentle alert
      error: '#FF6B6B',        // Soft red - not scary
      gradient: 'linear-gradient(135deg, #FF6B9D 0%, #FFE66D 50%, #4ECDC4 100%)',
    },
    typography: {
      fontFamily: '"Nunito", "Comic Sans MS", cursive',
      headingWeight: 800,
      bodySize: '1.125rem',    // Larger for little eyes
      headingSize: '2rem',
      buttonSize: '1.25rem',
    },
    layout: {
      borderRadius: '24px',    // Very rounded - soft, friendly
      buttonHeight: '64px',    // XL touch targets
      touchTargetMin: '56px',
      spacing: '16px',
      cardPadding: '24px',
    },
    animation: {
      duration: '0.4s',
      easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // Bouncy
      bouncy: true,
      particles: true,
      intensity: 'high',       // Kids love animations
    },
    sound: {
      style: 'playful',
      volume: 0.6,
    },
    mascot: {
      emoji: '🐰',
      name: 'Bunny',
      greeting: 'Let\'s play!',
    },
  },

  // 🏝️ Ages 5-7: Adventure Island
  // Psychology: Exploration, nature, simple challenges, story-driven
  [THEME_NAMES.ADVENTURE_ISLAND]: {
    id: THEME_NAMES.ADVENTURE_ISLAND,
    name: 'Adventure Island',
    emoji: '🏝️',
    description: 'Explore magical islands and discover treasures',
    ageBand: AGE_BANDS.EARLY_EXPLORERS,
    colors: {
      primary: '#4CAF50',      // Nature green - growth
      secondary: '#2196F3',    // Sky blue - exploration
      accent: '#FF9800',       // Sunset orange - adventure
      background: '#E8F5E9',   // Light green - nature
      surface: '#FFFFFF',
      text: '#1B5E20',         // Deep green - earthy
      textMuted: '#66BB6A',
      success: '#8BC34A',      // Lime - achievement
      warning: '#FFC107',      // Amber - treasure
      error: '#FF5722',        // Deep orange - obstacle
      gradient: 'linear-gradient(135deg, #4CAF50 0%, #2196F3 50%, #FF9800 100%)',
    },
    typography: {
      fontFamily: '"Quicksand", "Arial Rounded MT Bold", sans-serif',
      headingWeight: 700,
      bodySize: '1.0625rem',
      headingSize: '1.75rem',
      buttonSize: '1.125rem',
    },
    layout: {
      borderRadius: '20px',
      buttonHeight: '56px',
      touchTargetMin: '48px',
      spacing: '14px',
      cardPadding: '20px',
    },
    animation: {
      duration: '0.35s',
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      bouncy: true,
      particles: true,
      intensity: 'high',
    },
    sound: {
      style: 'adventure',
      volume: 0.5,
    },
    mascot: {
      emoji: '🦊',
      name: 'Fox',
      greeting: 'Ready for adventure?',
    },
  },

  // 🚀 Ages 8-10: Space Quest
  // Psychology: Cool factor, science, independence, achievement
  [THEME_NAMES.SPACE_QUEST]: {
    id: THEME_NAMES.SPACE_QUEST,
    name: 'Space Quest',
    emoji: '🚀',
    description: 'Blast off into the cosmos and unlock mysteries',
    ageBand: AGE_BANDS.YOUNG_THINKERS,
    colors: {
      primary: '#7C4DFF',      // Deep purple - mystery, space
      secondary: '#00BCD4',    // Cyan - tech, future
      accent: '#FF4081',       // Pink accent - energy
      background: '#1A1A2E',   // Dark space - cool factor
      surface: '#16213E',
      text: '#FFFFFF',
      textMuted: '#B8C5D6',
      success: '#00E676',      // Neon green - mission complete
      warning: '#FFAB00',      // Gold - rare discovery
      error: '#FF5252',        // Red alert
      gradient: 'linear-gradient(135deg, #7C4DFF 0%, #00BCD4 50%, #FF4081 100%)',
    },
    typography: {
      fontFamily: '"Orbitron", "Exo 2", sans-serif',
      headingWeight: 700,
      bodySize: '1rem',
      headingSize: '1.5rem',
      buttonSize: '1rem',
    },
    layout: {
      borderRadius: '16px',
      buttonHeight: '52px',
      touchTargetMin: '44px',
      spacing: '12px',
      cardPadding: '16px',
    },
    animation: {
      duration: '0.3s',
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bouncy: false,
      particles: true,
      intensity: 'medium',
    },
    sound: {
      style: 'scifi',
      volume: 0.4,
    },
    mascot: {
      emoji: '🤖',
      name: 'Robo',
      greeting: 'Mission briefing ready!',
    },
  },

  // ⚡ Ages 11-13: Neon City
  // Psychology: Social identity, edgy but safe, customization, independence
  [THEME_NAMES.NEON_CITY]: {
    id: THEME_NAMES.NEON_CITY,
    name: 'Neon City',
    emoji: '⚡',
    description: 'Enter the glowing streets of tomorrow',
    ageBand: AGE_BANDS.PRETEENS,
    colors: {
      primary: '#E91E63',      // Hot pink - bold, edgy
      secondary: '#00E5FF',    // Electric cyan - neon
      accent: '#76FF03',       // Neon lime - energy
      background: '#0D0D0D',   // Near black - mature
      surface: '#1A1A1A',
      text: '#FFFFFF',
      textMuted: '#9E9E9E',
      success: '#00E676',      // Matrix green
      warning: '#FF9100',      // Neon orange
      error: '#FF1744',        // Hot red
      gradient: 'linear-gradient(135deg, #E91E63 0%, #00E5FF 50%, #76FF03 100%)',
    },
    typography: {
      fontFamily: '"Rajdhani", "Share Tech Mono", monospace',
      headingWeight: 600,
      bodySize: '0.9375rem',
      headingSize: '1.375rem',
      buttonSize: '0.9375rem',
    },
    layout: {
      borderRadius: '12px',
      buttonHeight: '48px',
      touchTargetMin: '44px',
      spacing: '10px',
      cardPadding: '14px',
    },
    animation: {
      duration: '0.25s',
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bouncy: false,
      particles: true,
      intensity: 'medium',
    },
    sound: {
      style: 'electronic',
      volume: 0.35,
    },
    mascot: {
      emoji: '🐱',
      name: 'Neko',
      greeting: 'What\'s up?',
    },
  },

  // 🎮 Ages 14-17: Cyber Core
  // Psychology: Mature, gaming aesthetic, respect intelligence, minimal
  [THEME_NAMES.CYBER_CORE]: {
    id: THEME_NAMES.CYBER_CORE,
    name: 'Cyber Core',
    emoji: '🎮',
    description: 'Premium gaming experience for serious players',
    ageBand: AGE_BANDS.TEENS,
    colors: {
      primary: '#FFD700',      // Gold - premium, achievement
      secondary: '#1E88E5',    // Blue - trust, tech
      accent: '#FF6D00',       // Orange - action
      background: '#0A0A0A',   // Pure dark - focus
      surface: '#141414',
      text: '#FAFAFA',
      textMuted: '#757575',
      success: '#00C853',      // Clean green
      warning: '#FFD600',      // Gold warning
      error: '#D50000',        // Deep red
      gradient: 'linear-gradient(135deg, #FFD700 0%, #1E88E5 100%)',
    },
    typography: {
      fontFamily: '"Inter", "Roboto", system-ui, sans-serif',
      headingWeight: 600,
      bodySize: '0.875rem',
      headingSize: '1.25rem',
      buttonSize: '0.875rem',
    },
    layout: {
      borderRadius: '8px',     // Sharper - mature
      buttonHeight: '44px',
      touchTargetMin: '40px',
      spacing: '8px',
      cardPadding: '12px',
    },
    animation: {
      duration: '0.2s',
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      bouncy: false,
      particles: false,        // Minimal distractions
      intensity: 'low',
    },
    sound: {
      style: 'minimal',
      volume: 0.3,
    },
    mascot: {
      emoji: '🦅',
      name: 'Phoenix',
      greeting: 'Ready to level up?',
    },
  },
};

// ============================================
// Theme Helpers
// ============================================

/**
 * Get theme for age band
 */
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

/**
 * Get theme by name
 */
export function getTheme(name: ThemeName): ThemeConfig {
  return THEMES[name];
}

/**
 * Get all themes as array (for selector)
 */
export function getAllThemes(): ThemeConfig[] {
  return Object.values(THEMES);
}

/**
 * Check if theme is appropriate for age band
 */
export function isThemeAppropriateForAge(theme: ThemeName, ageBand: AgeBand): boolean {
  const themeConfig = THEMES[theme];
  const ageBandIndex = Object.values(AGE_BANDS).indexOf(ageBand);
  const themeAgeBandIndex = Object.values(AGE_BANDS).indexOf(themeConfig.ageBand);

  // Allow same or +1 age band (kids can choose slightly older theme)
  return Math.abs(ageBandIndex - themeAgeBandIndex) <= 1;
}

/**
 * Get appropriate themes for age band (for picker)
 */
export function getAppropriateThemesForAge(ageBand: AgeBand): ThemeConfig[] {
  return getAllThemes().filter(theme => isThemeAppropriateForAge(theme.id, ageBand));
}

// ============================================
// CSS Variable Generator
// ============================================

/**
 * Generate CSS variables from theme config
 */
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

export default {
  THEME_NAMES,
  THEMES,
  getThemeForAgeBand,
  getTheme,
  getAllThemes,
  isThemeAppropriateForAge,
  getAppropriateThemesForAge,
  generateThemeCSSVariables,
};

