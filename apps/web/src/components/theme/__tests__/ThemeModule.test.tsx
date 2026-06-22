import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { ThemeProvider, ThemeSwitcherFloat, AGE_BANDS, THEME_NAMES, useTheme, type ThemeContextValue } from '../../../modules/kid-theme';
import { getAgeExperience } from '../../../modules/kid-theme/ageExperience';

const themeStorage = new Map<string, string>();

vi.mock('@/components/game/_platform/infra/BrowserLocalStorageAdapter', () => ({
  browserStorage: {
    getItem: (key: string) => themeStorage.get(key) ?? null,
    setItem: (key: string, value: string) => {
      themeStorage.set(key, value);
    },
    removeItem: (key: string) => {
      themeStorage.delete(key);
    },
    clear: () => {
      themeStorage.clear();
    },
  },
}));

let capturedTheme: ThemeContextValue | null = null;

function CaptureThemeApi() {
  capturedTheme = useTheme();
  return null;
}

function resetThemeTestState() {
  capturedTheme = null;
  themeStorage.clear();
  document.documentElement.className = '';
  document.documentElement.removeAttribute('data-kid-theme');
  document.documentElement.removeAttribute('style');
  browserStorage.removeItem('pequemente_kid_theme');
  browserStorage.removeItem('pequemente_theme_override');
  browserStorage.removeItem('pequemente_age_group');
}

describe('Kid Theme integration', () => {
  beforeEach(resetThemeTestState);

  it('ThemeProvider applies age default theme to document', () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.EARLY_EXPLORERS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    expect(capturedTheme?.theme).toBe('island');
    expect(capturedTheme?.themeId).toBe(THEME_NAMES.ADVENTURE_ISLAND);
    expect(capturedTheme?.activeTheme.id).toBe(THEME_NAMES.ADVENTURE_ISLAND);
    expect(capturedTheme?.themeClass).toBe('theme-island');
    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.ADVENTURE_ISLAND);
    expect(document.documentElement.className).toContain('theme-island');
    expect(document.documentElement.style.getPropertyValue('--theme-primary')).toBe('#4CAF50');
  });
});

// eslint-disable-next-line max-lines-per-function
describe('ThemeProvider persistence and reset', () => {
  it('ThemeProvider persists the selected kid theme id and updates root DOM state', () => {
    render(
      <ThemeProvider>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    act(() => {
      capturedTheme?.setThemeId(THEME_NAMES.SPACE_QUEST);
    });

    expect(browserStorage.getItem('pequemente_kid_theme')).toBe(THEME_NAMES.SPACE_QUEST);
    expect(browserStorage.getItem('pequemente_theme_override')).toBeNull();
    expect(capturedTheme?.themeId).toBe(THEME_NAMES.SPACE_QUEST);
    expect(capturedTheme?.theme).toBe('cyber');
    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.SPACE_QUEST);
    expect(document.documentElement.className).toContain('theme-cyber');
  });

  it('resetThemeToAgeDefault returns to the age based theme', () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TEENS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    act(() => {
      capturedTheme?.setThemeId(THEME_NAMES.SPACE_QUEST);
    });
    expect(browserStorage.getItem('pequemente_kid_theme')).toBe(THEME_NAMES.SPACE_QUEST);

    act(() => {
      capturedTheme?.resetThemeToAgeDefault();
    });

    expect(capturedTheme?.themeId).toBe(THEME_NAMES.CYBER_CORE);
    expect(capturedTheme?.activeTheme.id).toBe(THEME_NAMES.CYBER_CORE);
    expect(browserStorage.getItem('pequemente_kid_theme')).toBe(THEME_NAMES.CYBER_CORE);
    expect(browserStorage.getItem('pequemente_theme_override')).toBeNull();
    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.CYBER_CORE);
    expect(document.documentElement.className).toContain('theme-cyber');
  });
});

