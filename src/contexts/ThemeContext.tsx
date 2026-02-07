/**
 * ThemeContext - Age-based theme management
 *
 * Manages age-based theme switching between:
 * - Island theme (ages 3-7)
 * - Cyber theme (ages 8-17)
 * - Academic theme (institutional)
 */

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import {
  AGE_BANDS,
  AGE_BAND_ORDER,
  type AgeBand,
  getAgeBandFromAge,
  getThemeFromAgeBand,
  isValidAgeBand,
} from '@/config/ageBands';

// ============================================
// Types
// ============================================

// Re-export AgeBand as AgeGroup for backward compatibility
export type AgeGroup = AgeBand;
export type ThemeName = 'island' | 'cyber' | 'academic';

export interface ThemeContextValue {
  /** Current age group */
  ageGroup: AgeGroup;
  /** Derived theme name based on age (or override) */
  theme: ThemeName;
  /** CSS class to apply to root element */
  themeClass: string;
  /** Update the age group */
  setAgeGroup: (age: AgeGroup) => void;
  /** Parent/Teacher can override the derived theme */
  overrideTheme: (theme: ThemeName | null) => void;
  /** Whether theme is currently overridden by parent */
  isOverridden: boolean;
  /** Get theme-aware values */
  getThemeValue: <T>(islandValue: T, cyberValue: T, academicValue?: T) => T;
  /** Available themes */
  availableThemes: { name: ThemeName; label: string; description: string }[];
}

interface ThemeProviderProps {
  children: React.ReactNode;
  /** Initial age group */
  initialAgeGroup?: AgeGroup;
  /** Force a specific theme (for testing/preview) */
  forceTheme?: ThemeName;
}

// ============================================
// Constants
// ============================================

const STORAGE_KEY_AGE = 'pequemente_age_group';
const STORAGE_KEY_THEME_OVERRIDE = 'pequemente_theme_override';

export const AVAILABLE_THEMES: { name: ThemeName; label: string; description: string }[] = [
  { name: 'island', label: 'Thinking Island', description: 'Playful, colorful theme for younger children (Ages 3-7)' },
  { name: 'cyber', label: 'Cyber Core', description: 'Modern dark theme with golden accents (Ages 8-17)' },
  { name: 'academic', label: 'Academic', description: 'Professional, clean theme for institutions' },
];

// ============================================
// Helper Functions
// ============================================

/**
 * Derive theme from age group per Design System v2.0
 */
export function getThemeFromAge(ageGroup: AgeGroup): ThemeName {
  const baseTheme = getThemeFromAgeBand(ageGroup);
  return baseTheme; // 'island' or 'cyber'
}

/**
 * Get the CSS class for a theme
 */
export function getThemeClass(theme: ThemeName): string {
  return `theme-${theme}`;
}

/**
 * Get age group from numeric age (re-export for backward compatibility)
 */
export { getAgeBandFromAge as getAgeGroupFromAge };

/**
 * Storage helpers
 */
function getStoredAgeGroup(): AgeGroup | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_AGE);
    if (stored && isValidAgeBand(stored)) {
      return stored;
    }
    return null;
  } catch {
    return null;
  }
}

function setStoredAgeGroup(ageGroup: AgeGroup): void {
  try {
    localStorage.setItem(STORAGE_KEY_AGE, ageGroup);
  } catch {
    // Ignore storage errors
  }
}

function getStoredThemeOverride(): ThemeName | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_THEME_OVERRIDE);
    if (stored && ['island', 'cyber', 'academic'].includes(stored)) {
      return stored as ThemeName;
    }
    return null;
  } catch {
    return null;
  }
}

function setStoredThemeOverride(theme: ThemeName | null): void {
  try {
    if (theme === null) {
      localStorage.removeItem(STORAGE_KEY_THEME_OVERRIDE);
    } else {
      localStorage.setItem(STORAGE_KEY_THEME_OVERRIDE, theme);
    }
  } catch {
    // Ignore storage errors
  }
}

// ============================================
// Context
// ============================================

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ============================================
// Provider
// ============================================

export function ThemeProvider({
  children,
  initialAgeGroup = AGE_BANDS.EARLY_EXPLORERS,
  forceTheme
}: ThemeProviderProps) {
  // Initialize from storage or props
  const [ageGroup, setAgeGroupState] = useState<AgeGroup>(() =>
    getStoredAgeGroup() ?? initialAgeGroup
  );

  const [themeOverride, setThemeOverride] = useState<ThemeName | null>(() =>
    forceTheme ?? getStoredThemeOverride()
  );

  // Derive theme from age group
  const derivedTheme = useMemo(() => getThemeFromAge(ageGroup), [ageGroup]);

  // Final theme (override or derived)
  const theme = themeOverride ?? derivedTheme;
  const themeClass = getThemeClass(theme);
  const isOverridden = themeOverride !== null;

  // Update age group and persist
  const setAgeGroup = useCallback((newAgeGroup: AgeGroup) => {
    setAgeGroupState(newAgeGroup);
    setStoredAgeGroup(newAgeGroup);
  }, []);

  // Override theme (parent/teacher control)
  const overrideTheme = useCallback((newTheme: ThemeName | null) => {
    setThemeOverride(newTheme);
    setStoredThemeOverride(newTheme);
  }, []);

  // Theme-aware value helper
  const getThemeValue = useCallback(<T,>(
    islandValue: T,
    cyberValue: T,
    academicValue?: T
  ): T => {
    if (theme === 'academic' && academicValue !== undefined) {
      return academicValue;
    }
    return theme === 'island' ? islandValue : cyberValue;
  }, [theme]);

  // Apply theme class to document
  useEffect(() => {
    const root = document.documentElement;
    // Remove old theme classes
    root.classList.remove('theme-island', 'theme-cyber', 'theme-academic');
    // Add new theme class
    root.classList.add(themeClass);
  }, [themeClass]);

  const value: ThemeContextValue = useMemo(() => ({
    ageGroup,
    theme,
    themeClass,
    setAgeGroup,
    overrideTheme,
    isOverridden,
    getThemeValue,
    availableThemes: AVAILABLE_THEMES,
  }), [ageGroup, theme, themeClass, setAgeGroup, overrideTheme, isOverridden, getThemeValue]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

// ============================================
// Age Navigation Helper (for demos/testing)
// ============================================

/**
 * Get next/previous age group for cycling through
 */
export function getAdjacentAgeGroup(
  current: AgeGroup,
  direction: 'next' | 'prev'
): AgeGroup {
  const currentIndex = AGE_BAND_ORDER.indexOf(current);
  if (currentIndex === -1) return current;

  if (direction === 'next') {
    return AGE_BAND_ORDER[(currentIndex + 1) % AGE_BAND_ORDER.length];
  } else {
    return AGE_BAND_ORDER[(currentIndex - 1 + AGE_BAND_ORDER.length) % AGE_BAND_ORDER.length];
  }
}

// Re-export constants for backward compatibility
export { AGE_BANDS, AGE_BAND_ORDER };
