import { Button } from '@/components/ui/button';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import type { ChildSettings } from '@/components/dashboard/EditChildProfileModal';
import { usePlayerProfile } from '@/hooks/usePlayerProfile';
import { playerRepository } from '@/services/storage/playerRepository';
import { ApiClient } from '@/services/api/ApiClient';
import { getAgeBandFromAge } from '@/config/skillsConfig';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';
import { SkillMappingService, type PillarProgress } from '@/services/dashboard/SkillMappingService';
import type {
  ChildData,
  GameProgress,
  RecentSession,
  WeekHighlight,
} from '@/components/dashboard/widgets/ParentDashboardWidgets';
import type { ParentDashboardProps } from '@/components/dashboard/parent/parentDashboardTypes';
import { AVAILABLE_AVATARS, getAgeBandLabel, safeJsonParse } from '@/components/dashboard/parent/parentDashboardUtils';
import { isParentPinSet, setParentPin } from '@/services/parent/parentPinService';

export interface FocusModeCard {
  type: 'resume' | 'win' | 'talk';
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: string;
}

export interface SyncStatus {
  state: 'synced' | 'pending' | 'failed' | 'unknown';
  text: string;
}

export function useParentDashboard({ childName: propChildName, childAvatar: propChildAvatar, childId: propChildId }: ParentDashboardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profiles, sessions, getSkillAnalysis, deleteProfile, updateProfile, syncProfilesWithServer } = usePlayerProfile();

  const [loading, setLoading] = useState(true);
  const [allChildren, setAllChildren] = useState<ChildData[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string | number | null>(propChildId || null);
  const [eqProgress, setEqProgress] = useState(0);
  const [logicProgress, setLogicProgress] = useState(0);
  const [pillarProgress, setPillarProgress] = useState<Record<string, PillarProgress>>({});
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [gameProgress, setGameProgress] = useState<GameProgress[]>([]);
  const [conversationStarters, setConversationStarters] = useState<string[]>([]);
  const [showEditChild, setShowEditChild] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [showChildSettings, setShowChildSettings] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(() => !isParentPinSet());
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const undoTimerRef = useRef<number | null>(null);

  const selectedChild = useMemo(() => {
    if (!selectedChildId && allChildren.length > 0) return allChildren[0];
    return allChildren.find(c => String(c.id) === String(selectedChildId)) || allChildren[0] || null;
  }, [selectedChildId, allChildren]);

  const childName = useMemo(() => {
    if (selectedChild?.name) return selectedChild.name;
    if (propChildName) return propChildName;
    if (profiles.length > 0) return profiles[0].name;
    const ftueState = safeJsonParse<{ avatar?: { name?: string; emoji?: string }; childName?: string }>(localStorage.getItem('pequemente_ftue_state'));
    if (ftueState?.avatar?.name) return ftueState.avatar.name;
    if (ftueState?.childName) return ftueState.childName;
    const localProfiles = safeJsonParse<Array<{ name?: string; avatar?: string }>>(localStorage.getItem('thinkfeel_profiles'));
    if (localProfiles?.[0]?.name) return localProfiles[0].name;
    return user.displayName || 'Your Child';
  }, [selectedChild, propChildName, profiles, user.displayName]);

  const childAvatar = useMemo(() => {
    if (selectedChild?.avatar) return selectedChild.avatar;
    if (propChildAvatar) return propChildAvatar;
    if (profiles.length > 0) return profiles[0].avatar;
    const ftueState = safeJsonParse<{ avatar?: { name?: string; emoji?: string } }>(localStorage.getItem('pequemente_ftue_state'));
    if (ftueState?.avatar?.emoji) return ftueState.avatar.emoji;
    const localProfiles = safeJsonParse<Array<{ name?: string; avatar?: string }>>(localStorage.getItem('thinkfeel_profiles'));
    if (localProfiles?.[0]?.avatar) return localProfiles[0].avatar;
    return '🧒';
  }, [selectedChild, propChildAvatar, profiles]);

  const childAge = selectedChild?.age || 6;
  const childAgeBand = getAgeBandFromAge(childAge);

  const focusCards: FocusModeCard[] = useMemo(() => {
    const cards: FocusModeCard[] = [];
    if (recentSessions.length > 0) {
      const last = recentSessions[0];
      cards.push({
        type: 'resume',
        title: 'Continue Journey',
        subtitle: `Resume ${last.gameType.replace(/-/g, ' ')}`,
        actionLabel: 'Play Now',
        onAction: () => navigate('/'),
        icon: '🎮'
      });
    } else {
      cards.push({
        type: 'resume',
        title: 'Start Adventure',
        subtitle: 'Begin your learning journey today!',
        actionLabel: 'Play Now',
        onAction: () => navigate('/'),
        icon: '🚀'
      });
    }

    if (eqProgress > logicProgress) {
      cards.push({
        type: 'win',
        title: 'Emotion Expert',
        subtitle: `${childName} is showing great empathy today!`,
        icon: '❤️'
      });
    } else {
      cards.push({
        type: 'win',
        title: 'Logic Master',
        subtitle: `${childName} solved patterns brilliantly!`,
        icon: '🧩'
      });
    }

    if (conversationStarters.length > 0) {
      cards.push({
        type: 'talk',
        title: 'Table Talk',
        subtitle: conversationStarters[0].substring(0, 60) + '...',
        actionLabel: 'See All',
        onAction: () => {},
        icon: '💬'
      });
    }

    return cards;
  }, [recentSessions, eqProgress, logicProgress, conversationStarters, childName, navigate]);

  const pillarsData = useMemo(() => {
    const ageBand = childAgeBand || '8-10';
    const visiblePillars = SkillMappingService.getVisiblePillars(ageBand);
    const corePillars = ['emotional-intelligence', 'logical-reasoning', 'language', 'creative-thinking'];

    return visiblePillars.map(pillarId => {
      const pillarDef = SkillMappingService.getPillarForAge(pillarId, ageBand);
      const progress = pillarProgress[pillarId];
      const isCore = corePillars.includes(pillarId);

      return {
        id: pillarId,
        title: pillarDef.ageConfig.label,
        icon: pillarDef.icon,
        progress: progress?.progress || 0,
        status: isCore ? 'unlocked' as const : 'locked' as const,
        color: pillarDef.color,
        sessionsCount: progress?.sessionsCount || 0,
        skills: progress?.skills || [],
      };
    });
  }, [pillarProgress, childAgeBand]);

  const syncStatus: SyncStatus = useMemo(() => {
    try {
      if (!selectedChild) return { state: 'unknown', text: 'No profile selected' };
      if (selectedChild.synced === true) return { state: 'synced', text: 'All changes synced to cloud' };

      const pending = playerRepository.getPendingSyncs();
      const hasPending = pending.some(i => String(i.localId) === String(selectedChild.id) || String(i.serverId) === String(selectedChild.id));
      const pendingProfiles = playerRepository.getPendingProfileSyncs();
      const retryRec = pendingProfiles.find(p => String(p.profileId) === String(selectedChild.id));
      if (hasPending || retryRec) {
        if (retryRec && retryRec.attemptCount >= 5 && retryRec.lastError) {
          return { state: 'failed', text: `Sync failed: ${retryRec.lastError}` };
        }
        return { state: 'pending', text: 'Changes pending sync (tap to sync now)' };
      }
      return { state: 'failed', text: 'Not synced — tap to retry' };
    } catch {
      return { state: 'unknown', text: 'Sync status unavailable' };
    }
  }, [selectedChild]);

  const weekHighlights = useMemo((): WeekHighlight[] => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const thisWeekSessions = recentSessions.filter(s => new Date(s.date) >= weekAgo);
    const lastWeekSessions = recentSessions.filter(s => {
      const d = new Date(s.date);
      return d >= twoWeeksAgo && d < weekAgo;
    });

    const sessionCount = thisWeekSessions.length;
    const lastWeekCount = lastWeekSessions.length;
    const sessionChange = sessionCount - lastWeekCount;

    const totalScore = thisWeekSessions.reduce((acc, s) => acc + (s.score || 0), 0);
    const avgScore = sessionCount > 0 ? Math.round(totalScore / sessionCount) : 0;

    const skillsSet = new Set<string>();
    thisWeekSessions.forEach(s => {
      if (s.skillsPracticed && Array.isArray(s.skillsPracticed)) {
        s.skillsPracticed.forEach((skill: string) => skillsSet.add(skill));
      }
    });

    return [
      { title: 'Sessions', value: sessionCount, change: sessionChange >= 0 ? `+${sessionChange} vs last week` : `${sessionChange} vs last week`, trend: sessionCount > 0 ? 'up' : 'neutral', icon: undefined },
      { title: 'Score', value: avgScore, change: `${sessionCount} games played`, trend: avgScore > 0 ? 'up' : 'neutral', icon: undefined },
      { title: 'Skills', value: skillsSet.size, change: 'areas practiced', trend: skillsSet.size > 0 ? 'up' : 'neutral', icon: undefined },
    ];
  }, [recentSessions]);

  const recommendations = useMemo(() => {
    const recs: Array<{ emoji: string; title: string; description: string; action?: string }> = [];
    if (eqProgress < logicProgress && eqProgress < 50) {
      recs.push({ emoji: '❤️', title: 'Focus on Emotional Skills', description: 'Try Think & Feel games to boost emotional intelligence', action: 'Play Now' });
    }
    if (logicProgress < eqProgress && logicProgress < 50) {
      recs.push({ emoji: '🧩', title: 'Build Reasoning Skills', description: 'Logic Detective games can strengthen critical thinking', action: 'Play Now' });
    }
    if (gameProgress.length === 0) {
      recs.push({ emoji: '🗼', title: 'Try Tower of Hanoi', description: 'Develops strategic planning and problem-solving skills', action: 'Play Now' });
    }
    const hasPlayedSudoku = gameProgress.some(g => g.gameId === 'spanish-sudoku');
    if (!hasPlayedSudoku && childAge >= 5) {
      recs.push({ emoji: '🌍', title: 'Try Language Sudoku', description: 'Learn vocabulary while building pattern recognition', action: 'Play Now' });
    }
    const hasPlayedSanta = gameProgress.some(g => g.gameId === 'santa-delivery');
    if (!hasPlayedSanta && childAge >= 5) {
      recs.push({ emoji: '🎅', title: "Try Santa's Delivery", description: 'Plan routes and develop systems thinking', action: 'Play Now' });
    }
    if (recs.length === 0) {
      recs.push({ emoji: '⭐', title: 'Great Progress!', description: `${childName} is developing well across all skill areas` });
    }
    return recs.slice(0, 3);
  }, [eqProgress, logicProgress, gameProgress, childAge, childName]);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const childrenMap = new Map<string, ChildData>();
        const localRepoProfiles = playerRepository.getProfiles();
        localRepoProfiles.forEach(lp => {
          const match = profiles.find(x => String(x.id) === String(lp.id));
          const p = match || lp;
          const ageVal = typeof p.age === 'number' ? p.age : 6;
          childrenMap.set(String(p.id), {
            id: p.id,
            name: typeof p.name === 'string' ? p.name : 'Child',
            avatar: typeof p.avatar === 'string' ? p.avatar : '🧒',
            age: ageVal,
            ageBand: getAgeBandLabel(getAgeBandFromAge(ageVal)),
            synced: (lp as any).synced === true,
          });
        });

        if (user.role !== 'anonymous') {
          try {
            const profilesResp = await ApiClient.profiles.list();
            if (!(profilesResp.status === 401 || profilesResp.status === 403)) {
              (profilesResp.data as any[] | undefined)?.forEach((p) => {
                const age = typeof p.age === 'number' ? p.age : 6;
                childrenMap.set(String(p.id), {
                  id: p.id as string | number,
                  name: (p.name as string) || 'Child',
                  avatar: (p.avatar as string) || '🧒',
                  age,
                  ageBand: getAgeBandLabel(getAgeBandFromAge(age)),
                  synced: true,
                });
              });
            }
          } catch (e) {
            console.warn('Failed to load profiles from API', e);
          }
        }

        const allChildrenArray = Array.from(childrenMap.values());
        setAllChildren(allChildrenArray);
        if (!selectedChildId && allChildrenArray.length > 0) setSelectedChildId(allChildrenArray[0].id);

        const targetChildId = selectedChildId || (allChildrenArray.length > 0 ? allChildrenArray[0].id : null);
        let avgEq = 0;
        let avgLogic = 0;

        if (targetChildId) {
          const analysis = getSkillAnalysis(String(targetChildId));
          if (analysis) {
            const eqSkills = analysis.analysis.filter(a => ['emotion', 'empathy'].includes(a.skill));
            const logicSkills = analysis.analysis.filter(a => ['logic', 'problem-solving'].includes(a.skill));
            avgEq = eqSkills.length > 0 ? Math.round(eqSkills.reduce((sum, s) => sum + s.percentage, 0) / eqSkills.length) : 0;
            avgLogic = logicSkills.length > 0 ? Math.round(logicSkills.reduce((sum, s) => sum + s.percentage, 0) / logicSkills.length) : 0;
            setEqProgress(avgEq);
            setLogicProgress(avgLogic);
          }

          const childSessions = sessions.filter(s => s.playerId === String(targetChildId));
          const recentSessionsList = childSessions.slice(0, 10).map(s => ({
            id: s.id,
            date: s.date,
            gameType: s.difficulty.includes('easy') ? 'think-feel' : 'logic-detectives',
            score: s.score,
            duration: 300,
            skillsPracticed: Object.keys(s.skills || {}),
          }));

          try {
            UnifiedSessionService.debugLogAllSessions();
            const profileIdVariants = [
              String(targetChildId),
              (() => {
                try {
                  const guestJson = localStorage.getItem('pequemente_guest_profile');
                  return guestJson ? JSON.parse(guestJson).id : null;
                } catch { return null; }
              })(),
              ...localRepoProfiles.map(p => String(p.id)),
            ].filter(Boolean) as string[];

            let rawUnifiedSessions: ReturnType<typeof UnifiedSessionService.getRecentSessions> = [];
            let allUnifiedSessions: RecentSession[] = [];

            for (const pId of profileIdVariants) {
              const sessions = UnifiedSessionService.getRecentSessions(pId, 20);
              if (sessions.length > 0) {
                rawUnifiedSessions = rawUnifiedSessions.concat(sessions);
                allUnifiedSessions = allUnifiedSessions.concat(
                  sessions.map(s => ({
                    id: s.id,
                    date: s.completedAt,
                    gameType: s.gameId,
                    score: s.score,
                    duration: s.durationSeconds,
                    skillsPracticed: s.skillsPracticed as string[],
                  }))
                );
              }
            }

            const allSessionsMap = new Map<string, RecentSession>();
            [...recentSessionsList, ...allUnifiedSessions].forEach(s => {
              if (!allSessionsMap.has(s.id)) allSessionsMap.set(s.id, s);
            });
            const mergedSessions = Array.from(allSessionsMap.values()).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);
            setRecentSessions(mergedSessions);

            const allPillars = SkillMappingService.calculateAllPillars(rawUnifiedSessions);
            setPillarProgress(allPillars);
            setEqProgress(allPillars['emotional-intelligence']?.progress || 0);
            setLogicProgress(allPillars['logical-reasoning']?.progress || 0);

            const gameStatsFromUnified = new Map<string, { scores: number[]; lastPlayed: string; skills: string[] }>();
            rawUnifiedSessions.forEach(s => {
              const gameId = s.gameId;
              const existing = gameStatsFromUnified.get(gameId) || { scores: [], lastPlayed: s.completedAt, skills: [] };
              existing.scores.push(s.score);
              if (new Date(s.completedAt) > new Date(existing.lastPlayed)) existing.lastPlayed = s.completedAt;
              s.skillsPracticed.forEach(skill => { if (!existing.skills.includes(skill)) existing.skills.push(skill); });
              gameStatsFromUnified.set(gameId, existing);
            });

            const gameIdToDisplay: Record<string, { name: string; emoji: string }> = {
              'languagebee-flashcard': { name: 'Word Match', emoji: '🎴' },
              'languagebee-pronunciation': { name: 'Speak & Learn', emoji: '🎤' },
              'languagebee-meaning-to-word': { name: 'Word Recall', emoji: '💭' },
              'languagebee-sentence-to-word': { name: 'Fill the Blank', emoji: '📝' },
              'languagebee-emotion-matching': { name: 'Emotion Match', emoji: '😊' },
              'tower-of-hanoi': { name: 'Tower of Hanoi', emoji: '🗼' },
              'spanish-sudoku': { name: 'Language Sudoku', emoji: '🌍' },
              'think-feel': { name: 'Think & Feel', emoji: '❤️' },
              'logic-detectives': { name: 'Logic Detectives', emoji: '🔍' },
            };

            const unifiedGameProgressList: GameProgress[] = [];
            gameStatsFromUnified.forEach((stats, gameId) => {
              const displayInfo = gameIdToDisplay[gameId] || { name: gameId.replace(/-/g, ' '), emoji: '🎮' };
              const avgScore = Math.round(stats.scores.reduce((a, b) => a + b, 0) / stats.scores.length);
              const bestScore = Math.max(...stats.scores);
              unifiedGameProgressList.push({
                gameId,
                name: displayInfo.name,
                emoji: displayInfo.emoji,
                sessionsPlayed: stats.scores.length,
                avgScore,
                bestScore,
                skillsTargeted: stats.skills,
                trend: stats.scores.length > 1 && stats.scores[stats.scores.length - 1] > stats.scores[0] ? 'up' : 'stable',
                lastPlayedAt: stats.lastPlayed,
              });
            });
            if (unifiedGameProgressList.length > 0) setGameProgress(unifiedGameProgressList);
          } catch (err) {
            console.warn('[ParentDashboard] Failed to load unified sessions:', err);
            setRecentSessions(recentSessionsList);
          }

          if (gameProgress.length === 0) {
            const gameStatsMap = new Map<string, { scores: number[]; lastPlayed: string }>();
            childSessions.forEach(s => {
              const gameType = s.difficulty;
              const existing = gameStatsMap.get(gameType) || { scores: [], lastPlayed: s.date };
              existing.scores.push(s.score);
              if (new Date(s.date) > new Date(existing.lastPlayed)) existing.lastPlayed = s.date;
              gameStatsMap.set(gameType, existing);
            });

            const diffToGame: Record<string, { id: string; name: string; emoji: string; skills: string[] }> = {
              'easy': { id: 'think-feel', name: 'Think & Feel', emoji: '❤️', skills: ['Emotion', 'Empathy'] },
              'medium': { id: 'logic-detectives', name: 'Logic Detectives', emoji: '🔍', skills: ['Deductive', 'Problem Solving'] },
              'hard': { id: 'tower-of-hanoi', name: 'Tower of Hanoi', emoji: '🗼', skills: ['Strategic', 'Problem Solving'] },
            };

            const gameProgressList: GameProgress[] = [];
            gameStatsMap.forEach((stats, gameType) => {
              const gameInfo = diffToGame[gameType] || { id: gameType, name: gameType, emoji: '🎮', skills: [] };
              const avgScore = Math.round(stats.scores.reduce((a, b) => a + b, 0) / stats.scores.length);
              const bestScore = Math.max(...stats.scores);
              gameProgressList.push({
                gameId: gameInfo.id,
                name: gameInfo.name,
                emoji: gameInfo.emoji,
                sessionsPlayed: stats.scores.length,
                avgScore,
                bestScore,
                skillsTargeted: gameInfo.skills,
                trend: stats.scores.length > 1 && stats.scores[0] > stats.scores[stats.scores.length - 1] ? 'up' : 'stable',
                lastPlayedAt: stats.lastPlayed,
              });
            });
            if (gameProgressList.length > 0) setGameProgress(gameProgressList);
          }

          const starters = [
            `What was ${childName}'s favorite part of the game today?`,
            `Ask ${childName} about a tricky problem they solved!`,
            `How did ${childName} feel when they got something right?`,
          ];
          setConversationStarters(starters);
        }
      } catch (e) {
        console.warn('Failed to load parent dashboard data', e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [profiles, sessions, selectedChildId, propChildName, propChildAvatar, user.role, getSkillAnalysis, childName, childAge]);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const result = await syncProfilesWithServer({ force: true });
      if (result && (result as { success: boolean }).success) {
        toast({ title: 'Profiles synced', description: 'Local profiles merged with server data.' });
        const merged = playerRepository.getProfiles();
        const childrenFromMerged: ChildData[] = merged.map(p => ({
          id: p.id,
          name: typeof p.name === 'string' ? p.name : 'Unknown',
          avatar: p.avatar ? String(p.avatar) : '🧒',
          age: Number(p.age) || 6,
          ageBand: typeof p.ageBand === 'string' ? p.ageBand : 'Unknown',
        }));
        setAllChildren(childrenFromMerged);
      } else if (result && (result as { skipped: boolean }).skipped) {
        toast({ title: 'Sync skipped', description: 'Profiles are up to date.' });
      } else {
        toast({
          title: 'Sync failed',
          description: (result as { error?: string }).error || 'Could not sync profiles',
          variant: 'destructive',
        });
      }
    } catch (err) {
      console.warn('handleRefresh failed', err);
      toast({ title: 'Sync failed', description: 'Could not sync profiles', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProfile = () => {
    if (!selectedChild) return;
    try {
      const deleted = selectedChild;
      deleteProfile(String(deleted.id));
      try {
        const key = `pequemente_child_settings_${deleted.id}`;
        localStorage.removeItem(key);
      } catch (err) {
        console.warn('Failed to remove child settings from localStorage', err);
      }
      setConfirmOpen(false);

      toast({
        title: 'Profile removed',
        description: `${deleted.name} was removed.`,
        action: (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              try {
                const existing = playerRepository.getProfiles();
                const restored = { id: String(deleted.id), name: deleted.name, avatar: deleted.avatar, createdAt: new Date().toISOString(), deviceId: 'restored', synced: false, age: deleted.age };
                const merged = [...existing, restored];
                playerRepository.saveProfiles(merged as any);
                const all = merged.map(p => ({ id: p.id, name: p.name as string, avatar: p.avatar as string, age: Number((p as any).age) || 6, ageBand: getAgeBandFromAge(Number((p as any).age) || 6) } as ChildData));
                setAllChildren(all);
                toast({ title: 'Restored', description: `${deleted.name} has been restored.` });
              } catch (err) {
                console.error('Undo restore failed', err);
              }
            }}
          >
            Undo
          </Button>
        ),
      });

      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => {
        undoTimerRef.current = null;
      }, 8000);
    } catch (e) {
      console.error('Delete profile failed', e);
    }
  };

  const handleSaveChildProfile = async (
    childId: string | number,
    updates: { name: string; avatar: string; age: number },
    settings: ChildSettings
  ) => {
    try {
      await updateProfile(String(childId), updates);
      setAllChildren(prev => prev.map(c => String(c.id) === String(childId) ? { ...c, ...updates, ageBand: getAgeBandFromAge(updates.age) as string } : c));
      toast({ title: '✅ Profile Updated', description: `${updates.name}'s profile has been saved successfully.` });
      setShowEditChild(false);
      await handleRefresh();
    } catch (error) {
      console.error('Failed to save child profile:', error);
      toast({ title: 'Save Failed', description: 'Could not update profile. Please try again.', variant: 'destructive' });
    }
  };

  const handleResetAllSettings = () => {
    const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('pequemente_'));
    keysToRemove.forEach(k => localStorage.removeItem(k));
    toast({ title: 'Settings Reset', description: 'All settings have been cleared.' });
    window.location.reload();
  };

  const handlePinSetupComplete = (pin: string) => {
    setParentPin(pin);
    setShowPinSetup(false);
    toast({ title: 'PIN Set!', description: 'Your parent PIN has been saved. You can now create child profiles.' });
  };

  return {
    loading,
    allChildren,
    selectedChildId,
    setSelectedChildId,
    eqProgress,
    logicProgress,
    pillarProgress,
    recentSessions,
    gameProgress,
    conversationStarters,
    showEditChild,
    setShowEditChild,
    showPrivacySettings,
    setShowPrivacySettings,
    showChildSettings,
    setShowChildSettings,
    showPinSetup,
    setShowPinSetup,
    showResetConfirm,
    setShowResetConfirm,
    confirmOpen,
    setConfirmOpen,
    childName,
    childAvatar,
    childAge,
    childAgeBand,
    focusCards,
    pillarsData,
    weekHighlights,
    recommendations,
    syncStatus,
    handleRefresh,
    handleDeleteProfile,
    handleSaveChildProfile,
    handleResetAllSettings,
    handlePinSetupComplete,
    AVAILABLE_AVATARS,
  };
}
