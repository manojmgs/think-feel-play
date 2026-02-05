export const APP_CONFIG = {
  DEMO_MODE: false,
  DEMO_ROUTE: '/app-demo',
  MAX_GUEST_PROFILES: 1,
  DEMO_VERIFIED_KEY: 'pequemente_demo_verified',
  DEMO_POLICY_ACCEPTED_KEY: 'pequemente_demo_policy_accepted',
  DEMO_METADATA_KEY: 'pequemente_demo_metadata',
  GUEST_PROFILE_KEY: 'pequemente_guest_profile',
  GUEST_DAILY_LIMIT_SECONDS: 30 * 60, // 30 minutes
};

export const AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
export type AgeBand = typeof AGE_BANDS[number];

export const GAME_MODES = {
  'think-feel': 'Think & Feel',
  'logic-detectives': 'Logic Detectives',
  'language-games': 'Language Games',
  'spanish-sudoku': 'Spanish Sudoku',
} as const;

export const DEFAULT_LANGUAGES = ['en', 'es', 'hi'] as const;

export const PRIORITY_WEIGHTS = {
  teacher: 100,
  parent: 90,
  system_never_seen: 80,
  system_least_recent: 50,
} as const;

export const ALLOWED_CATEGORIES = Object.keys(GAME_MODES);

// Telemetry configuration
export const TELEMETRY = {
  storeInMariaDB: true, // initial approach; can be changed later
  retentionDays: 365,
};

// Demo / feature toggles
export const FEATURES = {
  enableAutoTranslate: true,
  autoTranslateLanguages: DEFAULT_LANGUAGES,
  enableDemoMode: false,
};

export const APP_CONFIG_EXT = {
  AGE_BANDS,
  GAME_MODES,
  DEFAULT_LANGUAGES,
  PRIORITY_WEIGHTS,
  ALLOWED_CATEGORIES,
  TELEMETRY,
  FEATURES,
};

export default {
  ...APP_CONFIG,
  ...APP_CONFIG_EXT,
};
