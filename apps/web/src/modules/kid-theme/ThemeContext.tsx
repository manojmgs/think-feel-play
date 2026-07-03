/* eslint-disable react-refresh/only-export-components */

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import {
  AGE_BANDS,
  AGE_BAND_ORDER,
  type AgeBand,
  isValidAgeBand,
} from '@/config/ageBands';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';

import {
  THEMES,
  getThemeForAgeBand,
  getThemeForFamilyAndAgeBand,
  getThemeFamily,
  generateThemeCSSVariables,
  isValidThemeName,
  type ThemeConfig,
  type ThemeName as KidThemeId,
  type ThemeFamily,
} from './kidThemes';
import { getAgeExperience } from './ageExperience';

// Re-export AgeBand as AgeGroup for backward compatibility
export type AgeGroup = AgeBand;
export type ThemeName = ThemeFamily; // legacy alias used by consumers

export interface ThemeContextValue {
  ageGroup: AgeGroup;
  theme: ThemeName;
  themeClass: string;
  themeId: KidThemeId;
  activeTheme: ThemeConfig;
  themeFamily: ThemeFamily;
  setAgeGroup: (age: AgeGroup) => void;
  overrideTheme: (theme: ThemeName | null) => void;
  setThemeId: (themeId: KidThemeId) => void;
  resetThemeToAgeDefault: () => void;
  isOverridden: boolean;
  getThemeValue: <T>(islandValue: T, cyberValue: T, academicValue?: T) => T;
  availableThemes: { name: ThemeName; label: string; description: string }[];
  ageExperience: import('./ageExperience').AgeExperienceConfig;
  /** True when the floating theme switcher should be hidden (e.g. during gameplay). */
  isFloatingSwitcherSuppressed: boolean;
  /** Ref-counted: register a request to hide the floating theme switcher. */
  incrementSwitcherSuppression: () => void;
  /** Ref-counted: release a previous request to hide the floating theme switcher. */
  decrementSwitcherSuppression: () => void;
}

interface ThemeProviderProps {
  children: React.ReactNode;
  initialAgeGroup?: AgeGroup;
  forceTheme?: ThemeName;
}

const STORAGE_KEY_AGE = 'pequemente_age_group';
const STORAGE_KEY_THEME_ID = 'pequemente_kid_theme';
const STORAGE_KEY_THEME_OVERRIDE = 'pequemente_theme_override';

const THEME_CLASS_NAMES: ThemeFamily[] = ['island', 'cyber', 'academic'];

export const AVAILABLE_THEMES: { name: ThemeName; label: string; description: string }[] = [
  { name: 'island', label: 'Thinking Island', description: 'Playful, colorful theme for younger children (Ages 3-7)' },
  { name: 'cyber', label: 'Cyber Core', description: 'Modern dark theme with golden accents (Ages 8-17)' },
  { name: 'academic', label: 'Academic', description: 'Professional, clean theme for institutions' },
];

function isValidThemeFamily(value: string | null): value is ThemeFamily {
  return value === 'island' || value === 'cyber' || value === 'academic';
}

function getStoredAgeGroup(): AgeGroup | null {
  try {
	const stored = browserStorage.getItem(STORAGE_KEY_AGE);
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
	browserStorage.setItem(STORAGE_KEY_AGE, ageGroup);
  } catch {
	// best effort only
  }
}

function getStoredThemeId(): KidThemeId | null {
  try {
    const stored = browserStorage.getItem(STORAGE_KEY_THEME_ID);
    return stored && isValidThemeName(stored) ? stored : null;
  } catch {
    return null;
  }
}

function getStoredThemeOverride(): ThemeFamily | null {
  try {
    const stored = browserStorage.getItem(STORAGE_KEY_THEME_OVERRIDE);
    return isValidThemeFamily(stored) ? stored : null;
  } catch {
    return null;
  }
}

function setStoredThemeId(themeId: KidThemeId): void {
  try {
    browserStorage.setItem(STORAGE_KEY_THEME_ID, themeId);
  } catch {
    // best effort only
  }
}

