import { storageService } from '@/services/storage/storageService';
import type { HoraPersistedState, HoraUiLanguage } from '../types/core';
import { createDefaultHoraState, migrateHoraState } from './migration';

const STORAGE_PREFIX = 'hora_espanola_v1';
const writeTimers = new Map<string, number>();

function getStorageKey(profileId: string): string {
  return `${STORAGE_PREFIX}:${profileId}`;
}

export function loadHoraState(profileId: string, fallbackLanguage: HoraUiLanguage = 'en'): HoraPersistedState {
  const key = getStorageKey(profileId);
  const raw = storageService.getItem<unknown>(key);
  return migrateHoraState(raw, fallbackLanguage);
}

export function saveHoraState(profileId: string, state: HoraPersistedState): void {
  const key = getStorageKey(profileId);
  storageService.setItem(key, state);
}

export function saveHoraStateDebounced(profileId: string, state: HoraPersistedState, delayMs: number = 250): void {
  const key = getStorageKey(profileId);
  const existingTimer = writeTimers.get(key);
  if (existingTimer) {
    window.clearTimeout(existingTimer);
  }

  const nextTimer = window.setTimeout(() => {
    storageService.setItem(key, state);
    writeTimers.delete(key);
  }, delayMs);

  writeTimers.set(key, nextTimer);
}

export function resetHoraState(profileId: string, fallbackLanguage: HoraUiLanguage = 'en'): HoraPersistedState {
  const fresh = createDefaultHoraState(fallbackLanguage);
  saveHoraState(profileId, fresh);
  return fresh;
}

