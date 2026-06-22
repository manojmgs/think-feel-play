/**
 * Theme-aware style maps for the parent setup step (pure).
 */

export interface ParentSetupTheme {
  isDark: boolean;
  sections: {
    email: string;
    screenTime: string;
    filters: string;
    optional: string;
  };
  text: {
    sectionTitle: string;
    sectionDesc: string;
    label: string;
    hint: string;
  };
}

export function getParentSetupTheme(isDark: boolean): ParentSetupTheme {
  return {
    isDark,
    sections: {
      email: isDark
        ? 'bg-blue-900/30 border-blue-500/50'
        : 'bg-gradient-to-r from-blue-50 to-sky-50 border-blue-200',
      screenTime: isDark
        ? 'bg-amber-900/30 border-amber-500/50'
        : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200',
      filters: isDark
        ? 'bg-green-900/30 border-green-500/50'
        : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200',
      optional: isDark
        ? 'bg-gray-800/50 border-gray-600'
        : 'bg-gray-50 border-gray-200',
    },
    text: {
      sectionTitle: isDark ? 'text-white' : 'text-gray-800',
      sectionDesc: isDark ? 'text-gray-300' : 'text-gray-600',
      label: isDark ? 'text-white' : 'text-gray-700',
      hint: isDark ? 'text-gray-400' : 'text-gray-500',
    },
  };
}
