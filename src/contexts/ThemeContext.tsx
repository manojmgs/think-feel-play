/**
 * ThemeContext
 *
 * Manages age-based theme switching between:
 * - Thinking Island (ages 3-9): Soft, rounded, mascot-led
 * - Cyber Core (ages 10-17): Glassmorphism, neon, dense
 * - Academic (all ages): Professional, clean, institutional
 *
 * Part of Design System v2.0
 *
 * @example
 * // In App.tsx or layout
 * <ThemeProvider>
 *   <App />
 * </ThemeProvider>
 *
 * // In any component
 * const { theme, ageGroup, setAgeGroup } = useTheme();
 */

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';

// ============================================
// Types
// ============================================

export type AgeGroup = '3-5' | '6-9' | '10-13' | '14-17';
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
  { name: 'island', label: 'Thinking Island', description: 'Playful, colorful theme for younger children (Ages 3-9)' },
  { name: 'cyber', label: 'Cyber Core', description: 'Modern dark theme with golden accents (Ages 10-17)' },
  { name: 'academic', label: 'Academic', description: 'Professional, clean theme for institutions' },
];

// ============================================
// Helper Functions
// ============================================

/**
 * Derive theme from age group per Design System v2.0
 */
export function getThemeFromAge(ageGroup: AgeGroup): ThemeName {
  switch (ageGroup) {
    case '3-5':
    case '6-9':
      return 'island';
    case '10-13':
    case '14-17':
      return 'cyber';
    default:
      return 'island';
  }
}

/**
 * Get the CSS class for a theme
 */
export function getThemeClass(theme: ThemeName): string {
  return `theme-${theme}`;
}

/**
 * Get age group from numeric age
 */
export function getAgeGroupFromAge(age: number): AgeGroup {
  if (age >= 3 && age <= 5) return '3-5';
  if (age >= 6 && age <= 9) return '6-9';
  if (age >= 10 && age <= 13) return '10-13';
  if (age >= 14 && age <= 17) return '14-17';
  // Default to youngest for under 3, oldest for over 17
  return age < 3 ? '3-5' : '14-17';
}

/**
 * Storage helpers
 */
function getStoredAgeGroup(): AgeGroup | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_AGE);
    if (stored && ['3-5', '6-9', '10-13', '14-17'].includes(stored)) {
      return stored as AgeGroup;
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
  initialAgeGroup = '6-9',
  forceTheme
}: ThemeProviderProps) {
  // Initialize from storage or props
  const [ageGroup, setAgeGroupState] = useState<AgeGroup>(() =>
    getStoredAgeGroup() ?? initialAgeGroup
  );

  const [themeOverride, setThemeOverrideState] = useState<ThemeName | null>(() =>
    forceTheme ?? getStoredThemeOverride()
  );

  // Derive theme
  const derivedTheme = useMemo(() =>
    getThemeFromAge(ageGroup),
    [ageGroup]
  );

  const theme = forceTheme ?? themeOverride ?? derivedTheme;
  const themeClass = getThemeClass(theme);
  const isOverridden = themeOverride !== null || forceTheme !== undefined;

  // Update age group with persistence
  const setAgeGroup = useCallback((age: AgeGroup) => {
    setAgeGroupState(age);
    setStoredAgeGroup(age);
  }, []);

  // Override theme (parent control)
  const overrideTheme = useCallback((newTheme: ThemeName | null) => {
    if (forceTheme) return; // Cannot override forced theme
    setThemeOverrideState(newTheme);
    setStoredThemeOverride(newTheme);
  }, [forceTheme]);

  // Helper to get theme-aware values
  const getThemeValue = useCallback(<T,>(islandValue: T, cyberValue: T, academicValue?: T): T => {
    if (theme === 'island') return islandValue;
    if (theme === 'academic') return academicValue ?? cyberValue;
    return cyberValue;
  }, [theme]);

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement;

    // Remove old theme classes
    root.classList.remove('theme-island', 'theme-cyber', 'theme-academic');

    // Add new theme class
    root.classList.add(themeClass);

    // Also add to body for broader coverage
    document.body.classList.remove('theme-island', 'theme-cyber', 'theme-academic');
    document.body.classList.add(themeClass);

    return () => {
      root.classList.remove(themeClass);
      document.body.classList.remove(themeClass);
    };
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
// Utility Components
// ============================================

interface ThemeAwareProps {
  /** Content to show for Island theme (ages 3-9) */
  island: React.ReactNode;
  /** Content to show for Cyber theme (ages 10-17) */
  cyber: React.ReactNode;
}

/**
 * Render different content based on current theme
 */
export function ThemeAware({ island, cyber }: ThemeAwareProps) {
  const { theme } = useTheme();
  return <>{theme === 'island' ? island : cyber}</>;
}

interface AgeAwareProps {
  children: React.ReactNode;
  /** Minimum age group to show content */
  minAge?: AgeGroup;
  /** Maximum age group to show content */
  maxAge?: AgeGroup;
  /** Fallback content if outside age range */
  fallback?: React.ReactNode;
}

const AGE_ORDER: AgeGroup[] = ['3-5', '6-9', '10-13', '14-17'];

/**
 * Conditionally render content based on age group
 */
export function AgeAware({ children, minAge, maxAge, fallback = null }: AgeAwareProps) {
  const { ageGroup } = useTheme();

  const currentIndex = AGE_ORDER.indexOf(ageGroup);
  const minIndex = minAge ? AGE_ORDER.indexOf(minAge) : 0;
  const maxIndex = maxAge ? AGE_ORDER.indexOf(maxAge) : AGE_ORDER.length - 1;

  if (currentIndex >= minIndex && currentIndex <= maxIndex) {
    return <>{children}</>;
  }

  return <>{fallback}</>;
}

export default ThemeProvider;
