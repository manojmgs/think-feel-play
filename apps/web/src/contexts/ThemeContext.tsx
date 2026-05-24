// Legacy contexts/ThemeContext was moved into the canonical kid-theme module.
// Keep a thin re-export here for backward compatibility so existing imports
// continue to resolve while we migrate consumers to `@/modules/kid-theme`.

export * from '@/modules/kid-theme/ThemeContext';
