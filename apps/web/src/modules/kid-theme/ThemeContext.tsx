import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import {
  AGE_BANDS,
  AGE_BAND_ORDER,
  type AgeBand,
  getAgeBandFromAge,
  isValidAgeBand,
} from '@/config/ageBands';

import {
  getThemeForAgeBand,
  getThemeFamily,
  type ThemeFamily,
} from './kidThemes';

// Re-export AgeBand as AgeGroup for backward compatibility
export type AgeGroup = AgeBand;
export type ThemeName = ThemeFamily; // legacy alias used by consumers

export interface ThemeContextValue {
  ageGroup: AgeGroup;
  theme: ThemeName;
  themeClass: string;
  setAgeGroup: (age: AgeGroup) => void;
  overrideTheme: (theme: ThemeName | null) => void;
  isOverridden: boolean;
  getThemeValue: <T>(islandValue: T, cyberValue: T, academicValue?: T) => T;
  availableThemes: { name: ThemeName; label: string; description: string }[];
}

interface ThemeProviderProps {
  children: React.ReactNode;
  initialAgeGroup?: AgeGroup;
  forceTheme?: ThemeName;
}

const STORAGE_KEY_AGE = 'pequemente_age_group';
const STORAGE_KEY_THEME_OVERRIDE = 'pequemente_theme_override';

export const AVAILABLE_THEMES: { name: ThemeName; label: string; description: string }[] = [
  { name: 'island', label: 'Thinking Island', description: 'Playful, colorful theme for younger children (Ages 3-7)' },
  { name: 'cyber', label: 'Cyber Core', description: 'Modern dark theme with golden accents (Ages 8-17)' },
  { name: 'academic', label: 'Academic', description: 'Professional, clean theme for institutions' },
];

function getStoredAgeGroup(): AgeGroup | null {
  try {
	const stored = localStorage.getItem(STORAGE_KEY_AGE);
	if (stored && isValidAgeBand(stored)) {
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
  } catch {}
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
  } catch {}
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children, initialAgeGroup = AGE_BANDS.EARLY_EXPLORERS, forceTheme }: ThemeProviderProps) {
  const [ageGroup, setAgeGroupState] = useState<AgeGroup>(() => getStoredAgeGroup() ?? initialAgeGroup);
  const [themeOverride, setThemeOverride] = useState<ThemeName | null>(() => forceTheme ?? getStoredThemeOverride());

  const derivedTheme = useMemo(() => {
	const themeConfig = getThemeForAgeBand(ageGroup);
	return getThemeFamily(themeConfig.id);
  }, [ageGroup]);

  const theme = themeOverride ?? derivedTheme;
  const themeClass = `theme-${theme}`;
  const isOverridden = themeOverride !== null;

  const setAgeGroup = useCallback((newAgeGroup: AgeGroup) => {
	setAgeGroupState(newAgeGroup);
	setStoredAgeGroup(newAgeGroup);
  }, []);

  const overrideTheme = useCallback((newTheme: ThemeName | null) => {
	setThemeOverride(newTheme);
	setStoredThemeOverride(newTheme);
  }, []);

  const getThemeValue = useCallback(<T,>(islandValue: T, cyberValue: T, academicValue?: T): T => {
	if (theme === 'academic' && academicValue !== undefined) return academicValue;
	return theme === 'island' ? islandValue : cyberValue;
  }, [theme]);

  useEffect(() => {
	const root = document.documentElement;
	root.classList.remove('theme-island', 'theme-cyber', 'theme-academic');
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

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}

export function getAdjacentAgeGroup(current: AgeGroup, direction: 'next' | 'prev'): AgeGroup {
  const currentIndex = AGE_BAND_ORDER.indexOf(current);
  if (currentIndex === -1) return current;
  if (direction === 'next') return AGE_BAND_ORDER[(currentIndex + 1) % AGE_BAND_ORDER.length];
  return AGE_BAND_ORDER[(currentIndex - 1 + AGE_BAND_ORDER.length) % AGE_BAND_ORDER.length];
}

export { AGE_BANDS, AGE_BAND_ORDER };
