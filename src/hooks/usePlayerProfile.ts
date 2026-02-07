import { useState, useEffect, useCallback } from 'react';
import { playerRepository } from '@/services/storage/playerRepository';
import { ApiClient } from '@/services/api/ApiClient';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import { auth } from '@/config/firebase';
import { isParentPinSet } from '@/services/parent/parentPinService';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';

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
  } as any; // return as any to satisfy repository type expectations
}

export const usePlayerProfile = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<PlayerProfile | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');

  // Demo metadata helper (set by GuestDemoFlow)
  const getActiveDemoRole = (): 'kid' | 'parent' | 'teacher' | null => {
    // Demo is only "active" if:
    // 1) demo metadata exists
    // 2) the current Firebase user is the demo user (email matches demoEmail)
    // This prevents demo metadata from leaking into normal logins.
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return null;
      const meta = JSON.parse(raw) as { role?: string; demoEmail?: string; isDemo?: boolean };
      const role = meta?.role;
      if (!(role === 'kid' || role === 'parent' || role === 'teacher')) return null;

      const currentEmail = auth.currentUser?.email || null;
      if (!meta?.isDemo || !meta?.demoEmail || !currentEmail) return null;
      if (currentEmail !== meta.demoEmail) return null;

      return role;
    } catch {
      return null;
    }
  };

  const ensureDemoProfile = useCallback(async (role: 'kid' | 'parent' | 'teacher') => {
    // Kid/Teacher demo should always have a playable profile without requiring parent permissions.
    // Parent demo can still use the parent-managed flow; we don't auto-create here.
    if (role === 'parent') {
      return null;
    }

    const id = getDeviceId();
    const localProfiles = playerRepository.getProfiles().map(toPlayerProfile);

    // Find an existing demo profile for this device
    const existing = localProfiles.find(p => p.deviceId === id && p.id.startsWith('demo_'));
    if (existing) {
      setProfiles(localProfiles);
      setCurrentProfile(existing);
      return existing;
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
    };

    const merged = [...localProfiles, newProfile];
    setProfiles(merged);
    playerRepository.saveProfiles(merged.map(fromPlayerProfile));
    setCurrentProfile(newProfile);
    return newProfile;
  }, []);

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

    setProfiles(filteredProfiles);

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
        return;
      }
      try {
        const response = await ApiClient.profiles.list();
        // Strict mode: if not authenticated, backend will 401/403. Don't keep trying.
        if (response.status === 401 || response.status === 403) {
          console.info('[usePlayerProfile] Skipping backend profile fetch (auth required).');
          return;
        }
        // If rate limited, stop trying and use local profiles only
        if (response.status === 429) {
          console.warn('[usePlayerProfile] Backend rate limited (429). Using local profiles only.');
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
          age: typeof sp.age === 'number' ? (sp.age as number) : (typeof sp.age === 'string' && !isNaN(Number(sp.age)) ? Number(sp.age) : undefined),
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
    } catch (err) {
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
        skillTotals[k].correct += (s.skills as any)[k] || 0;
        skillTotals[k].total += (s.skillTotals as any)[k] || 0;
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
    try { localStorage.setItem('pequemente_current_profile_id', String(p.id)); } catch {}
  }, []);

  const deleteProfileById = useCallback(async (id: string) => {
    const existing = profiles.find(p => p.id === id);
    if (!existing) return;
    const confirmed = window.confirm(`Delete profile "${existing.name}"? This action cannot be undone.`);
    if (!confirmed) return;

    const updated = profiles.filter(p => p.id !== id);
    setProfiles(updated);
    playerRepository.saveProfiles(updated.map(fromPlayerProfile));

    try {
      // try server delete if we have server id
      const serverId = existing.serverId ? Number(existing.serverId) : undefined;
      if (serverId) await ApiClient.profiles.delete(serverId);
    } catch (e) {
      console.warn('Failed to delete profile on server:', e);
    }
  }, [profiles]);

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
    setProfiles(updatedProfiles);
    playerRepository.saveProfiles(updatedProfiles.map(p => fromPlayerProfile(p) as any));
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
        if (resp && (resp.status === 200 || resp.status === 201) && resp.data) {
          const created = resp.data as unknown as Record<string, unknown>;
          // Update local profile to mark synced and store serverId
          // Ensure PlayerProfile objects conform to the interface
          const merged = playerRepository.getProfiles().map(p => {
            return {
              ...toPlayerProfile(p),
              synced: true,
              serverId: String(created.id),
            };
          });

          playerRepository.saveProfiles(merged.map(p => fromPlayerProfile(p) as any));
          setProfiles(merged as PlayerProfile[]);
        }
      } catch (e) {
        console.warn('Failed to sync new profile to server:', e);
      }
    })();
  }, [user, profiles]);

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
      setProfiles(updated);
      playerRepository.saveProfiles(updated.map(p => fromPlayerProfile(p) as any));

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
    } catch (err) {
      console.error('[usePlayerProfile] updateProfile failed', err);
      throw err;
    }
  }, [profiles]);

  // After syncProfilesWithServer, migrate local profile IDs to server IDs
  const syncProfilesWithServerAndMigrate = useCallback(async (...args: any[]) => {
    const result = await syncProfilesWithServer(...args);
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
        } else {
          console.info('[usePlayerProfile] Firebase auth signed out or not present');
        }
      });
      return () => unsub();
    } catch (err) {
      console.warn('[usePlayerProfile] Failed to subscribe to auth state changes', err);
    }
  }, [syncProfilesWithServerAndMigrate]);

  // Check if FTUE is completed in localStorage
  const isFtueCompletedFlag = (() => {
    try {
      return localStorage.getItem('pequemente_ftue_completed') === 'true';
    } catch {
      return false;
    }
  })();

  // FTUE is required only if there's no current profile AND FTUE hasn't been completed
  const ftueRequired = currentProfile === null && !isFtueCompletedFlag;

  console.info('[usePlayerProfile] ftueRequired calculation', {
    currentProfile: currentProfile?.id || null,
    isFtueCompletedFlag,
    ftueRequired,
    localStorage_ftue_completed: localStorage.getItem('pequemente_ftue_completed'),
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
  } as const;
};
