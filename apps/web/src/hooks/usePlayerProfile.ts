import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { playerRepository } from '@/services/storage/playerRepository';
import { ApiClient } from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import { auth } from '@/config/firebase';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';
import { useFtueCompletion } from '@/hooks/useFtueCompletion';

// Refine PlayerProfile interface to ensure alignment with backend data
export interface PlayerProfile {
  id: string; // Unique identifier for the profile
  name: string; // Name of the player
  avatar: string; // Avatar emoji or URL
  createdAt: string; // ISO string for creation date
  deviceId: string; // Device ID associated with the profile
  serverId?: string; // Optional server-side ID
  synced?: boolean; // Whether the profile is synced to the server
  age?: number; // Optional: child's age (3-17)
}

// Refine GameSession interface to ensure alignment with backend data
export interface GameSession {
  id: string; // Unique identifier for the session
  playerId: string; // ID of the player associated with the session
  playerName: string; // Name of the player
  date: string; // ISO string for session date
  difficulty: 'easy' | 'medium' | 'hard'; // Difficulty level of the session
  score: number; // Total score achieved
  correctAnswers: number; // Number of correct answers
  totalQuestions: number; // Total number of questions
  skills: {
    emotion: number; // Skill score for emotion
    logic: number; // Skill score for logic
    empathy: number; // Skill score for empathy
    'problem-solving': number; // Skill score for problem-solving
  };
  skillTotals: {
    emotion: number; // Total skill points for emotion
    logic: number; // Total skill points for logic
    empathy: number; // Total skill points for empathy
    'problem-solving': number; // Total skill points for problem-solving
  };
}

// Generate a unique device ID
const generateDeviceId = (): string => {
  const nav = window.navigator;
  const screen = window.screen;
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  
  // Create a fingerprint from available browser info
  const fingerprint = [
    nav.userAgent,
    nav.language,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
  ].join('|');
  
  // Simple hash
  let hash = 0;
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  
  return `device_${Math.abs(hash).toString(36)}_${timestamp}_${random}`;
};

// Get or create device ID
const getDeviceId = (): string => {
  let deviceId = playerRepository.getDeviceId();
  if (!deviceId) {
    deviceId = generateDeviceId();
    playerRepository.setDeviceId(deviceId);
  }
  return deviceId;
};

// Helper to validate and cast raw objects to GameSession
export function toGameSession(obj: unknown): GameSession {
  const o = (obj ?? {}) as Record<string, unknown>;
  return {
    id: String(o.id ?? ''),
    playerId: String(o.playerId ?? (o as Record<string, unknown>).profile_id ?? ''),
    playerName: typeof o.playerName === 'string' ? o.playerName : '',
    date:
      typeof o.date === 'string'
        ? o.date
        : (o as Record<string, unknown>).started_at
          ? new Date(String((o as Record<string, unknown>).started_at)).toISOString()
          : new Date().toISOString(),
    difficulty: (o.difficulty as GameSession['difficulty']) || 'easy',
    score:
      typeof o.score === 'number'
        ? o.score
        : (o as Record<string, unknown>).correct_answers && (o as Record<string, unknown>).total_questions
          ? Math.round((Number((o as Record<string, unknown>).correct_answers) / Number((o as Record<string, unknown>).total_questions)) * 100)
          : 0,
    correctAnswers:
      typeof o.correctAnswers === 'number'
        ? o.correctAnswers
        : Number((o as Record<string, unknown>).correct_answers ?? 0),
    totalQuestions:
      typeof o.totalQuestions === 'number'
        ? o.totalQuestions
        : Number((o as Record<string, unknown>).total_questions ?? 0),
    skills:
      (o.skills as GameSession['skills']) || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
    skillTotals:
      (o.skillTotals as GameSession['skillTotals']) || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
  };
}

// Helper to validate and cast raw objects to PlayerProfile
export function toPlayerProfile(obj: unknown): PlayerProfile {
  const o = (obj ?? {}) as Record<string, unknown>;
  return {
    id: String(o.id ?? ''),
    name: typeof o.name === 'string' ? o.name : 'Child',
    avatar: typeof o.avatar === 'string' ? o.avatar : '🦁',
    createdAt:
      typeof o.createdAt === 'string'
        ? o.createdAt
        : o.created_at
          ? new Date(String(o.created_at)).toISOString()
          : new Date().toISOString(),
    deviceId: typeof o.deviceId === 'string' ? o.deviceId : getDeviceId(),
    serverId: o.serverId ? String(o.serverId) : undefined,
    synced: typeof o.synced === 'boolean' ? o.synced : false,
    age: typeof o.age === 'number' ? o.age : (typeof o.age === 'string' && !isNaN(Number(o.age)) ? Number(o.age) : undefined),
  };
}

// New: inverse helper to serialize PlayerProfile for storage
export function fromPlayerProfile(p: PlayerProfile | Record<string, unknown>) {
  // Accept either PlayerProfile or raw record
  const obj = (p ?? {}) as Record<string, unknown>;
  return {
    id: String(obj.id ?? ''),
    name: typeof obj.name === 'string' ? obj.name : 'Child',
    avatar: typeof obj.avatar === 'string' ? obj.avatar : '🦁',
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : new Date().toISOString(),
    deviceId: typeof obj.deviceId === 'string' ? obj.deviceId : getDeviceId(),
    serverId: obj.serverId ? String(obj.serverId) : undefined,
    synced: typeof obj.synced === 'boolean' ? obj.synced : false,
    age: typeof obj.age === 'number' ? obj.age : (typeof obj.age === 'string' && !isNaN(Number(obj.age)) ? Number(obj.age) : undefined),
  } satisfies PlayerProfile;
}

