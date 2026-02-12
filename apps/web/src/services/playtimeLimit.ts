import { APP_CONFIG } from '@/config/appConfig';

function makeKey(profileId: string, date: string) {
  return `playtime:${profileId}:${date}`;
}

function todayKey(profileId: string) {
  const d = new Date();
  const key = d.toISOString().slice(0, 10); // YYYY-MM-DD
  return makeKey(profileId, key);
}

export function remainingSeconds(profileId: string): number {
  const key = todayKey(profileId);
  const v = localStorage.getItem(key);
  if (!v) return APP_CONFIG.GUEST_DAILY_LIMIT_SECONDS;
  const seconds = parseInt(v, 10) || 0;
  return Math.max(0, APP_CONFIG.GUEST_DAILY_LIMIT_SECONDS - seconds);
}

export function recordSeconds(profileId: string, seconds: number) {
  const key = todayKey(profileId);
  const v = localStorage.getItem(key);
  const prev = v ? parseInt(v, 10) || 0 : 0;
  localStorage.setItem(key, String(prev + seconds));
}

export function canStartSession(profileId: string): boolean {
  return remainingSeconds(profileId) > 0;
}

export function resetPlaytime(profileId: string) {
  const d = new Date();
  const key = makeKey(profileId, d.toISOString().slice(0, 10));
  localStorage.removeItem(key);
}

export function clearAllPlaytimeForProfile(profileId: string) {
  // naive cleanup for all dates in localStorage (walk keys)
  Object.keys(localStorage).forEach((k) => {
    if (k.startsWith(`playtime:${profileId}:`)) localStorage.removeItem(k);
  });
}
