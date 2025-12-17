import { useState, useEffect, useCallback } from 'react';

export interface PlayerProfile {
  id: string;
  name: string;
  avatar: string;
  createdAt: string;
  deviceId: string;
}

export interface GameSession {
  id: string;
  playerId: string;
  playerName: string;
  date: string;
  difficulty: 'easy' | 'medium' | 'hard';
  score: number;
  correctAnswers: number;
  totalQuestions: number;
  skills: {
    emotion: number;
    logic: number;
    empathy: number;
    'problem-solving': number;
  };
  skillTotals: {
    emotion: number;
    logic: number;
    empathy: number;
    'problem-solving': number;
  };
}

const STORAGE_KEY = 'thinkfeel_profiles';
const SESSIONS_KEY = 'thinkfeel_sessions';
const DEVICE_KEY = 'thinkfeel_device_id';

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
  let deviceId = localStorage.getItem(DEVICE_KEY);
  if (!deviceId) {
    deviceId = generateDeviceId();
    localStorage.setItem(DEVICE_KEY, deviceId);
  }
  return deviceId;
};

export const usePlayerProfile = () => {
  const [profiles, setProfiles] = useState<PlayerProfile[]>([]);
  const [currentProfile, setCurrentProfile] = useState<PlayerProfile | null>(null);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [deviceId, setDeviceId] = useState<string>('');

  // Load data on mount
  useEffect(() => {
    const id = getDeviceId();
    setDeviceId(id);

    const savedProfiles = localStorage.getItem(STORAGE_KEY);
    if (savedProfiles) {
      const parsed: PlayerProfile[] = JSON.parse(savedProfiles);
      setProfiles(parsed);
      // Auto-select profile for this device
      const deviceProfile = parsed.find(p => p.deviceId === id);
      if (deviceProfile) {
        setCurrentProfile(deviceProfile);
      }
    }

    const savedSessions = localStorage.getItem(SESSIONS_KEY);
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }
  }, []);

  const avatars = ['🦁', '🦊', '🐻', '🐰', '🐼', '🐨', '🦄', '🐯', '🐸', '🐵'];

  const createProfile = useCallback((name: string, avatar: string): PlayerProfile => {
    const newProfile: PlayerProfile = {
      id: `player_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      name: name.trim() || 'Player',
      avatar,
      createdAt: new Date().toISOString(),
      deviceId: getDeviceId(),
    };

    const updatedProfiles = [...profiles, newProfile];
    setProfiles(updatedProfiles);
    setCurrentProfile(newProfile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfiles));

    return newProfile;
  }, [profiles]);

  const updateProfile = useCallback((profileId: string, updates: Partial<Pick<PlayerProfile, 'name' | 'avatar'>>) => {
    const updatedProfiles = profiles.map(p => 
      p.id === profileId ? { ...p, ...updates } : p
    );
    setProfiles(updatedProfiles);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfiles));

    if (currentProfile?.id === profileId) {
      setCurrentProfile(prev => prev ? { ...prev, ...updates } : null);
    }
  }, [profiles, currentProfile]);

  const selectProfile = useCallback((profile: PlayerProfile) => {
    setCurrentProfile(profile);
  }, []);

  const saveGameSession = useCallback((session: Omit<GameSession, 'id' | 'date'>) => {
    const newSession: GameSession = {
      ...session,
      id: `session_${Date.now()}`,
      date: new Date().toISOString(),
    };

    const updatedSessions = [newSession, ...sessions].slice(0, 100); // Keep last 100 sessions
    setSessions(updatedSessions);
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));

    return newSession;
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

  return {
    profiles,
    currentProfile,
    sessions,
    deviceId,
    avatars,
    createProfile,
    updateProfile,
    selectProfile,
    saveGameSession,
    getPlayerSessions,
    getDeviceProfiles,
    getLeaderboard,
    getSkillAnalysis,
  };
};
