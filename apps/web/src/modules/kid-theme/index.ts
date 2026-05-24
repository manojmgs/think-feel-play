/**
 * Kid Theme Module — central export surface for theme-related functionality.
 *
 * Purpose:
 * - Centralize theme provider, switchers, configs and CSS so other parts of the
 *   app import from a single stable module path: `@/modules/kid-theme`.
 * - Keep implementation in `contexts/` and `components/` while providing a
 *   clear module boundary for future refactors (ability to move to a package).
 */

// Kid Theme module barrel — central export surface
export * from './ThemeContext';
export { THEME_NAMES, THEMES, getThemeForAgeBand, getTheme, getAllThemes, getAppropriateThemesForAge, generateThemeCSSVariables, getThemeFamily, type ThemeConfig, type ThemeName as ThemeId } from './kidThemes';
export { ThemeSwitcherFloat } from './ThemeSwitcherFloat';
export { ThemeSwitcher } from './ThemeSwitcher';

// Side-effect import for CSS
import './kidThemes.css';

// Note: Implementations are now contained within this module folder. The
// barrel exposes the stable public API for consumers across the app.