export const usePlayerProfile = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<PlayerProfile | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');

  const { hydrated: ftueCompletionHydrated, isCompleted: ftueIsCompleted } = useFtueCompletion();

  // Hydration gate: when authenticated, we must attempt a backend profile fetch
  // before deciding FTUE is required. This avoids false redirects after localStorage is cleared.
  const [profilesHydrated, setProfilesHydrated] = useState<boolean>(false);
  const [profilesHydrationStatus, setProfilesHydrationStatus] = useState<'ok' | 'error'>('ok');

  // Throttle backend calls to avoid 429 storms (dev strict-mode, auth refresh, double mounts)
  const backendProfilesFetchInFlightRef = useRef(false);
  const lastBackendProfilesFetchAtRef = useRef<number>(0);
  const backendProfilesSyncInFlightRef = useRef(false);
  const lastBackendProfilesSyncAtRef = useRef<number>(0);
  const BACKEND_CALL_COOLDOWN_MS = 10_000;

  // Available avatar choices for profile creation UI.
  // Keep stable to avoid React re-renders and to match existing UI expectations.
  const avatars = useMemo(() => ['🦁', '🦊', '🐻', '🐰', '🐼', '🐨', '🦄', '🐯', '🐸', '🐵'], []);

  // ---------------------------------------------------------------------------
  // Deterministic identity + dedupe (single source of truth)
  // serverId is canonical identity when present.
  // ---------------------------------------------------------------------------
  const getProfileIdentityKey = useCallback((p: PlayerProfile): string => {
    const serverId = p.serverId ? String(p.serverId) : null;
    if (serverId && serverId.length > 0) return `server:${serverId}`;

    const idStr = String(p.id);
    // Some server profiles come down with id="123" and no serverId.
    if (/^\d+$/.test(idStr)) return `server:${idStr}`;

    return `local:${idStr}`;
  }, []);

  const dedupeProfiles = useCallback((input: PlayerProfile[]): PlayerProfile[] => {
    const map = new Map<string, PlayerProfile>();

    for (const raw of input) {
      const p = toPlayerProfile(raw);
      const key = getProfileIdentityKey(p);
      const existing = map.get(key);
      if (!existing) {
        map.set(key, p);
        continue;
      }

      const existingHasServer = !!(existing.serverId && String(existing.serverId).length > 0) || /^\d+$/.test(String(existing.id));
      const pHasServer = !!(p.serverId && String(p.serverId).length > 0) || /^\d+$/.test(String(p.id));

      // Prefer server-backed over local temp.
      if (pHasServer && !existingHasServer) {
        map.set(key, { ...existing, ...p, synced: true, serverId: p.serverId || existing.serverId });
        continue;
      }

      // Prefer synced.
      if (p.synced && !existing.synced) {
        map.set(key, { ...existing, ...p });
        continue;
      }

      // Prefer newest createdAt.
      const et = Date.parse(existing.createdAt || '') || 0;
      const pt = Date.parse(p.createdAt || '') || 0;
      if (pt > et) map.set(key, { ...existing, ...p });
    }

    const arr = Array.from(map.values());
    arr.sort((a, b) => {
      const aIsServer = getProfileIdentityKey(a).startsWith('server:');
      const bIsServer = getProfileIdentityKey(b).startsWith('server:');
      if (aIsServer !== bIsServer) return aIsServer ? -1 : 1;
      const at = Date.parse(a.createdAt || '') || 0;
      const bt = Date.parse(b.createdAt || '') || 0;
      return at - bt;
    });
    return arr;
  }, [getProfileIdentityKey]);

  const commitProfiles = useCallback((next: PlayerProfile[], opts?: { keepCurrent?: boolean }) => {
    const deduped = dedupeProfiles(next);

    setProfiles(deduped);
    playerRepository.saveProfiles(deduped.map(fromPlayerProfile));
    try { localStorage.setItem('pequemente_profiles', JSON.stringify(deduped)); } catch { /* ignore */ }

    const keepCurrent = opts?.keepCurrent !== false;
    if (keepCurrent) {
      setCurrentProfile((prev) => {
        if (!prev) return deduped[0] ?? null;
        const prevKey = getProfileIdentityKey(prev);
        return deduped.find(p => getProfileIdentityKey(p) === prevKey)
          || deduped.find(p => String(p.id) === String(prev.id))
          || null;
      });
    }

    try {
      const forced = localStorage.getItem('pequemente_current_profile_id');
      if (forced) {
        const forcedMatch = deduped.find(p => String(p.id) === String(forced) || String(p.serverId) === String(forced));
        if (forcedMatch) localStorage.setItem('pequemente_current_profile_id', forcedMatch.id);
      }
    } catch {
      // ignore
    }

    return deduped;
  }, [dedupeProfiles, getProfileIdentityKey]);

  // Reconcile local temp profiles (local_*) with server profiles.
  // If a server profile exists for the same child, collapse local placeholder into the server one.
  const reconcileLocalTempWithServer = useCallback((localList: PlayerProfile[], serverList: PlayerProfile[]) => {
    const normalizeName = (s: string) => (s || '').trim().toLowerCase();

    const fingerprint = (p: PlayerProfile) => {
      const name = normalizeName(p.name);
      const age = typeof p.age === 'number' ? p.age : null;
      const avatar = (p.avatar || '').trim();
      return `${name}|${age ?? ''}|${avatar}`;
    };

    const serverByFp = new Map<string, PlayerProfile>();
    for (const sp of serverList) {
      const fp = fingerprint(sp);
      if (!serverByFp.has(fp)) serverByFp.set(fp, sp);
    }

    const consumedLocalIds = new Set<string>();
    const result: PlayerProfile[] = [];

    // Always prefer server records as the base.
    for (const sp of serverList) {
      const fp = fingerprint(sp);
      const matchLocal = localList.find(lp => String(lp.id).startsWith('local_') && fingerprint(lp) === fp);
      if (matchLocal) {
        consumedLocalIds.add(String(matchLocal.id));
        result.push({
          ...matchLocal,
          ...sp,
          id: String(sp.id),
          serverId: sp.serverId || String(sp.id),
          synced: true,
          createdAt: matchLocal.createdAt || sp.createdAt,
          deviceId: matchLocal.deviceId || sp.deviceId,
        });
      } else {
        result.push(sp);
      }
    }

    // Keep any remaining local profiles that don't have a server match yet.
    for (const lp of localList) {
      if (consumedLocalIds.has(String(lp.id))) continue;
      // If server already contains an identical fingerprint but we didn't match (non-local id), keep server only.
      const fp = fingerprint(lp);
      const serverExists = serverByFp.has(fp);
      if (serverExists && String(lp.id).startsWith('local_')) continue;
      result.push(lp);
    }

    return result;
  }, []);

  // Demo metadata helper (set by GuestDemoFlow)
  const getActiveDemoMetadata = (): { role: 'kid' | 'parent' | 'teacher'; demoEmail?: string; age?: number; localOnly?: boolean } | null => {
    // Demo is only "active" if:
    // 1) demo metadata exists
    // 2) either the current Firebase user is the demo user (email matches demoEmail)
    //    or the session is explicitly marked as local-only demo mode.
    // This prevents demo metadata from leaking into normal logins.
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return null;
      const meta = JSON.parse(raw) as { role?: string; demoEmail?: string; isDemo?: boolean; age?: number; localOnly?: boolean };
      const role = meta?.role;
      if (!(role === 'kid' || role === 'parent' || role === 'teacher')) return null;

      const currentEmail = auth.currentUser?.email || null;
      // BUG FIX (April 2026): sessionStorage is wiped on every page reload.
      // For local-only demos that have completed FTUE, treat `ftue_completed` as proof
      // of an active session so the demo context survives page reloads (e.g. when Firebase is down).
      const ftueDone = (() => {
        try { return localStorage.getItem('pequemente_ftue_completed') === 'true'; } catch { return false; }
      })();
      const localOnlyActive = meta?.localOnly === true && (() => {
        try {
          if (sessionStorage.getItem('pequemente_demo_session_active') === 'true') return true;
          // Fallback: FTUE completion = local demo is an active ongoing session
          return ftueDone;
        } catch {
          return false;
        }
      })();

      if (!meta?.isDemo) return null;

      if (localOnlyActive && !currentEmail) {
        return { role, demoEmail: meta.demoEmail, age: typeof meta.age === 'number' ? meta.age : undefined, localOnly: true };
      }

      if (!meta?.demoEmail || !currentEmail) return null;
      if (currentEmail !== meta.demoEmail) return null;

      return { role, demoEmail: meta.demoEmail, age: typeof meta.age === 'number' ? meta.age : undefined, localOnly: false };
    } catch {
      return null;
    }
  };

  const getActiveDemoRole = (): 'kid' | 'parent' | 'teacher' | null => getActiveDemoMetadata()?.role ?? null;

  const ensureDemoProfile = useCallback(async (role: 'kid' | 'parent' | 'teacher') => {
    // Kid/Teacher demo should always have a playable profile without requiring parent permissions.
    // Parent demo can still use the parent-managed flow; we don't auto-create here.
    if (role === 'parent') {
      return null;
    }

    const demoMeta = getActiveDemoMetadata();
    const demoAge = typeof demoMeta?.age === 'number' ? demoMeta.age : undefined;

    const id = getDeviceId();
    const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);

    // Find an existing demo profile for this device
    const existing = localProfiles.find(p => p.deviceId === id && p.id.startsWith('demo_'));
    if (existing) {
      // Keep as-is (demo profiles are local-first), but sync the demo-selected age when present.
      const updatedExisting = demoAge !== undefined && existing.age !== demoAge
        ? { ...existing, age: demoAge }
        : existing;

      const nextProfiles = updatedExisting === existing
        ? localProfiles
        : localProfiles.map(p => p.id === existing.id ? updatedExisting : p);

      commitProfiles(nextProfiles);
      setCurrentProfile(updatedExisting);
      return updatedExisting;
    }

    // Create a new local demo profile
    const demoId = `demo_${role}_${Date.now()}`;
    const newProfile: PlayerProfile = {
      id: demoId,
      name: role === 'teacher' ? 'Demo Teacher' : 'Demo Kid',
      avatar: role === 'teacher' ? '👩‍🏫' : '🧒',
      createdAt: new Date().toISOString(),
      deviceId: id,
      synced: false,
      age: demoAge,
    };

    const merged = [...localProfiles, newProfile];
    commitProfiles(merged);
    setCurrentProfile(newProfile);
    return newProfile;
  }, [commitProfiles, setCurrentProfile]);

  // Load data on mount
  useEffect(() => {
    const id = getDeviceId();
    setDeviceId(id);

    // Load local profiles first (instant)
    const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);

    // Filter out orphaned demo profiles (demo profiles that don't belong to the current demo session)
    const demoRole = getActiveDemoRole();
    const filteredProfiles = localProfiles.filter(p => {
      // Keep non-demo profiles
      if (!p.id.startsWith('demo_')) return true;
      // Keep demo profiles ONLY if we're in an active demo session
      return !!demoRole;
    });

    commitProfiles(filteredProfiles, { keepCurrent: false });

    // Robust auto-select profile logic
    const forcedId = localStorage.getItem('pequemente_current_profile_id');
    let forcedProfile = null;
    if (forcedId) {
      forcedProfile = filteredProfiles.find(p => String(p.id) === String(forcedId));
      if (!forcedProfile) {
        // Stale localStorage, clear it
        console.warn('[usePlayerProfile] Stale pequemente_current_profile_id, clearing:', forcedId);
        localStorage.removeItem('pequemente_current_profile_id');
      }
    }

    if (forcedProfile) {
      setCurrentProfile(forcedProfile);
      console.info('[usePlayerProfile] Using forced profile:', forcedProfile);
    } else {
      const deviceProfile = filteredProfiles.find(p => p.deviceId === id);
      if (deviceProfile) {
        setCurrentProfile(deviceProfile);
        localStorage.setItem('pequemente_current_profile_id', deviceProfile.id);
        console.info('[usePlayerProfile] Using device profile:', deviceProfile);
      } else {
        // No valid profile found, FTUE should trigger
        setCurrentProfile(null);
        console.info('[usePlayerProfile] No valid profile found, FTUE required');
      }
    }

    const savedSessions = playerRepository.getSessions();
    setSessions(savedSessions.map(toGameSession));

    // If user is in demo mode for kid/teacher, ensure a demo profile exists.
    if (demoRole === 'kid' || demoRole === 'teacher') {
      void ensureDemoProfile(demoRole);
    }

    // Clean up orphaned demo profiles from localStorage if not in demo mode
    if (!demoRole && filteredProfiles.length !== localProfiles.length) {
      playerRepository.saveProfiles(filteredProfiles.map(fromPlayerProfile));
    }

    // Also fetch profiles from backend and merge (async)
    const fetchBackendProfiles = async () => {
      // Strict mode: do not call backend until we actually have a Firebase session.
      if (!auth.currentUser) {
        // Not authenticated -> we're as hydrated as we can be (local-only)
        setProfilesHydrated(true);
        setProfilesHydrationStatus('ok');
        return;
      }

      // Cooldown + in-flight guard
      const now = Date.now();
      if (backendProfilesFetchInFlightRef.current) return;
      if (now - lastBackendProfilesFetchAtRef.current < BACKEND_CALL_COOLDOWN_MS) return;
      backendProfilesFetchInFlightRef.current = true;
      lastBackendProfilesFetchAtRef.current = now;
      try {
        const response = await ApiClient.profiles.list();
        // Strict mode: if not authenticated, backend will 401/403. Don't keep trying.
        if (response.status === 401 || response.status === 403) {
          console.info('[usePlayerProfile] Skipping backend profile fetch (auth required).');
          setProfilesHydrationStatus('ok');
          return;
        }
        // If rate limited, stop trying and use local profiles only
        if (response.status === 429) {
          console.warn('[usePlayerProfile] Backend rate limited (429). Using local profiles only.');
          // Push next attempt out further to reduce server pressure
          lastBackendProfilesFetchAtRef.current = Date.now();
          setProfilesHydrationStatus('error');
          return;
        }
        if (response.status >= 500) {
          console.warn('[usePlayerProfile] Backend profile fetch failed (5xx). Treating as hydration error.');
          setProfilesHydrationStatus('error');
          return;
        }
        if (response.error) {
          console.warn('[usePlayerProfile] Backend profile fetch error:', response.error);
          setProfilesHydrationStatus('error');
          return;
        }
        setProfilesHydrationStatus('ok');

        if (response.data && Array.isArray(response.data)) {
          // Convert backend profiles to local format
          const backendProfiles: PlayerProfile[] = (response.data as unknown[]).map(toPlayerProfile);

          // Reconcile local temp placeholders with server truth (prevents duplicates in UI)
          const reconciled = reconcileLocalTempWithServer(localProfiles, backendProfiles);
          commitProfiles(reconciled.map(toPlayerProfile));
        }
      } catch (e) {
        // Silently fail - local profiles are still available
        console.warn('Failed to fetch backend profiles:', e);
        setProfilesHydrationStatus('error');
      } finally {
        backendProfilesFetchInFlightRef.current = false;
        // Regardless of outcome, we've completed the initial authenticated fetch attempt.
        setProfilesHydrated(true);
      }
    };

    fetchBackendProfiles();
  }, [commitProfiles, ensureDemoProfile, reconcileLocalTempWithServer]);

  // Move syncProfilesWithServer above all hooks that reference it
  const syncProfilesWithServer = useCallback(async (opts?: { force?: boolean }) => {
    // Strict mode: do not call backend until we actually have a Firebase session.
    if (!auth.currentUser) {
      return { skipped: true } as const;
    }

    // Cooldown + in-flight guard (prevents storms that lead to 429)
    const now = Date.now();
    if (backendProfilesSyncInFlightRef.current) return { skipped: true } as const;
    if (!opts?.force && now - lastBackendProfilesSyncAtRef.current < BACKEND_CALL_COOLDOWN_MS) return { skipped: true } as const;
    backendProfilesSyncInFlightRef.current = true;
    lastBackendProfilesSyncAtRef.current = now;

    try {
      const lastSync = playerRepository.getLastProfilesSync();
      if (!opts?.force && lastSync) {
        const last = new Date(lastSync);
        const nowDate = new Date();
        const diffDays = Math.floor((nowDate.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays < 7) {
          // Last sync was within 7 days; skip unless forced
          return { skipped: true } as const;
        }
      }

      // 1) First, attempt to flush any queued local operations (create/update/delete)
      const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);
      const pendingQueue = (() => {
        try {
          return playerRepository.getPendingSyncs();
        } catch {
          return [];
        }
      })();

      let createdCount = 0;
      let updatedCount = 0;
      let deletedCount = 0;

      // Helper to resolve current local profile record
      const getLocalById = (localId?: string | null) => {
        if (!localId) return null;
        const p = playerRepository.getProfiles().find(pp => String((pp as unknown as { id?: unknown }).id) === String(localId));
        return p ? toPlayerProfile(p) : null;
      };

      for (const item of pendingQueue) {
        try {
          if (item.type === 'create') {
            const payload = (item.payload ?? {}) as { name?: string; avatar?: string; age?: number };
            const name = typeof payload.name === 'string' ? payload.name : undefined;
            const avatar = typeof payload.avatar === 'string' ? payload.avatar : undefined;
            const age = typeof payload.age === 'number' ? payload.age : undefined;

            if (!name || !avatar || typeof age !== 'number') {
              console.warn('[usePlayerProfile] Skipping invalid pending create payload', item);
              playerRepository.removePendingSync(item.id);
              continue;
            }

            const resp = await ApiClient.profiles.create({ name, avatar, age });
            if (resp.status === 201 && resp.data) {
              const created = resp.data as unknown as { id?: unknown };
              const serverId = created?.id != null ? String(created.id) : null;
              if (serverId) {
                const localId = item.localId;
                if (localId) {
                  const merged = playerRepository.getProfiles().map(p => {
                    const pp = toPlayerProfile(p);
                    if (String(pp.id) !== String(localId)) return pp;
                    return { ...pp, synced: true, serverId };
                  });
                  playerRepository.saveProfiles(merged.map(fromPlayerProfile));
                }
              }
              createdCount += 1;
              playerRepository.removePendingSync(item.id);
            } else if (resp.status === 401 || resp.status === 403) {
              // auth/verification issue: stop processing further items to avoid churn
              console.warn('[usePlayerProfile] Pending create blocked by auth (status)', resp.status);
              break;
            } else {
              console.warn('[usePlayerProfile] Pending create failed', { status: resp.status, error: resp.error });
              // keep item for later
            }
          }

          if (item.type === 'update') {
            const payload = (item.payload ?? {}) as { name?: string; avatar?: string; age?: number };
            const local = getLocalById(item.localId);
            const serverId = item.serverId || local?.serverId;
            if (!serverId) {
              console.warn('[usePlayerProfile] Pending update missing serverId; keeping for later', item);
              continue;
            }

            const resp = await ApiClient.profiles.update(Number(serverId), payload as unknown as { name?: string; avatar?: string; age?: number });
            if (resp.status === 200) {
              updatedCount += 1;
              playerRepository.removePendingSync(item.id);
            } else if (resp.status === 401 || resp.status === 403) {
              console.warn('[usePlayerProfile] Pending update blocked by auth (status)', resp.status);
              break;
            } else {
              console.warn('[usePlayerProfile] Pending update failed', { status: resp.status, error: resp.error });
            }
          }

          if (item.type === 'delete') {
            const local = getLocalById(item.localId);
            const serverId = item.serverId || local?.serverId;
            if (!serverId) {
              // If we never had a serverId, deletion is local-only, safe to drop.
              playerRepository.removePendingSync(item.id);
              continue;
            }
            const resp = await ApiClient.profiles.delete(Number(serverId));
            if (resp.status === 200) {
              deletedCount += 1;
              playerRepository.removePendingSync(item.id);
            } else if (resp.status === 401 || resp.status === 403) {
              console.warn('[usePlayerProfile] Pending delete blocked by auth (status)', resp.status);
              break;
            } else {
              console.warn('[usePlayerProfile] Pending delete failed', { status: resp.status, error: resp.error });
            }
          }
        } catch (err) {
          console.warn('[usePlayerProfile] Pending sync item processing failed', item, err);
        }
      }

      // Also enqueue any locally-unsynced profiles (legacy path) as create ops.
      // This covers cases where createProfile wrote local state but didn't add to pending queue.
      for (const p of localProfiles) {
        if (p.synced) continue;
        // Avoid duplicate queue entries
        const alreadyQueued = pendingQueue.some(q => q.type === 'create' && String(q.localId) === String(p.id));
        if (alreadyQueued) continue;
        playerRepository.addPendingSync({ type: 'create', localId: p.id, payload: { name: p.name, avatar: p.avatar, age: p.age ?? 6 } });
      }

      // 2) Fetch server profiles (authoritative)
      const resp = await ApiClient.profiles.list();
      if (!resp || resp.status >= 400 || !resp.data) {
        return { success: false, error: resp?.error || 'No data' } as const;
      }

      const serverProfiles = resp.data as unknown[];

      // Convert server profiles to local PlayerProfile shape
      const converted = serverProfiles.map((spUnknown) => {
        const sp = (spUnknown ?? {}) as Record<string, unknown>;
        return {
          id: String(sp.id),
          name: (sp.name as string) || 'Child',
          avatar: (sp.avatar as string) || '🦁',
          createdAt: (sp.created_at as string) || new Date().toISOString(),
          deviceId: getDeviceId(),
          serverId: String(sp.id),
          synced: true,
          age: typeof sp.age === 'number' ? (sp.age as number) : (typeof sp.age === 'string' && !isNaN(Number(sp.age)) ? Number(sp.age) : undefined),
        } as PlayerProfile;
      });

      // Reconcile local placeholders against server truth
      const local = playerRepository.getProfiles().map(toPlayerProfile);
      const reconciled = reconcileLocalTempWithServer(local, converted);
      commitProfiles(reconciled.map(toPlayerProfile));
      playerRepository.setLastProfilesSync(new Date().toISOString());

      const mergedCount = createdCount + updatedCount + deletedCount;
      return { success: true, mergedCount } as const;
    } catch (err) {
      console.warn('syncProfilesWithServer failed', err);
      return { success: false, error: (err as Error)?.message || 'Unknown error' } as const;
    } finally {
      backendProfilesSyncInFlightRef.current = false;
    }
  }, [commitProfiles, reconcileLocalTempWithServer]);

  // Run weekly sync on mount (if last sync older than 7 days)
  useEffect(() => {
    (async () => {
      if (typeof window === 'undefined') return;
      await syncProfilesWithServer();
    })();
  }, [syncProfilesWithServer]);

  // ---------------------------------------------------------------------------
  // Session helpers
  // ---------------------------------------------------------------------------
  const saveGameSession = useCallback((session: {
    playerId: string;
    playerName: string;
    difficulty: 'easy' | 'medium' | 'hard';
    score: number;
    correctAnswers: number;
    totalQuestions: number;
    skills?: Record<string, number>;
    skillTotals?: Record<string, number>;
    date?: string;
  }) => {
    try {
      const gs = toGameSession({
        id: `session_${Date.now()}`,
        playerId: session.playerId,
        playerName: session.playerName,
        date: session.date || new Date().toISOString(),
        difficulty: session.difficulty,
        score: session.score,
        correctAnswers: session.correctAnswers,
        totalQuestions: session.totalQuestions,
        skills: session.skills || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
        skillTotals: session.skillTotals || { emotion: 0, logic: 0, empathy: 0, 'problem-solving': 0 },
      });

      const existing = playerRepository.getSessions() || [];
      const updated = [...existing, gs];
      playerRepository.saveSessions(updated);
      setSessions((prev) => [...prev, gs]);
      console.info('[usePlayerProfile] saveGameSession saved locally', gs.id, 'for', gs.playerId);
      return gs;
    } catch (err: unknown) {
      console.warn('[usePlayerProfile] Failed to save session locally', err);
      throw err;
    }
  }, []);

  // ---------------------------------------------------------------------------
  // Utility: compute skill analysis for a profile
  // ---------------------------------------------------------------------------
  const getSkillAnalysis = useCallback((playerId: string) => {
    const playerSessions = sessions.filter(s => String(s.playerId) === String(playerId));
    if (playerSessions.length === 0) return null;

    const skillTotals: Record<string, { correct: number; total: number }> = {};
    let totalScore = 0;

    playerSessions.forEach(s => {
      totalScore += s.score || 0;
      // accumulate skill totals
      const keys = Object.keys(s.skills || {});
      keys.forEach(k => {
        if (!skillTotals[k]) skillTotals[k] = { correct: 0, total: 0 };
        const skills = (s.skills ?? {}) as Record<string, number>;
        const totals = (s.skillTotals ?? {}) as Record<string, number>;
        skillTotals[k].correct += skills[k] || 0;
        skillTotals[k].total += totals[k] || 0;
      });
    });

    const analysis = Object.entries(skillTotals).map(([skill, data]) => {
      const percentage = data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;
      return { skill, percentage, correct: data.correct, total: data.total };
    });

    const strengths = analysis.filter(a => a.percentage >= 70);
    const weaknesses = analysis.filter(a => a.percentage < 50);

    return {
      analysis,
      strengths,
      weaknesses,
      totalGames: playerSessions.length,
      totalScore,
      avgScore: Math.round(totalScore / playerSessions.length),
    } as const;
  }, [sessions]);

  // Leaderboard: return sessions (optionally filtered by difficulty) sorted by score desc
  const getLeaderboard = useCallback((difficulty?: 'all' | 'easy' | 'medium' | 'hard'): GameSession[] => {
    let filtered = sessions.slice();
    if (difficulty && difficulty !== 'all') {
      filtered = filtered.filter(s => s.difficulty === difficulty);
    }
    // sort by score desc
    filtered.sort((a, b) => (b.score || 0) - (a.score || 0));
    return filtered;
  }, [sessions]);

  // ---------------------------------------------------------------------------
  // Profile selection helpers
  // ---------------------------------------------------------------------------
  const selectProfile = useCallback((p: PlayerProfile) => {
    setCurrentProfile(p);
    try {
      localStorage.setItem('pequemente_current_profile_id', String(p.id));
    } catch {
      // ignore storage failures
    }
  }, [setCurrentProfile]);

  const deleteProfileById = useCallback(async (id: string) => {
    const existing = profiles.find(p => p.id === id);
    if (!existing) return;
    const confirmed = window.confirm(`Delete profile "${existing.name}"? This action cannot be undone.`);
    if (!confirmed) return;

    const updated = profiles.filter(p => p.id !== id);
    commitProfiles(updated, { keepCurrent: true });

    try {
      // try server delete if we have server id
      const serverId = existing.serverId ? Number(existing.serverId) : undefined;
      if (serverId) await ApiClient.profiles.delete(serverId);
    } catch (e) {
      console.warn('Failed to delete profile on server:', e);
    }
  }, [commitProfiles, profiles]);

  // ---------------------------------------------------------------------------
  // Replace deleteProfile implementation to use deleteProfileById for backward compatibility
  // ---------------------------------------------------------------------------
  const deleteProfile = useCallback(async (profileOrId: PlayerProfile | string) => {
    if (typeof profileOrId === 'string') return deleteProfileById(profileOrId);
    return deleteProfileById(profileOrId.id);
  }, [deleteProfileById]);

  // ---------------------------------------------------------------------------
  // createProfile implementation (was present previously) - re-add here
  // ---------------------------------------------------------------------------
  const createProfile = useCallback(async (name: string, avatar: string, age = 6) => {
    // Permission check: allow parent/teacher admins OR authenticated users with existing profiles
    const userWithType = user as { role?: string; userType?: string; firebaseUid?: string } | null;
    const localProfiles = playerRepository.getProfiles();

    console.log('[createProfile] Checking permissions...', {
      userExists: !!user,
      userId: user?.id,
      userRole: user?.role,
      userType: userWithType?.userType,
      hasFirebaseAuth: !!userWithType?.firebaseUid,
      existingProfilesCount: localProfiles.length,
      fullUser: user
    });

    const isParent = !!user && (user.role === 'parentAdmin' || user.role === 'parent' || userWithType?.userType === 'parent-admin');
    const isTeacher = !!user && (user.role === 'teacherAdmin' || user.role === 'teacher' || userWithType?.userType === 'teacher-admin');
    // Also allow authenticated users who already have profiles (they are the parent who created them)
    const isAuthenticatedWithProfiles = !!user && !!userWithType?.firebaseUid && user.role !== 'anonymous' && localProfiles.length > 0;
    // Allow authenticated users who have set a parent PIN (completed onboarding as parent)
    const isAuthenticatedWithParentPin = !!user && !!userWithType?.firebaseUid && user.role !== 'anonymous' && isParentPinSet();
    // Allow users who completed FTUE as parent and have PIN set (even if anonymous - local-first mode)
    const isFtueParentWithPin = (() => {
      if (!isParentPinSet()) return false;
      try {
        const ftueState = localStorage.getItem('pequemente_ftue_state');
        if (!ftueState) return false;
        const parsed = JSON.parse(ftueState) as { role?: string; parentPinSet?: boolean; parentEmail?: string };
        // Allow if FTUE role is parent OR parentPinSet is true OR parentEmail exists
        return (parsed.role === 'parent' || parsed.parentPinSet === true || !!parsed.parentEmail);
      } catch {
        return false;
      }
    })();
    // Allow demo users (parent/teacher demo) to create profiles for demo purposes
    const isDemoParentOrTeacher = (() => {
      try {
        const raw = localStorage.getItem('pequemente_demo_metadata');
        if (!raw) return false;
        const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
        return !!meta?.isDemo && (meta.role === 'parent' || meta.role === 'teacher');
      } catch {
        return false;
      }
    })();

    console.log('[createProfile] Permission check:', { isParent, isTeacher, isAuthenticatedWithProfiles, isAuthenticatedWithParentPin, isFtueParentWithPin, isDemoParentOrTeacher });

    const canCreate = isParent || isTeacher || isAuthenticatedWithProfiles || isAuthenticatedWithParentPin || isFtueParentWithPin || isDemoParentOrTeacher;

    if (!canCreate) {
      console.error('[createProfile] Permission denied - user is not a parent or teacher', { user });

      // Provide more specific error messages based on user state
      const hasFirebaseAuth = !!userWithType?.firebaseUid;
      const isAnonymous = !user || user.role === 'anonymous';

      if (isAnonymous || !hasFirebaseAuth) {
        toast({
          title: 'Sign in required',
          description: 'Please sign in as a parent to create child profiles.',
          variant: 'destructive'
        });
        throw new Error('Please sign in as a parent to create child profiles');
      } else if (!isParentPinSet()) {
        toast({
          title: 'Parent PIN required',
          description: 'Set up your Parent PIN in the parent portal first.',
          variant: 'destructive'
        });
        throw new Error('Set up your Parent PIN first');
      } else {
        toast({
          title: 'Permission denied',
          description: 'Only parents or teachers can create profiles',
          variant: 'destructive'
        });
        throw new Error('Only parents or teachers can create profiles');
      }
    }

    // Enforce max 10 profiles locally
    if (localProfiles.length >= 10) {
      toast({ title: 'Profile limit', description: 'Maximum 10 profiles allowed per parent/device', variant: 'destructive' });
      throw new Error('Maximum 10 profiles allowed per device');
    }

    // Create locally immediately for fast UX
    const localId = `local_${Date.now()}`;
    const newProfile: PlayerProfile = {
      id: localId,
      name,
      avatar,
      createdAt: new Date().toISOString(),
      deviceId: getDeviceId(),
      synced: false,
      age: typeof age === 'number' ? age : 6,
    };

    const updatedProfiles = [...profiles, newProfile];
    commitProfiles(updatedProfiles);
    setCurrentProfile(newProfile);

    // Async sync to server in background
    (async () => {
      try {
        // Small delay to ensure Firebase auth state has propagated
        await new Promise(resolve => setTimeout(resolve, 500));

        // Re-check for active Firebase session (auth state may have updated)
        const hasActiveFirebaseSession = !!auth.currentUser;

        if (!hasActiveFirebaseSession) {
          console.info('[createProfile] No active Firebase session after wait; enqueuing profile create for background sync');
          try { playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age } }); } catch (e) { console.warn('Failed to add pending sync', e); }
          return;
        }

        console.info('[createProfile] Active Firebase session found, syncing to backend. uid:', auth.currentUser?.uid);

        // Correct payload type for ApiClient.profiles.create
        const payload: { name: string; avatar: string; age: number } = { name, avatar, age };
        // Ensure we have a valid Firebase ID token before calling protected API
        let idToken: string | null = null;
        try {
          idToken = auth.currentUser ? await auth.currentUser.getIdToken(true) : null;
        } catch (e) {
          console.warn('[createProfile] Failed to get Firebase ID token, enqueuing for background sync', e);
          try { playerRepository.addPendingSync({ type: 'create', localId, payload }); } catch (err) { console.warn('Failed to enqueue pending sync', err); }
          return;
        }

        if (!idToken) {
          console.info('[createProfile] No ID token available; enqueuing for background sync');
          try { playerRepository.addPendingSync({ type: 'create', localId, payload }); } catch (err) { console.warn('Failed to enqueue pending sync', err); }
          return;
        }

        const resp = await ApiClient.profiles.create(payload);
        // If server responds 401, avoid retrying now — enqueue for background sync
        if (resp && resp.status === 401) {
          console.warn('[createProfile] Server returned 401 Unauthorized; enqueuing for background sync');
          try { playerRepository.addPendingSync({ type: 'create', localId, payload }); } catch (err) { console.warn('Failed to enqueue pending sync', err); }
          return;
        }
        if (resp && resp.status === 403) {
          // Verified-email gate (production): keep local, explain to user.
          console.warn('[createProfile] Server returned 403 Forbidden (likely email not verified). Keeping local profile and showing notice.');
          toast({
            title: 'Verify your email to sync',
            description: 'Your child profile is saved on this device. Please verify your email to sync it to the cloud and MariaDB.',
            duration: 8000,
          });
          try { playerRepository.addPendingSync({ type: 'create', localId, payload }); } catch { /* ignore */ }
          return;
        }
        if (resp && (resp.status === 200 || resp.status === 201) && resp.data) {
          const created = resp.data as unknown as Record<string, unknown>;
          const createdId = created?.id;

          // Update ONLY the created local profile (match by localId), not every profile.
          const merged = playerRepository.getProfiles().map(p => {
            const pp = toPlayerProfile(p);
            if (String(pp.id) !== String(localId)) return pp;
            return {
              ...pp,
              synced: true,
              serverId: createdId != null ? String(createdId) : pp.serverId,
            };
          });

          commitProfiles(merged.map(toPlayerProfile));
        }
      } catch (e) {
        console.warn('Failed to sync new profile to server:', e);
      }
    })();
  }, [commitProfiles, user, profiles]);

  // updateProfile: accept either (profile: PlayerProfile) or (id: string, updates: {name, avatar, age})
  const updateProfile = useCallback(async (arg1: PlayerProfile | string, arg2?: { name?: string; avatar?: string; age?: number }) => {
    try {
      let id: string;
      let name: string | undefined;
      let avatar: string | undefined;
      let age: number | undefined;

      if (typeof arg1 === 'string') {
        id = arg1;
        if (!arg2) throw new Error('Updates required when calling updateProfile(id, updates)');
        ({ name, avatar, age } = arg2);
      } else {
        id = arg1.id;
        name = arg1.name;
        avatar = arg1.avatar;
        age = arg1.age;
      }

      // Validate
      if (typeof name !== 'string' || name.trim().length === 0) {
        throw new Error('Invalid profile name');
      }
      if (typeof avatar !== 'string' || avatar.trim().length === 0) {
        throw new Error('Invalid profile avatar');
      }

      // Update locally
      const updated = profiles.map(p => p.id === id ? { ...p, name: name as string, avatar: avatar as string, age: typeof age === 'number' ? age : p.age } : p);
      commitProfiles(updated);

      // Sync to server
      try {
        const local = profiles.find(p => p.id === id);
        const serverId = local && local.serverId ? Number(local.serverId) : undefined;
        if (serverId) {
          await ApiClient.profiles.update(serverId, { name, avatar, age });
        } else {
          // no server id yet - enqueue background update using local id
          playerRepository.addPendingSync({ type: 'update', localId: id, payload: { name, avatar, age } });
        }
      } catch (e) {
        console.warn('Failed to update profile on server:', e);
      }
    } catch (err: unknown) {
      console.error('[usePlayerProfile] updateProfile failed', err);
      throw err;
    }
  }, [commitProfiles, profiles]);

  // After syncProfilesWithServer, migrate local profile IDs to server IDs
  const syncProfilesWithServerAndMigrate = useCallback(async (...args: unknown[]) => {
    const result = await syncProfilesWithServer(...(args as [unknown]));
    try {
      UnifiedSessionService.migrateProfileIdsToServerIds(playerRepository.getProfiles());
      console.info('[usePlayerProfile] Ran profile ID migration after sync');
    } catch (err) {
      console.warn('[usePlayerProfile] Profile ID migration failed', err);
    }
    return result;
  }, [syncProfilesWithServer]);

  // ---------------------------------------------------------------------------
  // Listen for Firebase auth state changes: when a parent signs in, attempt sync
  // This ensures local-first FTUE profiles and sessions get synced as soon as auth is available.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    try {
      const unsub = auth.onAuthStateChanged((u) => {
        if (u) {
          console.info('[usePlayerProfile] Firebase auth detected (onAuthStateChanged). Triggering profile sync. uid=', u.uid);
          void syncProfilesWithServerAndMigrate({ force: true }).then((res) => console.info('[usePlayerProfile] syncProfilesWithServerAndMigrate result', res));

          // OFFLINE-FIRST FIX: When a demo account is created mid-FTUE, the mount effect
          // has already run (before demo metadata existed). Re-check for demo mode now
          // and ensure a demo profile is created so currentProfile is not null.
          const demoRole = getActiveDemoRole();
          if (demoRole === 'kid' || demoRole === 'teacher') {
            console.info('[usePlayerProfile] Demo role detected after auth change, ensuring demo profile for:', demoRole);
            void ensureDemoProfile(demoRole);
          }
        } else {
          console.info('[usePlayerProfile] Firebase auth signed out or not present');
        }
      });
      return () => unsub();
    } catch (err) {
      console.warn('[usePlayerProfile] Failed to subscribe to auth state changes', err);
    }
  }, [syncProfilesWithServerAndMigrate, ensureDemoProfile]);

  // Auth-aware FTUE gate:
  // - If user is authenticated, wait until profiles are hydrated (backend fetch attempt finished)
  //   before declaring FTUE is required.
  // - In PWA mode, also wait for completion hydration (IndexedDB fallback) so clearing localStorage
  //   doesn't force a completed user back into FTUE.
  //
  // IMPORTANT: If backend hydration failed (e.g. 500), we must NOT force FTUE.
  // Prefer keeping user in-app and allow retry, otherwise existing accounts get stuck in onboarding.
  const isAuthenticated = !!auth.currentUser && user?.role !== 'anonymous';
  const gateReady = profilesHydrated && ftueCompletionHydrated;
  const hydrationOk = profilesHydrationStatus !== 'error';

  const ftueRequired = isAuthenticated
    ? (gateReady && hydrationOk && currentProfile === null && !ftueIsCompleted)
    : (ftueCompletionHydrated && currentProfile === null && !ftueIsCompleted);

  console.info('[usePlayerProfile] ftueRequired calculation', {
    currentProfile: currentProfile?.id || null,
    isAuthenticated,
    profilesHydrated,
    profilesHydrationStatus,
    ftueCompletionHydrated,
    ftueIsCompleted,
    hydrationOk,
    ftueRequired,
    localStorage_ftue_completed: (() => { try { return localStorage.getItem('pequemente_ftue_completed'); } catch { return 'err'; } })(),
  });


  return {
    profiles,
    currentProfile,
    setCurrentProfile,
    sessions,
    deviceId,
    createProfile,
    updateProfile,
    deleteProfile,
    deleteProfileById,
    syncProfilesWithServer: syncProfilesWithServerAndMigrate,
    avatars,
    selectProfile,
    saveGameSession,
    getSkillAnalysis,
    getLeaderboard,
    ensureDemoProfile,
    ftueRequired,
    profilesHydrated,
  } as const;
};
