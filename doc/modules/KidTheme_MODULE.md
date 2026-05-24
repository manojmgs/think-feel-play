# Kid Theme Module — Architecture & Integration

Status: Draft

Owner: Platform UX / Frontend

Purpose
-------
This module centralizes all kid-facing theme assets and components used by the
web app. It provides a single import surface for theme primitives, the theme
provider, and the floating/theme switcher UI. The goal is to simplify
consumption across the app, reduce import scatter, and make it easier to
eventually extract theme functionality into a standalone package.

Design Goals
------------
- Single canonical import path: `@/modules/kid-theme`.
- Preserve current implementation while enforcing separation-of-concerns.
- Respect pedagogy and accessibility constraints: age-aware theme selection,
  high-contrast options, TTS-friendly color palettes, and no content hardcoding
  in styles.
- Minimal runtime overhead: module re-exports original implementations to
  avoid duplication during the initial refactor.

Public API (exports)
---------------------
- `ThemeProvider` — React provider that wraps the theme context. Accepts
  `initialAgeGroup` prop (keeps existing behaviour).
- `ThemeSwitcherFloat` — floating picker used on all pages.
- `ThemeSwitcher` — smaller UI variant used inside settings screens.
- Theme constants and helper functions re-exported from `@/config/kidThemes`.

Files (current)
----------------
- `apps/web/src/modules/kid-theme/index.ts` — module entry (re-exports + css)
- `apps/web/src/contexts/ThemeContext.tsx` — (existing) provider implementation
- `apps/web/src/components/theme/ThemeSwitcherFloat.tsx` — (existing) floating UI
- `apps/web/src/components/ui/ThemeSwitcher.tsx` — small switcher UI
- `apps/web/src/config/kidThemes.ts` — theme definitions & helpers
- `apps/web/src/styles/kidThemes.css` — CSS variables and L1 primitives

Integration Steps
-----------------
1. Import from the module instead of individual files, e.g.:

   ```ts
   import { ThemeProvider, ThemeSwitcherFloat } from "@/modules/kid-theme";
   ```

2. Ensure `@/modules/kid-theme` is imported once (side-effect) early in app
   bootstrap so the CSS variables are available.

3. Keep using `AGE_BANDS` from `@/config/ageBands` — the theme module should not
   own age band logic. Theme helpers may map age bands to theme keys.

Pedagogy & Accessibility Notes
------------------------------
- Age-aware theme selection: map age bands to recommended theme palettes. See
  `@/config/kidThemes` for the mapping rules. Theme choices should never
  interfere with TTS auto-play rules or content presentation order.
- Contrast: run WCAG contrast checks on all palettes. Provide `highContrast`
  variants for low-vision users and a global setting toggle.
- Avoid using color alone to convey meaning; use shape/icons + text labels.

Testing Checklist
-----------------
- [ ] Smoke: App renders and ThemeProvider applies CSS variables.
- [ ] Floating switcher visible on landing pages and persists selection.
- [ ] Age mapping: for each age band (3-5, 5-7, 8+), verify the suggested
      theme class is applied and TTS auto-play rules remain respected.
- [ ] Accessibility: tab/keyboard interactions work for the switcher.
- [ ] Visual regression: run storybook/screenshots for each theme variant.

Future Work
-----------
- Move `ThemeContext` implementation into this module to make it self-contained.
- Publish `@pequemente/theme` as an internal package for reuse across apps.
- Expose design tokens and theme palette preview tool for content teams.

Change Log
----------
2026-05-20 — Initial module index created to centralize exports and CSS.