function setStoredThemeOverride(themeFamily: ThemeFamily | null): void {
  try {
    if (themeFamily === null) {
      browserStorage.removeItem(STORAGE_KEY_THEME_OVERRIDE);
      return;
    }

    browserStorage.setItem(STORAGE_KEY_THEME_OVERRIDE, themeFamily);
  } catch {
    // best effort only
  }
}


function resolveThemeIdForAgeOrFamily(ageGroup: AgeGroup, themeFamily: ThemeFamily | null): KidThemeId {
  const ageDefaultThemeId = getThemeForAgeBand(ageGroup).id;

  if (!themeFamily || themeFamily === 'academic') {
    return ageDefaultThemeId;
  }

  const familyTheme = getThemeForFamilyAndAgeBand(themeFamily, ageGroup);
  return familyTheme?.id ?? ageDefaultThemeId;
}

function resolveInitialThemeState(ageGroup: AgeGroup, forceTheme?: ThemeFamily): {
  themeId: KidThemeId;
  themeFamilyOverride: ThemeFamily | null;
  isManuallySelected: boolean;
} {
  if (forceTheme) {
    return {
      themeId: resolveThemeIdForAgeOrFamily(ageGroup, forceTheme),
      themeFamilyOverride: forceTheme,
      isManuallySelected: false,
    };
  }

  const storedThemeId = getStoredThemeId();
  const storedThemeFamily = getStoredThemeOverride();

  if (storedThemeId && storedThemeFamily) {
    return {
      themeId: storedThemeId,
      themeFamilyOverride: storedThemeFamily,
      isManuallySelected: false,
    };
  }

  if (storedThemeId) {
    return {
      themeId: storedThemeId,
      themeFamilyOverride: null,
      isManuallySelected: true,
    };
  }

  if (storedThemeFamily) {
    return {
      themeId: resolveThemeIdForAgeOrFamily(ageGroup, storedThemeFamily),
      themeFamilyOverride: storedThemeFamily,
      isManuallySelected: false,
    };
  }

  return {
    themeId: getThemeForAgeBand(ageGroup).id,
    themeFamilyOverride: null,
    isManuallySelected: false,
  };
}