// eslint-disable-next-line max-lines-per-function
describe('ThemeProvider legacy compatibility', () => {
  it('overrideTheme("academic") persists compatibility family override and survives remount', async () => {
    const firstRender = render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TINY_EXPLORERS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    act(() => {
      capturedTheme?.overrideTheme('academic');
    });
    await waitFor(() => {
      expect(capturedTheme?.theme).toBe('academic');
      expect(capturedTheme?.themeId).toBe(THEME_NAMES.CANDY_LAND);
      expect(capturedTheme?.activeTheme.id).toBe(THEME_NAMES.CANDY_LAND);
    });

    expect(browserStorage.getItem('pequemente_theme_override')).toBe('academic');
    expect(browserStorage.getItem('pequemente_kid_theme')).toBe(THEME_NAMES.CANDY_LAND);
    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.CANDY_LAND);
    expect(document.documentElement.className).toContain('theme-academic');

    // Remount to confirm both persisted keys are restored together.
    firstRender.unmount();
    capturedTheme = null;
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-kid-theme');
    document.documentElement.removeAttribute('style');

    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TINY_EXPLORERS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(capturedTheme?.theme).toBe('academic');
      expect(capturedTheme?.themeId).toBe(THEME_NAMES.CANDY_LAND);
      expect(capturedTheme?.activeTheme.id).toBe(THEME_NAMES.CANDY_LAND);
    });
    expect(document.documentElement.className).toContain('theme-academic');
    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.CANDY_LAND);
  });
});

// eslint-disable-next-line max-lines-per-function
describe('ThemeProvider family resolution', () => {
  it('resolves cyber override to the nearest cyber theme for younger ages', async () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TINY_EXPLORERS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    act(() => {
      capturedTheme?.overrideTheme('cyber');
    });

    await waitFor(() => {
      expect(capturedTheme?.theme).toBe('cyber');
      expect(capturedTheme?.themeId).toBe(THEME_NAMES.SPACE_QUEST);
      expect(capturedTheme?.activeTheme.id).toBe(THEME_NAMES.SPACE_QUEST);
    });

    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.SPACE_QUEST);
    expect(document.documentElement.className).toContain('theme-cyber');
  });

  it('resolves island override to the nearest island theme for older ages', async () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TEENS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    act(() => {
      capturedTheme?.overrideTheme('island');
    });

    await waitFor(() => {
      expect(capturedTheme?.theme).toBe('island');
      expect(capturedTheme?.themeId).toBe(THEME_NAMES.ADVENTURE_ISLAND);
      expect(capturedTheme?.activeTheme.id).toBe(THEME_NAMES.ADVENTURE_ISLAND);
    });

    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.ADVENTURE_ISLAND);
    expect(document.documentElement.className).toContain('theme-island');
  });
});

// eslint-disable-next-line max-lines-per-function
describe('ThemeSwitcherFloat integration', () => {
  it('ThemeSwitcherFloat opens and selects a theme through context', () => {
    render(
      <ThemeProvider>
        <ThemeSwitcherFloat position="bottom-left" />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /Change theme/i });
    expect(button).not.toBeNull();

    fireEvent.click(button);
    // Default provider uses EARLY_EXPLORERS so title should match ageExperience
    expect(screen.getByText(/Choose Your Adventure/i)).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Space Quest/i }));

    expect(browserStorage.getItem('pequemente_kid_theme')).toBe(THEME_NAMES.SPACE_QUEST);
    expect(document.documentElement.getAttribute('data-kid-theme')).toBe(THEME_NAMES.SPACE_QUEST);
  });

  it('uses Tiny Explorers copy when ageGroup is 3-5', () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TINY_EXPLORERS}>
        <ThemeSwitcherFloat />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /Change theme/i });
    fireEvent.click(button);
    expect(screen.getByText(/Pick Your Play World/i)).not.toBeNull();
  });

  it('uses Teens copy when ageGroup is 14-17', () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TEENS}>
        <ThemeSwitcherFloat />
      </ThemeProvider>
    );

    const button = screen.getByRole('button', { name: /Change theme/i });
    fireEvent.click(button);
    expect(screen.getByText(/Choose Your Focus Mode/i)).not.toBeNull();
  });
});

describe('Age experience exposure', () => {
  it('useTheme exposes ageExperience matching getAgeExperience', () => {
    render(
      <ThemeProvider initialAgeGroup={AGE_BANDS.TINY_EXPLORERS}>
        <CaptureThemeApi />
      </ThemeProvider>
    );

    expect(capturedTheme).not.toBeNull();
    const expected = getAgeExperience(capturedTheme!.ageGroup);
    expect(capturedTheme!.ageExperience).toEqual(expected);
  });
});


