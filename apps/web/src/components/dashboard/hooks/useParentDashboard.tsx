import { Button } from '@/components/ui/button';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import type { ChildSettings } from '@/components/dashboard/ChildSettingsModal';
import { usePlayerProfile, fromPlayerProfile } from '@/hooks/usePlayerProfile';
import { playerRepository } from '@/services/storage/playerRepository';
import { ApiClient } from '@/services/api/ApiClient';
import { getAgeBandFromAge } from '@/config/skillsConfig';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';
import { GameSkillRegistry } from '@/services/skills/GameSkillRegistry';
import { computeRangeHighlights, type TimeRangeId } from '@/services/dashboard/timeRangeAnalytics';
import { SkillMappingService, type PillarProgress } from '@/services/dashboard/SkillMappingService';
import { getParentDashboardDemoData } from '@/services/demoLoader';
import type {
  ChildData,
  GameProgress,
  RecentSession,
  WeekHighlight,
} from '@/components/dashboard/widgets/ParentDashboardWidgets';
import type { ParentDashboardProps } from '@/components/dashboard/parent/parentDashboardTypes';
import { AVAILABLE_AVATARS, getAgeBandLabel, safeJsonParse } from '@/components/dashboard/parent/parentDashboardUtils';
import { saveChildProfileSettings } from '@/components/dashboard/childProfileStorageHelpers';
import { PARENT_PIN_STATUS_CHANGED_EVENT, isParentPinSet, setParentPin } from '@/services/parent/parentPinService';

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

// Local shape for profiles as stored by playerRepository
type RepoProfile = { id: string; name?: string; avatar?: string; createdAt?: string; deviceId?: string; serverId?: string; synced?: boolean; age?: number | string; dob?: string; [k: string]: unknown };

