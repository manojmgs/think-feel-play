import type { HoraLevel, HoraPersistedState, HoraUiLanguage } from '../types/core';

export const HORA_STORAGE_VERSION = 2;

const VALID_LANGS = new Set<string>(['en', 'es', 'fr', 'hi', 'ar', 'de']);
function toValidLang(raw: unknown, fallback: HoraUiLanguage): HoraUiLanguage {
  return typeof raw === 'string' && VALID_LANGS.has(raw) ? (raw as HoraUiLanguage) : fallback;
}

export function createDefaultHoraState(uiLang: HoraUiLanguage = 'en'): HoraPersistedState {
  return {
    version: HORA_STORAGE_VERSION,
    profile: {
      mode: 'auto',
      uiLang,
      currentLevel: 1,
    },
    mastery: {},
    attempts: [],
    settings: {
      highContrast: false,
      reducedMotion: false,
      audioEnabled: true,
    },
  };
}

function toValidLevel(raw: unknown): HoraLevel {
  const n = Number(raw);
  if (Number.isInteger(n) && n >= 0 && n <= 9) return n as HoraLevel;
  return 1;
}

export function migrateHoraState(raw: unknown, fallbackLanguage: HoraUiLanguage = 'en'): HoraPersistedState {
  if (!raw || typeof raw !== 'object') {
    return createDefaultHoraState(fallbackLanguage);
  }

  const data = raw as Partial<HoraPersistedState> & { version?: number };
  const base = createDefaultHoraState(fallbackLanguage);

  // v1 migration: adds toValidLevel to currentLevel + bumps version to 2
  if (!data.version || data.version < 2) {
    return {
      ...base,
      profile: {
        ...base.profile,
        ...(data.profile ?? {}),
        currentLevel: toValidLevel(data.profile?.currentLevel),
        uiLang: toValidLang(data.profile?.uiLang, fallbackLanguage),
      },
      attempts: Array.isArray(data.attempts) ? data.attempts : [],
      mastery: data.mastery ?? {},
      settings: {
        ...base.settings,
        ...(data.settings ?? {}),
      },
      version: HORA_STORAGE_VERSION,
    };
  }

  // Already v2+
  return {
    ...base,
    ...data,
    version: HORA_STORAGE_VERSION,
    profile: {
      ...base.profile,
      ...(data.profile ?? {}),
      currentLevel: toValidLevel(data.profile?.currentLevel),
      uiLang: toValidLang(data.profile?.uiLang, fallbackLanguage),
    },
    attempts: Array.isArray(data.attempts) ? data.attempts : [],
    mastery: data.mastery ?? {},
    settings: {
      ...base.settings,
      ...(data.settings ?? {}),
    },
  };
}