function applyThemeToRoot(themeFamily: ThemeFamily, themeId: KidThemeId, activeTheme: ThemeConfig): void {
  if (typeof document === 'undefined') {
    return;
  }

  const root = document.documentElement;
  THEME_CLASS_NAMES.forEach((className) => root.classList.remove(`theme-${className}`));
  root.classList.add(`theme-${themeFamily}`);
  root.setAttribute('data-kid-theme', themeId);

  const cssVariables = generateThemeCSSVariables(activeTheme);
  Object.entries(cssVariables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

// eslint-disable-next-line max-lines-per-function
export function ThemeProvider({ children, initialAgeGroup = AGE_BANDS.EARLY_EXPLORERS, forceTheme }: ThemeProviderProps) {
  const initialAgeGroupValue = getStoredAgeGroup() ?? initialAgeGroup;
  const initialThemeState = resolveInitialThemeState(initialAgeGroupValue, forceTheme);

  const [ageGroup, setAgeGroupState] = useState<AgeGroup>(initialAgeGroupValue);
  const [themeId, setThemeIdState] = useState<KidThemeId>(initialThemeState.themeId);
  const [themeFamilyOverride, setThemeFamilyOverride] = useState<ThemeFamily | null>(initialThemeState.themeFamilyOverride);
  const [isManuallySelected, setIsManuallySelected] = useState<boolean>(initialThemeState.isManuallySelected);
  const [switcherSuppressors, setSwitcherSuppressors] = useState<number>(0);

  const incrementSwitcherSuppression = useCallback(() => {
    setSwitcherSuppressors((count) => count + 1);
  }, []);

  const decrementSwitcherSuppression = useCallback(() => {
    setSwitcherSuppressors((count) => Math.max(0, count - 1));
  }, []);

  const ageDefaultTheme = useMemo(() => getThemeForAgeBand(ageGroup), [ageGroup]);
  const activeTheme = useMemo(() => THEMES[themeId] ?? ageDefaultTheme, [ageDefaultTheme, themeId]);
  const themeFamily = useMemo<ThemeFamily>(() => themeFamilyOverride ?? getThemeFamily(activeTheme.id), [activeTheme.id, themeFamilyOverride]);
  const theme = themeFamily;
  const themeClass = `theme-${themeFamily}`;
  const isOverridden = themeFamilyOverride !== null || isManuallySelected || themeId !== ageDefaultTheme.id;

  const setAgeGroup = useCallback((newAgeGroup: AgeGroup) => {
	setAgeGroupState(newAgeGroup);
	setStoredAgeGroup(newAgeGroup);
  }, []);

  const setThemeId = useCallback((newThemeId: KidThemeId) => {
    setThemeIdState(newThemeId);
    setThemeFamilyOverride(null);
    setIsManuallySelected(true);
    setStoredThemeId(newThemeId);
    setStoredThemeOverride(null);
  }, []);

  const resetThemeToAgeDefault = useCallback(() => {
    const ageDefaultThemeId = getThemeForAgeBand(ageGroup).id;
    setThemeIdState(ageDefaultThemeId);
    setThemeFamilyOverride(null);
    setIsManuallySelected(false);
    setStoredThemeId(ageDefaultThemeId);
    setStoredThemeOverride(null);
  }, [ageGroup]);

  const overrideTheme = useCallback((newTheme: ThemeName | null) => {
    if (newTheme === null) {
      resetThemeToAgeDefault();
      return;
    }

    setThemeFamilyOverride(newTheme);
    setIsManuallySelected(false);
    const nextThemeId = resolveThemeIdForAgeOrFamily(ageGroup, newTheme);
    setThemeIdState(nextThemeId);
    setStoredThemeId(nextThemeId);
    setStoredThemeOverride(newTheme);
  }, [ageGroup, resetThemeToAgeDefault]);

  const getThemeValue = useCallback(<T,>(islandValue: T, cyberValue: T, academicValue?: T): T => {
    if (themeFamily === 'academic' && academicValue !== undefined) return academicValue;
    return themeFamily === 'island' ? islandValue : cyberValue;
  }, [themeFamily]);

  useEffect(() => {
    if (isManuallySelected) {
      return;
    }

    const nextThemeId = resolveThemeIdForAgeOrFamily(ageGroup, themeFamilyOverride);
    if (nextThemeId !== themeId) {
      setThemeIdState(nextThemeId);
      setStoredThemeId(nextThemeId);
    }
  }, [ageGroup, isManuallySelected, themeFamilyOverride, themeId]);

  useEffect(() => {
    setStoredThemeId(themeId);
    if (themeFamilyOverride !== null) {
      setStoredThemeOverride(themeFamilyOverride);
    }
    applyThemeToRoot(themeFamily, themeId, activeTheme);
  }, [activeTheme, themeFamily, themeFamilyOverride, themeId]);

  const value: ThemeContextValue = useMemo(() => ({
    ageGroup,
    theme,
    themeClass,
  themeId,
  activeTheme,
  themeFamily,
    setAgeGroup,
    overrideTheme,
  setThemeId,
  resetThemeToAgeDefault,
    isOverridden,
    getThemeValue,
    availableThemes: AVAILABLE_THEMES,
    ageExperience: getAgeExperience(ageGroup),
    isFloatingSwitcherSuppressed: switcherSuppressors > 0,
    incrementSwitcherSuppression,
    decrementSwitcherSuppression,
  }), [ageGroup, theme, themeClass, themeId, activeTheme, themeFamily, setAgeGroup, overrideTheme, setThemeId, resetThemeToAgeDefault, isOverridden, getThemeValue, switcherSuppressors, incrementSwitcherSuppression, decrementSwitcherSuppression]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
}

/**
 * Hides the global floating theme switcher while `active` is true (e.g. during
 * gameplay/sessions) so it never overlaps game controls. Ref-counted, so
 * multiple concurrent callers are handled safely.
 */
export function useHideFloatingThemeSwitcher(active: boolean = true): void {
  const { incrementSwitcherSuppression, decrementSwitcherSuppression } = useTheme();

  useEffect(() => {
    if (!active) return;
    incrementSwitcherSuppression();
    return () => decrementSwitcherSuppression();
  }, [active, incrementSwitcherSuppression, decrementSwitcherSuppression]);
}


export { AGE_BANDS, AGE_BAND_ORDER };