export function useParentDashboard({ childName: propChildName, childAvatar: propChildAvatar, childId: propChildId }: ParentDashboardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profiles, sessions, createProfile, getSkillAnalysis, deleteProfile, updateProfile, syncProfilesWithServer } = usePlayerProfile();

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
  const isParentPortalEnabled = (() => {
    try {
      return localStorage.getItem('pequemente_parent_portal_enabled') === 'true';
    } catch {
      return false;
    }
  })();
  const isDemoParentSession = (() => {
    try {
      const raw = localStorage.getItem('pequemente_demo_metadata');
      if (!raw) return false;
      const meta = JSON.parse(raw) as { isDemo?: boolean; role?: string };
      return !!meta?.isDemo && meta.role === 'parent';
    } catch {
      return false;
    }
  })();

  const [showPinSetup, setShowPinSetup] = useState(() => !isParentPinSet() && !isParentPortalEnabled && !isDemoParentSession);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [highlightsRange, setHighlightsRange] = useState<TimeRangeId>('week');
  const undoTimerRef = useRef<number | null>(null);
  const [emailVerificationRequiredForSync, setEmailVerificationRequiredForSync] = useState(false);
  const hasShownVerifyEmailToastRef = useRef(false);

  useEffect(() => {
    const refreshPinSetupVisibility = () => {
      const shouldShow = !isParentPinSet() && !isParentPortalEnabled && !isDemoParentSession;
      setShowPinSetup((prev) => (prev === shouldShow ? prev : shouldShow));
    };

    refreshPinSetupVisibility();
    window.addEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshPinSetupVisibility);
    return () => window.removeEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshPinSetupVisibility);
  }, [isParentPortalEnabled, isDemoParentSession, user.id]);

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
    return user?.displayName || 'Your Child';
  }, [selectedChild, propChildName, profiles, user?.displayName]);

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
  const hasChildren = allChildren.length > 0;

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

  const highlights = useMemo((): WeekHighlight[] => {
    const r = computeRangeHighlights(highlightsRange, recentSessions);
    return [
      { title: 'Sessions', value: r.sessionCount, change: r.sessionDelta >= 0 ? `+${r.sessionDelta} vs prev` : `${r.sessionDelta} vs prev`, trend: r.sessionCount > 0 ? 'up' : 'neutral', icon: undefined },
      { title: 'Score', value: r.avgScore, change: `${r.sessionCount} games played`, trend: r.avgScore > 0 ? 'up' : 'neutral', icon: undefined },
      { title: 'Skills', value: r.skillsCount, change: 'areas practiced', trend: r.skillsCount > 0 ? 'up' : 'neutral', icon: undefined },
    ];
  }, [highlightsRange, recentSessions]);

  // Replace weekHighlights with highlights in return; keep old name for compatibility.
  const weekHighlights = highlights;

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
        if (isDemoParentSession) {
          const rawMeta = safeJsonParse<{ demoProfileId?: string }>(localStorage.getItem('pequemente_demo_metadata'));
          const demoData = await getParentDashboardDemoData(rawMeta?.demoProfileId);
          const demoChildren: ChildData[] = demoData.children.map((child) => ({
            id: child.id,
            name: child.name,
            avatar: child.avatar,
            age: child.age,
            ageBand: getAgeBandLabel(getAgeBandFromAge(child.age)),
            synced: true,
          }));
          const nextSelectedChildId = selectedChildId && demoChildren.some((child) => String(child.id) === String(selectedChildId))
            ? selectedChildId
            : demoData.selectedChildId;

          setAllChildren(demoChildren);
          setSelectedChildId(nextSelectedChildId ?? null);
          setPillarProgress({});

          if (nextSelectedChildId) {
            const selectedDemoChild = demoData.children.find((child) => String(child.id) === String(nextSelectedChildId));
            setEqProgress(selectedDemoChild?.eqProgress || 0);
            setLogicProgress(selectedDemoChild?.logicProgress || 0);
            setRecentSessions(demoData.recentSessionsByChild[String(nextSelectedChildId)] || []);
            setGameProgress(demoData.gameProgressByChild[String(nextSelectedChildId)] || []);
            setConversationStarters(demoData.conversationStartersByChild[String(nextSelectedChildId)] || []);
          } else {
            setEqProgress(0);
            setLogicProgress(0);
            setRecentSessions([]);
            setGameProgress([]);
            setConversationStarters([]);
          }

          setLoading(false);
          return;
        }

        const childrenMap = new Map<string, ChildData>();
        const localRepoProfiles = playerRepository.getProfiles();
        localRepoProfiles.forEach(lp => {
          const match = profiles.find(x => String(x.id) === String(lp.id));
          const p = (match || lp) as RepoProfile;
          const ageVal = typeof p.age === 'number' ? p.age : 6;
          childrenMap.set(String(p.id), {
            id: p.id,
            name: typeof p.name === 'string' ? p.name : 'Child',
            avatar: typeof p.avatar === 'string' ? p.avatar : '🧒',
            age: ageVal,
            dob: typeof (p as RepoProfile).dob === 'string' ? (p as RepoProfile).dob : undefined,
            ageBand: getAgeBandLabel(getAgeBandFromAge(ageVal)),
            synced: (lp as RepoProfile).synced === true,
          });
        });

        if (user) {
          try {
            const profilesResp = await ApiClient.profiles.list();
            if (profilesResp.status === 403) {
              setEmailVerificationRequiredForSync(true);
               try {
                if (!hasShownVerifyEmailToastRef.current) {
                  hasShownVerifyEmailToastRef.current = true;
                  toast({
                    title: 'Verify your email to sync',
                    description: 'Your child profiles are saved on this device. Verify your email to sync them to the cloud and MariaDB.',
                    duration: 8000,
                  });
                }
               } catch {
                 // ignore
               }
               // Keep local-only view; do not treat as a fatal load error.
             }
            if (profilesResp.status !== 403) {
              // If we can reach the server profiles endpoint, clear the banner state.
              setEmailVerificationRequiredForSync(false);
            }
             if (!(profilesResp.status === 401 || profilesResp.status === 403)) {
               const rawList = (profilesResp.data as unknown as Array<Record<string, unknown>>) || [];
               // Drop tombstoned rows so a profile deleted locally (pending server-delete)
               // does not resurrect from the cloud before the delete confirms.
               const serverList = playerRepository.filterTombstonedServerRows(rawList);
               serverList.forEach((pRec) => {
                 // `age` here is already DOB-derived (canonical) by ApiClient.normalizeChildRow,
                 // or the band midpoint for legacy rows without a date of birth.
                 const age = typeof pRec.age === 'number' ? (pRec.age as number) : (typeof pRec.age === 'string' && !isNaN(Number(pRec.age)) ? Number(pRec.age) : 6);
                 const idStr = String(pRec.id ?? '');
                 childrenMap.set(idStr, {
                   id: idStr,
                   name: (pRec.name as string) || 'Child',
                   avatar: (pRec.avatar as string) || '🧒',
                   age,
                   dob: typeof pRec.dob === 'string' ? pRec.dob : undefined,
                   ageBand: getAgeBandLabel(getAgeBandFromAge(age)),
                   synced: true,
                 });
               });

               // --- Reconciliation: merge local temp profiles into server profiles ---
               try {
                 if (serverList.length > 0) {
                   const localRaw = playerRepository.getProfiles() as RepoProfile[];
                   const updatedProfiles: RepoProfile[] = localRaw.slice();
                   const idMap: Record<string, string> = {};

                   serverList.forEach(spRec => {
                     const sp = spRec as Record<string, unknown>;
                     const serverIdStr = String(sp.id ?? '');
                     // find local profile that looks like the same child (temporary local id)
                     const localIdx = updatedProfiles.findIndex(lp => String(lp.id).startsWith('local_') && lp.name === (sp.name as string) && Number(lp.age) === Number(sp.age));
                     if (localIdx !== -1) {
                       const local = updatedProfiles[localIdx] as RepoProfile;
                       // create merged server-backed profile (preserve createdAt/deviceId)
                       const merged = fromPlayerProfile({
                         id: serverIdStr,
                         name: (sp.name as string) || local.name,
                         avatar: (sp.avatar as string) || local.avatar,
                         createdAt: local.createdAt || new Date().toISOString(),
                         deviceId: local.deviceId || undefined,
                         serverId: serverIdStr,
                         synced: true,
                         dob: (typeof sp.dob === 'string' ? sp.dob : local.dob),
                         age: (typeof sp.age === 'number' ? sp.age : local.age),
                       }) as RepoProfile;
                       // replace local temp entry with merged server profile
                       updatedProfiles.splice(localIdx, 1, merged);
                       idMap[String(local.id)] = serverIdStr;
                     } else {
                       // ensure server profile exists in local storage
                       const exists = updatedProfiles.find(p => String(p.id) === serverIdStr || String((p as RepoProfile).serverId) === serverIdStr);
                       if (!exists) {
                         const newProf = fromPlayerProfile({ id: serverIdStr, name: sp.name, avatar: sp.avatar, serverId: serverIdStr, synced: true, dob: sp.dob, age: sp.age }) as RepoProfile;
                         updatedProfiles.push(newProf);
                       }
                     }
                   });

                   // Persist reconciled profiles to local storage
                  playerRepository.saveProfiles(updatedProfiles.map((profile) => fromPlayerProfile(profile)));

                   // Migrate any sessions that referenced local IDs to server IDs
                   try {
                     const migrationMap = Object.keys(idMap).map(k => ({ id: k, serverId: idMap[k] }));
                     if (migrationMap.length > 0) {
                       const mapping = playerRepository.getProfiles().map(p => ({ id: String((p as RepoProfile).id), serverId: (p as RepoProfile).serverId }));
                       UnifiedSessionService.migrateProfileIdsToServerIds(mapping as Array<{ id: string; serverId?: string }>);
                       console.log('[ParentDashboard QA] Migrated session profile IDs for:', migrationMap);
                     }
                   } catch (migErr) {
                     console.warn('[ParentDashboard QA] Session migration failed', migErr);
                   }
                 }
               } catch (recErr) {
                 console.warn('[ParentDashboard QA] Reconciliation failed', recErr);
               }
             }
           } catch (e) {
             console.warn('Failed to load profiles from API', e);
           }
         }

         const allChildrenArray = Array.from(childrenMap.values());

         // Deduplicate children across local_ temp IDs and server-backed IDs.
         // Source of truth: serverId (when available). This prevents UI mismatches like:
         // - Home shows 2 (local_ + serverId)
         // - ParentDashboard shows 1 (deduped differently)
         const childKey = (c: ChildData) => {
           const anyC = c as unknown as { serverId?: string | number };
           if (anyC?.serverId != null && String(anyC.serverId).length > 0) return `server:${String(anyC.serverId)}`;
           // Some flows reuse id as server id string; treat numeric-ish ids as server ids too.
           const idStr = String(c.id);
           if (/^\d+$/.test(idStr)) return `server:${idStr}`;
           return `local:${idStr}`;
         };

         const dedupedMap = new Map<string, ChildData>();
         for (const child of allChildrenArray) {
           const key = childKey(child);
           const existing = dedupedMap.get(key);
           if (!existing) {
             dedupedMap.set(key, child);
             continue;
           }
           // Prefer the version that has a serverId or a "synced" marker.
           const anyChild = child as unknown as { serverId?: string | number; synced?: boolean };
           const anyExisting = existing as unknown as { serverId?: string | number; synced?: boolean };
           const childHasServer = anyChild?.serverId != null && String(anyChild.serverId).length > 0;
           const existingHasServer = anyExisting?.serverId != null && String(anyExisting.serverId).length > 0;
           if (childHasServer && !existingHasServer) {
             dedupedMap.set(key, child);
             continue;
           }
           if ((anyChild?.synced && !anyExisting?.synced) && !existingHasServer) {
             dedupedMap.set(key, child);
             continue;
           }
         }

         const dedupedChildren = Array.from(dedupedMap.values());

         setAllChildren(dedupedChildren);

         // Normalize selected child to prefer server-backed id when both exist.
         if (!selectedChildId && dedupedChildren.length > 0) {
            setSelectedChildId(dedupedChildren[0].id);
          }

          // If the selected id points to a removed local_ duplicate, fall back.
          if (selectedChildId && !dedupedChildren.some(c => String(c.id) === String(selectedChildId))) {
            setSelectedChildId(dedupedChildren[0]?.id ?? null);
          }

          const targetChildId = selectedChildId || (dedupedChildren.length > 0 ? dedupedChildren[0].id : null);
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
                    // Clamp score to 0-100 range
                    score: Math.max(0, Math.min(100, s.score)),
                    duration: s.durationSeconds,
                    skillsPracticed: (s.subSkillIdsPracticed && s.subSkillIdsPracticed.length > 0)
                      ? s.subSkillIdsPracticed
                      : (s.skillsPracticed as unknown as string[]),
                    rawSession: s,
                    childName,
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

              const skillIds = (s.subSkillIdsPracticed && s.subSkillIdsPracticed.length > 0)
                ? s.subSkillIdsPracticed
                : (s.skillsPracticed as unknown as string[]);

              skillIds.forEach(skill => { if (!existing.skills.includes(skill)) existing.skills.push(skill); });
              gameStatsFromUnified.set(gameId, existing);
            });

            const unifiedGameProgressList: GameProgress[] = [];
            gameStatsFromUnified.forEach((stats, gameId) => {
              const displayInfo = GameSkillRegistry.getDisplayInfo(gameId);
              // Clamp scores to 0-100 range
              const clampedScores = stats.scores.map(s => Math.max(0, Math.min(100, s)));
              const avgScore = Math.round(clampedScores.reduce((a, b) => a + b, 0) / clampedScores.length);
              const bestScore = Math.max(...clampedScores);
              unifiedGameProgressList.push({
                gameId,
                name: displayInfo.name,
                emoji: displayInfo.emoji,
                sessionsPlayed: stats.scores.length,
                avgScore,
                bestScore,
                skillsTargeted: stats.skills,
                trend: clampedScores.length > 1 && clampedScores[clampedScores.length - 1] > clampedScores[0] ? 'up' : 'stable',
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
  }, [profiles, sessions, selectedChildId, propChildName, propChildAvatar, user?.role, getSkillAnalysis, childName, childAge, gameProgress.length, isDemoParentSession]);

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
          ageBand: getAgeBandFromAge(Number(p.age) || 6),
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

  const handleDeleteProfile = async () => {
    if (!selectedChild) return;
    try {
      const deleted = selectedChild;
      setConfirmOpen(false);
      await deleteProfile(String(deleted.id));

      const existingProfiles = playerRepository.getProfiles() as RepoProfile[];
      const filteredProfiles = existingProfiles.filter((profile) => (
        String(profile.id) !== String(deleted.id) &&
        String(profile.serverId ?? '') !== String(deleted.id)
      ));

      if (filteredProfiles.length === existingProfiles.length) {
        console.warn('[useParentDashboard] delete fallback removed 0', {
          requestedId: String(deleted.id),
          available: existingProfiles.map((profile) => ({ id: profile.id, serverId: profile.serverId ?? null })),
        });
      }

      playerRepository.saveProfiles(filteredProfiles.map((profile) => fromPlayerProfile(profile)));
      setAllChildren(filteredProfiles.map((profile) => {
        const repoProfile = profile as RepoProfile;
        const age = Number(repoProfile.age) || 6;

        return {
          id: repoProfile.id,
          name: typeof repoProfile.name === 'string' ? repoProfile.name : 'Unknown',
          avatar: typeof repoProfile.avatar === 'string' ? repoProfile.avatar : '🧒',
          age,
          ageBand: getAgeBandFromAge(age),
          synced: repoProfile.synced === true,
        } as ChildData;
      }));
      setSelectedChildId((currentSelectedId) => (
        String(currentSelectedId) === String(deleted.id) ? null : currentSelectedId
      ));

      try {
        const key = `pequemente_child_settings_${deleted.id}`;
        localStorage.removeItem(key);
      } catch (err: unknown) {
        console.warn('Failed to remove child settings from localStorage', err);
      }

      toast({
        title: 'Profile removed',
        description: `${deleted.name} was removed.`,
        action: (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              try {
                const deletedIdStr = String(deleted.id);
                const isServerBacked = !deletedIdStr.startsWith('local_');
                // Cancel the in-flight/queued deletion so the profile is not
                // filtered out of hydration after it is restored.
                if (isServerBacked) playerRepository.cancelPendingDeletion(deletedIdStr);

                const existing = playerRepository.getProfiles();
                const restored = {
                  id: deletedIdStr,
                  name: deleted.name,
                  avatar: deleted.avatar,
                  createdAt: new Date().toISOString(),
                  deviceId: 'restored',
                  synced: isServerBacked,
                  age: deleted.age,
                  dob: deleted.dob,
                  ...(isServerBacked ? { serverId: deletedIdStr } : {}),
                };
                const merged = [...existing, restored];
                playerRepository.saveProfiles(merged.map((profile) => fromPlayerProfile(profile)));
                const all = merged.map((profile) => {
                  const repoProfile = profile as RepoProfile;
                  const age = Number(repoProfile.age) || 6;
                  return {
                    id: repoProfile.id,
                    name: typeof repoProfile.name === 'string' ? repoProfile.name : 'Unknown',
                    avatar: typeof repoProfile.avatar === 'string' ? repoProfile.avatar : '🧒',
                    age,
                    ageBand: getAgeBandFromAge(age),
                  } as ChildData;
                });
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

      await handleRefresh();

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
    updates: { name: string; avatar: string; age: number; dob?: string },
    _settings: ChildSettings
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

  const handleCreateChildProfile = async (
    updates: { name: string; avatar: string; age: number; dob?: string },
    settings: ChildSettings & { allowedGames?: string[]; startingDifficulty?: 'easy' | 'medium' | 'hard' | 'expert' },
  ) => {
    try {
      const createdProfile = await createProfile(updates.name, updates.avatar, updates.age, updates.dob, 'parent-dashboard');
      saveChildProfileSettings(createdProfile.id, settings);
      setSelectedChildId(createdProfile.id);
      toast({
        title: 'Child profile created',
        description: `${updates.name} is ready to begin.`,
      });
      await handleRefresh();
    } catch (error) {
      console.error('Failed to create child profile:', error);
      toast({
        title: 'Could not create child profile',
        description: 'Please try again.',
        variant: 'destructive',
      });
      throw error;
    }
  };

  const handleResetAllSettings = () => {
    const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('pequemente_'));
    keysToRemove.forEach(k => localStorage.removeItem(k));
    toast({ title: 'Settings Reset', description: 'All settings have been cleared.' });
    window.location.reload();
  };

  const handlePinSetupComplete = async (pin: string) => {
    await setParentPin(pin);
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
    hasChildren,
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
    highlightsRange,
    setHighlightsRange,
    recommendations,
    syncStatus,
    emailVerificationRequiredForSync,
    handleRefresh,
    handleDeleteProfile,
    handleCreateChildProfile,
    handleSaveChildProfile,
    handleResetAllSettings,
    handlePinSetupComplete,
    AVAILABLE_AVATARS,
  };
}
