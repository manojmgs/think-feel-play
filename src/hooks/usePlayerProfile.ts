import { useState, useEffect, useCallback } from 'react';
import { playerRepository } from '@/services/storage/playerRepository';
import { ApiClient } from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import { auth } from '@/config/firebase';

// Refine PlayerProfile interface to ensure alignment with backend data
export interface PlayerProfile {
  id: string; // Unique identifier for the profile
  name: string; // Name of the player
  avatar: string; // Avatar emoji or URL
  createdAt: string; // ISO string for creation date
  deviceId: string; // Device ID associated with the profile
  serverId?: string; // Optional server-side ID
  synced?: boolean; // Whether the profile is synced to the server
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
  };
}

export const usePlayerProfile = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<PlayerProfile | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');

  // Load data on mount
  useEffect(() => {
    const id = getDeviceId();
    setDeviceId(id);

    // Load local profiles first (instant)
    const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);
    setProfiles(localProfiles);

    // Auto-select profile for this device
    const deviceProfile = localProfiles.find(p => p.deviceId === id);
    if (deviceProfile) {
      setCurrentProfile(deviceProfile);
    }

    const savedSessions = playerRepository.getSessions();
    setSessions(savedSessions.map(toGameSession));

    // Also fetch profiles from backend and merge (async)
    const fetchBackendProfiles = async () => {
      // Strict mode: do not call backend until we actually have a Firebase session.
      if (!auth.currentUser) {
        return;
      }
      try {
        const response = await ApiClient.profiles.list();
        // Strict mode: if not authenticated, backend will 401/403. Don't keep trying.
        if (response.status === 401 || response.status === 403) {
          console.info('[usePlayerProfile] Skipping backend profile fetch (auth required).');
          return;
        }
        if (response.data && Array.isArray(response.data)) {
          // Convert backend profiles to local format
          // Fix backendProfiles mapping to ensure createdAt is a string
          const backendProfiles: PlayerProfile[] = (response.data as unknown[]).map(toPlayerProfile);

          // Merge: add backend profiles that aren't already in local (by id or name match)
          const existingIds = new Set(localProfiles.map(p => p.id));
          // Ensure p.name is a string before calling toLowerCase
          const existingNames = new Set(localProfiles.map(p => (typeof p.name === 'string' ? p.name.toLowerCase() : '')));

          const newFromBackend = backendProfiles.filter(bp =>
            !existingIds.has(bp.id) &&
            !existingIds.has(`player_${bp.id}`) &&
            !existingNames.has(bp.name.toLowerCase())
          );

          if (newFromBackend.length > 0) {
            const merged = [...localProfiles, ...newFromBackend];
            setProfiles(merged.map(toPlayerProfile));
            // Also save to localStorage so they persist
            playerRepository.saveProfiles(merged.map(fromPlayerProfile));
          }
        }
      } catch (e) {
        // Silently fail - local profiles are still available
        console.warn('Failed to fetch backend profiles:', e);
      }
    };

    fetchBackendProfiles();
  }, []);

  const avatars = ['🦁', '🦊', '🐻', '🐰', '🐼', '🐨', '🦄', '🐯', '🐸', '🐵'];

  // Move syncProfilesWithServer above all hooks that reference it
  const syncProfilesWithServer = useCallback(async (opts?: { force?: boolean }) => {
    // Strict mode: do not call backend until we actually have a Firebase session.
    if (!auth.currentUser) {
      return { skipped: true } as const;
    }
    // opts.force forces sync regardless of last sync time
    try {
      const lastSync = playerRepository.getLastProfilesSync();
      if (!opts?.force && lastSync) {
        const last = new Date(lastSync);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays < 7) {
          // Last sync was within 7 days; skip unless forced
          return { skipped: true };
        }
      }

      // Fetch server profiles
      const resp = await ApiClient.profiles.list();
      if (!resp || resp.status >= 400 || !resp.data) {
        return { success: false, error: resp?.error || 'No data' };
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
        } as PlayerProfile;
      });

      // Merge with local profiles (local-first: keep local unsynced profiles and append server profiles not present locally)
      const local = playerRepository.getProfiles().map(toPlayerProfile);
      const localByServerId = new Map<string, PlayerProfile>();
      local.forEach(p => { if (p.serverId) localByServerId.set(String(p.serverId), p); });

      const mergedMap = new Map<string, PlayerProfile>();
      // add local first
      local.forEach(p => mergedMap.set(p.id, p));

      converted.forEach(sp => {
        // if server profile maps to a local profile (by serverId), replace
        const existingLocal = Array.from(mergedMap.values()).find(lp => lp.serverId && String(lp.serverId) === String(sp.serverId));
        if (existingLocal) {
          // merge fields (prefer server for id/name/avatar but preserve deviceId)
          mergedMap.set(existingLocal.id, { ...existingLocal, name: sp.name, avatar: sp.avatar, serverId: sp.serverId, synced: true });
        } else if (!mergedMap.has(sp.id)) {
          // server profile id not present locally; add using server id as key
          mergedMap.set(sp.id, sp);
        }
      });

      const merged = Array.from(mergedMap.values());
      // Save merged
      playerRepository.saveProfiles(merged.map(fromPlayerProfile));
      setProfiles(merged.map(toPlayerProfile));
      playerRepository.setLastProfilesSync(new Date().toISOString());

      return { success: true, mergedCount: merged.length };
    } catch (err) {
      console.warn('syncProfilesWithServer failed', err);
      return { success: false, error: String(err) };
    }
  }, []);

  // Run weekly sync on mount (if last sync older than 7 days)
  useEffect(() => {
    (async () => {
      if (typeof window === 'undefined') return;
      await syncProfilesWithServer();
    })();
  }, [syncProfilesWithServer]);

  const createProfile = useCallback(async (name: string, avatar: string, age = 6) => {
    // Require parent role to create profiles
    const isParent = !!user && (user.role === 'parentAdmin' || (user as { userType?: string }).userType === 'parent-admin');
    if (!isParent) {
      toast({ title: 'Permission denied', description: 'Only parents can create child profiles', variant: 'destructive' });
      throw new Error('Only parents can create child profiles');
    }

    // Enforce max 10 profiles locally
    const localProfiles = playerRepository.getProfiles();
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
    };

    const updatedProfiles = [...profiles, newProfile];
    setProfiles(updatedProfiles);
    playerRepository.saveProfiles(updatedProfiles.map(fromPlayerProfile));
    setCurrentProfile(newProfile);

    // Async sync to server in background
    (async () => {
      try {
        // Correct payload type for ApiClient.profiles.create
        const payload: { name: string; avatar: string; age: number } = { name, avatar, age };
        const resp = await ApiClient.profiles.create(payload);
        if (resp && (resp.status === 200 || resp.status === 201) && resp.data) {
          const created = resp.data as unknown as Record<string, unknown>;
          // Update local profile to mark synced and store serverId
          // Ensure PlayerProfile objects conform to the interface
          const merged = playerRepository.getProfiles().map(p => {
            return {
              ...p,
              name: p.name || 'Unknown',
              avatar: p.avatar || '🦁',
              createdAt: p.createdAt || new Date().toISOString(),
              deviceId: p.deviceId || getDeviceId(),
            } as PlayerProfile;
          });
          setProfiles(merged.map(toPlayerProfile));
          playerRepository.saveProfiles(merged.map(fromPlayerProfile));

          // Update currentProfile if it's the same
          setCurrentProfile(prev => prev && prev.id === localId ? { ...prev, serverId: String(created.id), synced: true } : prev);

          toast({ title: 'Profile synced', description: `${name} is saved to the cloud.` });
        } else if (resp && resp.status && resp.status >= 400) {
          // Server rejected (e.g., limit reached)
          toast({ title: 'Sync failed', description: resp.error || 'Server rejected profile creation', variant: 'destructive' });
          // Leave local profile as unsynced (synced: false)
        }
      } catch (err) {
        // Network or unexpected error: enqueue for retry
        console.warn('[createProfile] background sync failed, will enqueue for retry', err);
        try {
          playerRepository.addPendingSync({ type: 'create', localId, payload: { name, avatar, age } });
        } catch (e) {
          console.warn('Failed to add pending sync', e);
        }
      } finally {
        // trigger a forced sync to merge any server-side changes and update last-sync
        try { await syncProfilesWithServer({ force: true }); } catch { /* ignore */ }
      }
    })();

    return newProfile;
  }, [profiles, user, syncProfilesWithServer]);

  const deleteProfile = useCallback(async (profileId: string) => {
    // Find profile
    const profile = profiles.find(p => p.id === profileId);
    // Attempt server-side delete if we have serverId
    if (profile && profile.serverId) {
      try {
        const resp = await ApiClient.profiles.delete(Number(profile.serverId));
        if (resp && resp.status && resp.status >= 400) {
          toast({ title: 'Delete failed', description: resp.error || 'Could not delete profile on server', variant: 'destructive' });
          return false;
        }
      } catch (err) {
        console.warn('[deleteProfile] server delete failed, will continue local delete', err);
        // enqueue pending delete for background retry if we had serverId or use localId
        try {
          playerRepository.addPendingSync({ type: 'delete', localId: profile?.id, serverId: profile?.serverId });
        } catch (e) {
          console.warn('Failed to add pending delete', e);
        }
      }
    }

    const updatedProfiles = profiles.filter(p => p.id !== profileId);
    setProfiles(updatedProfiles);
    playerRepository.saveProfiles(updatedProfiles.map(fromPlayerProfile));

    if (currentProfile?.id === profileId) {
      setCurrentProfile(null);
    }

    toast({ title: 'Profile deleted', description: 'Profile removed locally' });

    // Force a sync to reconcile server and local state after a delete
    (async () => { try { await syncProfilesWithServer({ force: true }); } catch { /* ignore */ } })();

    return true;
  }, [profiles, currentProfile, syncProfilesWithServer]);

  const updateProfile = useCallback((profileId: string, updates: Partial<Pick<PlayerProfile, 'name' | 'avatar'>>) => {
    const updatedProfiles = profiles.map(p =>
      p.id === profileId ? { ...p, ...updates } : p
    );
    setProfiles(updatedProfiles);
    playerRepository.saveProfiles(updatedProfiles.map(fromPlayerProfile));

    if (currentProfile?.id === profileId) {
      setCurrentProfile(prev => prev ? { ...prev, ...updates } : null);
    }
  }, [profiles, currentProfile]);

  const selectProfile = useCallback((profile: PlayerProfile) => {
    setCurrentProfile(profile);
    // Update device ID association if needed
    if (profile.deviceId !== deviceId) {
      const updated = profiles.map(p =>
        p.id === profile.id ? { ...p, deviceId } : p
      );
      setProfiles(updated);
      playerRepository.saveProfiles(updated.map(fromPlayerProfile));
    }
  }, [profiles, deviceId]);

  const saveGameSession = useCallback((sessionData: Omit<GameSession, 'id' | 'date'>) => {
    const newSession: GameSession = {
      ...sessionData,
      id: `session_${Date.now()}`,
      date: new Date().toISOString(),
    };

    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    playerRepository.saveSessions(updatedSessions.map(s => ({ ...s }))); // sessions are already plain objects
  }, [sessions]);

  const getPlayerSessions = useCallback((playerId: string): GameSession[] => {
    return sessions.filter(s => s.playerId === playerId);
  }, [sessions]);

  const getDeviceProfiles = useCallback((): PlayerProfile[] => {
    return profiles.filter(p => p.deviceId === deviceId);
  }, [profiles, deviceId]);

  const getLeaderboard = useCallback((difficulty?: 'easy' | 'medium' | 'hard'): GameSession[] => {
    let filtered = sessions;
    if (difficulty) {
      filtered = sessions.filter(s => s.difficulty === difficulty);
    }
    return filtered.sort((a, b) => b.score - a.score).slice(0, 20);
  }, [sessions]);

  const getSkillAnalysis = useCallback((playerId: string) => {
    const playerSessions = sessions.filter(s => s.playerId === playerId);

    if (playerSessions.length === 0) {
      return null;
    }

    const totals = {
      emotion: { correct: 0, total: 0 },
      logic: { correct: 0, total: 0 },
      empathy: { correct: 0, total: 0 },
      'problem-solving': { correct: 0, total: 0 },
    };

    playerSessions.forEach(session => {
      Object.keys(totals).forEach(skill => {
        const skillKey = skill as keyof typeof totals;
        totals[skillKey].correct += session.skills[skillKey];
        totals[skillKey].total += session.skillTotals[skillKey];
      });
    });

    const analysis = Object.entries(totals).map(([skill, data]) => ({
      skill,
      correct: data.correct,
      total: data.total,
      percentage: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    }));

    const sorted = [...analysis].sort((a, b) => b.percentage - a.percentage);
    const strengths = sorted.filter(s => s.percentage >= 70 && s.total >= 2);
    const weaknesses = sorted.filter(s => s.percentage < 50 && s.total >= 2).reverse();

    return {
      analysis,
      strengths,
      weaknesses,
      totalGames: playerSessions.length,
      totalScore: playerSessions.reduce((sum, s) => sum + s.score, 0),
      avgScore: Math.round(playerSessions.reduce((sum, s) => sum + s.score, 0) / playerSessions.length),
    };
  }, [sessions]);

  // Process pending sync queue: try to send pending creates/deletes to server
  const processPendingSyncs = useCallback(async () => {
    const pending = playerRepository.getPendingSyncs();
    if (!pending || pending.length === 0) return { processed: 0 };

    let processed = 0;

    for (const item of pending) {
      try {
        if (item.type === 'create' && item.payload && item.localId) {
          // Try to create on server
          const resp = await ApiClient.profiles.create(item.payload as { name: string; avatar: string; age: number });
          if (resp && (resp.status === 200 || resp.status === 201) && resp.data) {
            const created = resp.data as unknown as Record<string, unknown>;
            // Update local profile with serverId and mark synced
            const profilesLocal = playerRepository.getProfiles();
            const updated = profilesLocal.map(p => p.id === item.localId ? { ...p, serverId: String(created.id), synced: true } : p);
            playerRepository.saveProfiles(updated);
            setProfiles(updated.map(toPlayerProfile));
            // Remove pending
            playerRepository.removePendingSync(item.id);
            processed++;
          }
        } else if (item.type === 'delete') {
          // Prefer serverId from item.serverId, fallback to find local profile with localId
          const serverId = item.serverId;
          if (serverId) {
            const resp = await ApiClient.profiles.delete(Number(serverId));
            if (!resp || (resp.status && resp.status >= 400)) {
              // still failing, continue to next
              continue;
            }
            // On success, remove pending and ensure local profile removed
            playerRepository.removePendingSync(item.id);
            const profilesLocal = playerRepository.getProfiles();
            const updated = profilesLocal.filter(p => String(p.serverId) !== String(serverId) && p.id !== item.localId);
            playerRepository.saveProfiles(updated);
            setProfiles(updated.map(toPlayerProfile));
            processed++;
          } else if (item.localId) {
            // No serverId - just remove local and remove pending
            const profilesLocal = playerRepository.getProfiles();
            const updated = profilesLocal.filter(p => p.id !== item.localId);
            playerRepository.saveProfiles(updated);
            setProfiles(updated.map(toPlayerProfile));
            playerRepository.removePendingSync(item.id);
            processed++;
          }
        }
      } catch (err) {
        // leave the pending item for next retry
        console.warn('Pending sync item failed, will retry later', item, err);
      }
    }

    if (processed > 0) {
      playerRepository.setLastProfilesSync(new Date().toISOString());
    }

    return { processed };
  }, []);

  // Schedule periodic retry of pending syncs (every hour) and run on mount
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        await processPendingSyncs();
      } catch (e) {
        console.warn('Initial pending sync processing failed', e);
      }
    })();

    const interval = setInterval(() => {
      if (!mounted) return;
      processPendingSyncs().catch(e => console.warn('Periodic pending sync failed', e));
    }, 1000 * 60 * 60); // 1 hour

    return () => { mounted = false; clearInterval(interval); };
  }, [processPendingSyncs]);

  return {
    profiles,
    currentProfile,
    sessions,
    deviceId,
    avatars,
    createProfile,
    deleteProfile,
    updateProfile,
    selectProfile,
    saveGameSession,
    getPlayerSessions,
    getDeviceProfiles,
    getLeaderboard,
    getSkillAnalysis,
    syncProfilesWithServer,
    processPendingSyncs,
  };
};

// Helper to convert strict PlayerProfile to loose repository type
function fromPlayerProfile(profile: PlayerProfile): { id: string; synced?: boolean; [key: string]: unknown } {
  return {
    id: profile.id,
    name: profile.name,
    avatar: profile.avatar,
    createdAt: profile.createdAt,
    deviceId: profile.deviceId,
    serverId: profile.serverId,
    synced: profile.synced,
  };
}
