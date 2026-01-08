import { storageService } from './storageService';
import { PlayerProfile, GameSession } from '@/hooks/usePlayerProfile';

const STORAGE_KEY = 'thinkfeel_profiles';
const SESSIONS_KEY = 'thinkfeel_sessions';
const DEVICE_KEY = 'thinkfeel_device_id';

export const playerRepository = {
  getProfiles: (): PlayerProfile[] => {
    return storageService.getItem<PlayerProfile[]>(STORAGE_KEY) || [];
  },

  saveProfiles: (profiles: PlayerProfile[]): void => {
    storageService.setItem(STORAGE_KEY, profiles);
  },

  getSessions: (): GameSession[] => {
    return storageService.getItem<GameSession[]>(SESSIONS_KEY) || [];
  },

  saveSessions: (sessions: GameSession[]): void => {
    storageService.setItem(SESSIONS_KEY, sessions);
  },

  getDeviceId: (): string | null => {
    // Device ID is a simple string, not JSON
    return localStorage.getItem(DEVICE_KEY);
  },

  setDeviceId: (deviceId: string): void => {
    localStorage.setItem(DEVICE_KEY, deviceId);
  }
};

