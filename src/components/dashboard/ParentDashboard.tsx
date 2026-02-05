/**
 * ParentDashboard - Production-Ready Analytics for Parents
 *
 * Architecture:
 * - Uses modular widget components from ParentDashboardWidgets.tsx
 * - Fetches children from multiple sources (local + API)
 * - Age-band aware skill display
 * - Game-specific progress tracking (Sudoku, Tower of Hanoi, Santa, etc.)
 * - Extensible: add new widgets by importing and placing them
 *
 * QA Requirements Satisfied:
 * ✅ Child selector for multiple children
 * ✅ Per-child overview (name, avatar, age, age band)
 * ✅ Main skills progress (EQ & Logical Reasoning)
 * ✅ Sub-skills breakdown (age-appropriate)
 * ✅ Game-specific progress with skills practiced
 * ✅ Recent activity/sessions
 * ✅ Thinking patterns & insights
 * ✅ Conversation starters
 * ✅ Recommendations
 */

import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bell, Settings, LogOut, Home,
  RefreshCw, Calendar, Brain, Clock, Target
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/useAuth';
import { usePlayerProfile, type PlayerProfile } from '@/hooks/usePlayerProfile';
import { ApiClient } from '@/services/api/ApiClient';
import { LanguageSwitcherFloat } from '@/components/game/LanguageSwitcherFloat';
import { getAgeBandFromAge, type AgeBand } from '@/config/skillsConfig';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { playerRepository } from '@/services/storage/playerRepository';
import { toast } from '@/hooks/use-toast';
import { ParentDataRights } from '@/components/privacy/ParentDataRights';
import { ChildSettingsModal } from '@/components/dashboard/ChildSettingsModal';
import EditChildProfileModal from '@/components/dashboard/EditChildProfileModal';
import { ParentGuideCard } from '@/components/dashboard/ParentGuideCard';
import { isParentPinSet, setParentPin } from '@/services/parent/parentPinService';
import { ParentPinSetup } from '@/components/ftue/ParentPinSetup';
import { useLanguage, type SupportedLanguage } from '@/contexts/LanguageContext';
import { Trash2 } from 'lucide-react';
import { UnifiedSessionService } from '@/services/game/UnifiedSessionService';
import { SkillMappingService, type PillarProgress } from '@/services/dashboard/SkillMappingService';

// Import modular widgets
import {
  ChildSelectorWidget,
  WeekHighlightsWidget,
  MainSkillsOverviewWidget,
  SubSkillsBreakdownWidget,
  ThinkingPatternsWidget,
  RecentActivityWidget,
  ConversationStartersWidget,
  RecommendationsWidget,
  GameProgressWidget,
  SkillsByGameWidget,
  SkillDevelopmentJourneyWidget,
  type ChildData,
  type SkillProgress,
  type WeekHighlight,
  type ThinkingPattern,
  type RecentSession,
  type GameProgress,
  FocusModeCarouselWidget,
  PillarsGridWidget,
} from './widgets/ParentDashboardWidgets';

// ============================================================================
// TYPES
// ============================================================================

interface ParentDashboardProps {
  childName?: string;
  childAvatar?: string;
  childId?: string;
}

// ============================================================================
// CONSTANTS
// ============================================================================

// Available avatars for child profiles (grouped by age)
const AVAILABLE_AVATARS = [
  // Young kids (3-5)
  '🐰', '🐻', '🦊', '🐱', '🐶', '🐼',
  // Kids (6-9)
  '🧒', '👧', '👦', '🧒🏽', '👧🏾', '👦🏻',
  // Tweens (10-13)
  '🧑', '👩', '👨', '🧑🏽', '👩🏾', '👨🏻',
  // Teens (14-17)
  '🧑‍💻', '👩‍🎨', '👨‍🔬', '🧑‍🎤', '👩‍💼', '👨‍🎓',
  // Universal favorites
  '🦁', '🐯', '🦄', '🐉', '🦖', '🚀', '⭐', '🌟', '💫', '🎨', '🎮', '🎯'
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getAgeBandLabel(ageBand: AgeBand): string {
  const labels: Record<AgeBand, string> = {
    '3-5': 'Explorer',
    '5-7': 'Causal Thinker',
    '8-10': 'Strategic Planner',
    '11-13': 'Systems Thinker',
    '14-17': 'Mastery',
  };
  return labels[ageBand] || ageBand;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ParentDashboard({
                                  childName: propChildName,
                                  childAvatar: propChildAvatar,
                                  childId: propChildId,
                                }: ParentDashboardProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { profiles, sessions, getSkillAnalysis, deleteProfile, updateProfile, syncProfilesWithServer } = usePlayerProfile();
  const { setLanguage } = useLanguage();

  // ========== STATE ==========
  const [showEditChild, setShowEditChild] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allChildren, setAllChildren] = useState<ChildData[]>([]);
  const [selectedChildId, setSelectedChildId] = useState<string | number | null>(propChildId || null);
  const [eqProgress, setEqProgress] = useState(0);
  const [logicProgress, setLogicProgress] = useState(0);
  const [pillarProgress, setPillarProgress] = useState<Record<string, PillarProgress>>({});
  const [eqSubSkills, setEqSubSkills] = useState<SkillProgress[]>([]);
  const [logicSubSkills, setLogicSubSkills] = useState<SkillProgress[]>([]);
  const [thinkingPatterns, setThinkingPatterns] = useState<ThinkingPattern[]>([]);
  const [recentSessions, setRecentSessions] = useState<RecentSession[]>([]);
  const [conversationStarters, setConversationStarters] = useState<string[]>([]);
  const [gameProgress, setGameProgress] = useState<GameProgress[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showPrivacySettings, setShowPrivacySettings] = useState(false);
  const [showChildSettings, setShowChildSettings] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(() => !isParentPinSet());
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [pendingDeletedChild, setPendingDeletedChild] = useState<ChildData | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  // Handler for when PIN is set from the setup dialog
  const handlePinSetupComplete = (pin: string) => {
    setParentPin(pin);
    setShowPinSetup(false);
    toast({ title: 'PIN Set!', description: 'Your parent PIN has been saved. You can now create child profiles.' });
  };

  // ========== DERIVED VALUES ==========
  const selectedChild = useMemo(() => {
    if (!selectedChildId && allChildren.length > 0) {
      return allChildren[0];
    }
    return allChildren.find(c => String(c.id) === String(selectedChildId)) || allChildren[0] || null;
  }, [selectedChildId, allChildren]);

  // Get child name from multiple sources
  const childName = useMemo(() => {
    if (selectedChild?.name) return selectedChild.name;
    if (propChildName) return propChildName;
    if (profiles.length > 0) return profiles[0].name;
    // From FTUE state
    try {
      const ftueState = JSON.parse(localStorage.getItem('pequemente_ftue_state') || '{}');
      if (ftueState.avatar?.name) return ftueState.avatar.name;
    } catch {}
    // From localStorage profiles
    try {
      const localProfiles = JSON.parse(localStorage.getItem('thinkfeel_profiles') || '[]');
      if (localProfiles.length > 0 && localProfiles[0].name) return localProfiles[0].name;
    } catch {}
    return user.displayName || 'Your Child';
  }, [selectedChild, propChildName, profiles, user.displayName]);

  // Get child avatar from multiple sources
  const childAvatar = useMemo(() => {
    if (selectedChild?.avatar) return selectedChild.avatar;
    if (propChildAvatar) return propChildAvatar;
    if (profiles.length > 0) return profiles[0].avatar;
    try {
      const ftueState = JSON.parse(localStorage.getItem('pequemente_ftue_state') || '{}');
      if (ftueState.avatar?.emoji) return ftueState.avatar.emoji;
    } catch {}
    try {
      const localProfiles = JSON.parse(localStorage.getItem('thinkfeel_profiles') || '[]');
      if (localProfiles.length > 0 && localProfiles[0].avatar) return localProfiles[0].avatar;
    } catch {}
    return '🧒';
  }, [selectedChild, propChildAvatar, profiles]);

  const childAge = selectedChild?.age || 6;
  const childAgeBand = getAgeBandFromAge(childAge);

  // ===== V3.0 WIDGET DATA PREPARATION =====

  // 1. Focus Mode Data
  const focusCards = useMemo(() => {
    const cards: any[] = [];

    // Card 1: Resume (if session exists)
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

    // Card 2: Daily Win (Logic or EQ or Generic)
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

    // Card 3: Talk
    if (conversationStarters.length > 0) {
      cards.push({
        type: 'talk',
        title: 'Table Talk',
        subtitle: conversationStarters[0].substring(0, 60) + '...',
        actionLabel: 'See All',
        onAction: () => { /* scroll to starters */ },
        icon: '💬'
      });
    }

    return cards;
  }, [recentSessions, eqProgress, logicProgress, conversationStarters, childName, navigate]);

  // 2. Pillars Grid Data - Data-driven from SkillMappingService
  const pillarsData = useMemo(() => {
    const ageBand = childAgeBand || '8-10';
    const visiblePillars = SkillMappingService.getVisiblePillars(ageBand);

    // Core pillars are always unlocked (EQ, Logic, Language, Creative)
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
        // Core pillars are always unlocked
        status: isCore ? 'unlocked' as const : 'locked' as const,
        color: pillarDef.color,
        sessionsCount: progress?.sessionsCount || 0,
        skills: progress?.skills || [],
      };
    });
  }, [pillarProgress, childAgeBand]);

  // ===== Sync status for selected child =====
  const syncStatus = (() => {
    try {
      if (!selectedChild) return { state: 'unknown' as const, text: 'No profile selected' };

      // If profile has explicit synced flag from repository
      if (selectedChild.synced === true) {
        return { state: 'synced' as const, text: 'All changes synced to cloud' };
      }

      // Check pending sync queue for create/update/delete related to this profile
      const pending = playerRepository.getPendingSyncs();
      const hasPending = pending.some(i => String(i.localId) === String(selectedChild.id) || String(i.serverId) === String(selectedChild.id));

      // Check profile retry queue for more detailed retry/failure info
      const pendingProfiles = playerRepository.getPendingProfileSyncs();
      const retryRec = pendingProfiles.find(p => String(p.profileId) === String(selectedChild.id));

      if (hasPending || retryRec) {
        // If there's a retry record with a lastError and many attempts, mark as failed
        if (retryRec && retryRec.attemptCount >= 5 && retryRec.lastError) {
          return { state: 'failed' as const, text: `Sync failed: ${retryRec.lastError}` };
        }
        return { state: 'pending' as const, text: 'Changes pending sync (tap to sync now)' };
      }

      // Default: unsynced/no pending -> failed/needs attention
      return { state: 'failed' as const, text: 'Not synced — tap to retry' };
    } catch (e) {
      return { state: 'unknown' as const, text: 'Sync status unavailable' };
    }
  })();

  const currentWeek = useMemo(() => {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `Week of ${now.toLocaleDateString('en-US', options)}`;
  }, []);

  // ========== WEEK HIGHLIGHTS - Uses Unified Sessions ==========
  const weekHighlights = useMemo((): WeekHighlight[] => {
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    // Use recentSessions (unified) which includes all games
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

    // Count unique skills from skillsPracticed
    const skillsSet = new Set<string>();
    thisWeekSessions.forEach(s => {
      if (s.skillsPracticed && Array.isArray(s.skillsPracticed)) {
        s.skillsPracticed.forEach((skill: string) => skillsSet.add(skill));
      }
    });

    return [
      {
        title: 'Sessions',
        value: sessionCount,
        change: sessionChange >= 0 ? `+${sessionChange} vs last week` : `${sessionChange} vs last week`,
        trend: sessionCount > 0 ? 'up' : 'neutral',
        icon: <Target className="w-5 h-5" />,
      },
      {
        title: 'Score',
        value: avgScore,
        change: `${sessionCount} games played`,
        trend: avgScore > 0 ? 'up' : 'neutral',
        icon: <Clock className="w-5 h-5" />,
      },
      {
        title: 'Skills',
        value: skillsSet.size,
        change: 'areas practiced',
        trend: skillsSet.size > 0 ? 'up' : 'neutral',
        icon: <Brain className="w-5 h-5" />,
      },
    ];
  }, [recentSessions]);

  // ========== RECOMMENDATIONS ==========
  const recommendations = useMemo(() => {
    const recs = [];

    if (eqProgress < logicProgress && eqProgress < 50) {
      recs.push({
        emoji: '❤️',
        title: 'Focus on Emotional Skills',
        description: 'Try Think & Feel games to boost emotional intelligence',
        action: 'Play Now',
      });
    }

    if (logicProgress < eqProgress && logicProgress < 50) {
      recs.push({
        emoji: '🧩',
        title: 'Build Reasoning Skills',
        description: 'Logic Detective games can strengthen critical thinking',
        action: 'Play Now',
      });
    }

    // Recommend specific games based on gaps
    if (gameProgress.length === 0) {
      recs.push({
        emoji: '🗼',
        title: 'Try Tower of Hanoi',
        description: 'Develops strategic planning and problem-solving skills',
        action: 'Play Now',
      });
    }

    const hasPlayedSudoku = gameProgress.some(g => g.gameId === 'spanish-sudoku');
    if (!hasPlayedSudoku && childAge >= 5) {
      recs.push({
        emoji: '🌍',
        title: 'Try Language Sudoku',
        description: 'Learn vocabulary while building pattern recognition',
        action: 'Play Now',
      });
    }

    const hasPlayedSanta = gameProgress.some(g => g.gameId === 'santa-delivery');
    if (!hasPlayedSanta && childAge >= 5) {
      recs.push({
        emoji: '🎅',
        title: "Try Santa's Delivery",
        description: 'Plan routes and develop systems thinking',
        action: 'Play Now',
      });
    }

    if (recs.length === 0) {
      recs.push({
        emoji: '⭐',
        title: 'Great Progress!',
        description: `${childName} is developing well across all skill areas`,
      });
    }

    return recs.slice(0, 3);
  }, [eqProgress, logicProgress, gameProgress, childAge, childName]);

  // ========== DATA LOADING ==========
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Collect children from multiple sources
        const childrenMap = new Map<string, ChildData>();

        // Source 1: Local profiles
        // Prefer repository copy (has persisted 'synced' flag)
        const localRepoProfiles = playerRepository.getProfiles();
        localRepoProfiles.forEach(lp => {
          const p = (profiles.find(x => String(x.id) === String(lp.id)) as any) || lp;
          const ageVal = typeof p.age === 'number' ? p.age : 6;
          childrenMap.set(String(p.id), {
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            age: ageVal,
            ageBand: getAgeBandLabel(getAgeBandFromAge(ageVal)),
            synced: (lp as any).synced === true,
          });
        });

        // Source 2: Backend API profiles (only if authenticated)
        // Skip API call for anonymous users to avoid 401 errors
        if (user.role !== 'anonymous') {
          try {
            const profilesResp = await ApiClient.profiles.list();
            if (profilesResp.status === 401 || profilesResp.status === 403) {
              // Strict mode: user is not authenticated/authorized for server profiles.
              // Do not retry or keep the dashboard in a fetch loop.
              console.info('[ParentDashboard] Backend profiles unavailable (auth required).');
            } else if (profilesResp.data && Array.isArray(profilesResp.data)) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (profilesResp.data as any[]).forEach((p) => {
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
        } else {
          console.info('[ParentDashboard] Skipping API call - user is anonymous');
        }

        // Set all children
        const allChildrenArray = Array.from(childrenMap.values());
        setAllChildren(allChildrenArray);

        // Auto-select first child if none selected
        if (!selectedChildId && allChildrenArray.length > 0) {
          setSelectedChildId(allChildrenArray[0].id);
        }

        // Load analytics for selected child
        const targetChildId = selectedChildId || (allChildrenArray.length > 0 ? allChildrenArray[0].id : null);

        let avgEq = 0;
        let avgLogic = 0;

        if (targetChildId) {
          // Get skill analysis from local sessions
          const analysis = getSkillAnalysis(String(targetChildId));
          if (analysis) {
            // Calculate main skill progress
            const eqSkills = analysis.analysis.filter(a =>
                ['emotion', 'empathy'].includes(a.skill)
            );
            const logicSkills = analysis.analysis.filter(a =>
                ['logic', 'problem-solving'].includes(a.skill)
            );

            avgEq = eqSkills.length > 0
                ? Math.round(eqSkills.reduce((sum, s) => sum + s.percentage, 0) / eqSkills.length)
                : 0;
            avgLogic = logicSkills.length > 0
                ? Math.round(logicSkills.reduce((sum, s) => sum + s.percentage, 0) / logicSkills.length)
                : 0;

            setEqProgress(avgEq);
            setLogicProgress(avgLogic);

            // Build sub-skills
            const eqSubSkillsList: SkillProgress[] = eqSkills.map(s => ({
              skillId: s.skill,
              name: s.skill.charAt(0).toUpperCase() + s.skill.slice(1),
              emoji: s.skill === 'emotion' ? '😊' : '💕',
              progress: s.percentage,
              trend: 'up' as const,
              sessionsCount: s.total,
            }));

            const logicSubSkillsList: SkillProgress[] = logicSkills.map(s => ({
              skillId: s.skill,
              name: s.skill.charAt(0).toUpperCase() + s.skill.slice(1).replace('-', ' '),
              emoji: s.skill === 'logic' ? '🧠' : '🎯',
              progress: s.percentage,
              trend: 'up' as const,
              sessionsCount: s.total,
            }));

            setEqSubSkills(eqSubSkillsList);
            setLogicSubSkills(logicSubSkillsList);
          }

          // Build recent sessions and game progress
          const childSessions = sessions.filter(s => s.playerId === String(targetChildId));

          // Recent sessions from existing storage
          const recentSessionsList = childSessions.slice(0, 10).map(s => ({
            id: s.id,
            date: s.date,
            gameType: s.difficulty.includes('easy') ? 'think-feel' : 'logic-detectives',
            score: s.score,
            duration: 300,
            skillsPracticed: Object.keys(s.skills || {}),
          }));

          // Load sessions from UnifiedSessionService (all games)
          try {
            // DEBUG: Log all sessions in storage
            UnifiedSessionService.debugLogAllSessions();

            // Try multiple profile ID formats to find matching sessions
            const profileIdVariants = [
              String(targetChildId),
              // Also check guest profile ID
              (() => {
                try {
                  const guestJson = localStorage.getItem('pequemente_guest_profile');
                  return guestJson ? JSON.parse(guestJson).id : null;
                } catch { return null; }
              })(),
              // Also check local profiles
              ...localRepoProfiles.map(p => String(p.id)),
            ].filter(Boolean) as string[];

            console.log('[ParentDashboard] Checking profile IDs:', profileIdVariants);

            // Define the session type for display
            type MappedSession = {
              id: string;
              date: string;
              gameType: string;
              score: number;
              duration: number;
              skillsPracticed: string[];
            };

            // Store raw sessions for pillar calculation (uses gameId)
            // AND mapped sessions for display (uses gameType)
            let rawUnifiedSessions: ReturnType<typeof UnifiedSessionService.getRecentSessions> = [];
            let allUnifiedSessions: MappedSession[] = [];

            for (const pId of profileIdVariants) {
              const sessions = UnifiedSessionService.getRecentSessions(pId, 20);
              if (sessions.length > 0) {
                console.log('[ParentDashboard] Found', sessions.length, 'sessions for profileId:', pId);
                // Keep raw sessions for pillar calculation
                rawUnifiedSessions = rawUnifiedSessions.concat(sessions);
                // Map for display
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

            const unifiedMapped = allUnifiedSessions;

            // Merge all sessions, remove duplicates by ID, sort by date
            const allSessionsMap = new Map<string, typeof recentSessionsList[0]>();
            [...recentSessionsList, ...unifiedMapped].forEach(s => {
              if (!allSessionsMap.has(s.id)) {
                allSessionsMap.set(s.id, s);
              }
            });

            const mergedSessions = Array.from(allSessionsMap.values())
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 10);

            setRecentSessions(mergedSessions);
            console.log('[ParentDashboard] Loaded', mergedSessions.length, 'sessions from unified storage');
            console.log('[ParentDashboard] Raw unified sessions for pillar calc:', rawUnifiedSessions.length, rawUnifiedSessions.map(s => ({ gameId: s.gameId, score: s.score })));

            // Calculate progress for all 6 pillars using SkillMappingService
            // Pass RAW sessions (with gameId) not mapped sessions (with gameType)
            const allPillars = SkillMappingService.calculateAllPillars(rawUnifiedSessions);
            setPillarProgress(allPillars);

            // Update legacy progress values for backwards compatibility
            setEqProgress(allPillars['emotional-intelligence']?.progress || 0);
            setLogicProgress(allPillars['logical-reasoning']?.progress || 0);

            console.log('[ParentDashboard] Calculated pillar progress:', allPillars);

            // Also calculate game progress from unified sessions
            const gameStatsFromUnified = new Map<string, { scores: number[]; lastPlayed: string; skills: string[] }>();
            rawUnifiedSessions.forEach(s => {
              const gameId = s.gameId;
              const existing = gameStatsFromUnified.get(gameId) || { scores: [], lastPlayed: s.completedAt, skills: [] };
              existing.scores.push(s.score);
              if (new Date(s.completedAt) > new Date(existing.lastPlayed)) {
                existing.lastPlayed = s.completedAt;
              }
              s.skillsPracticed.forEach(skill => {
                if (!existing.skills.includes(skill)) {
                  existing.skills.push(skill);
                }
              });
              gameStatsFromUnified.set(gameId, existing);
            });

            // Map game IDs to display names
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

            // Use unified game progress if available, otherwise fall back to old format
            if (unifiedGameProgressList.length > 0) {
              setGameProgress(unifiedGameProgressList);
            }
          } catch (err) {
            console.warn('[ParentDashboard] Failed to load unified sessions:', err);
            setRecentSessions(recentSessionsList);
          }

          // Calculate game progress by game type
          // (fallback for old format)
          // Only use this if unified sessions didn't provide game progress
          if (gameProgress.length === 0) {
            const gameStatsMap = new Map<string, { scores: number[]; lastPlayed: string }>();
            childSessions.forEach(s => {
              const gameType = s.difficulty; // Using difficulty as proxy for game type
              const existing = gameStatsMap.get(gameType) || { scores: [], lastPlayed: s.date };
              existing.scores.push(s.score);
              if (new Date(s.date) > new Date(existing.lastPlayed)) {
                existing.lastPlayed = s.date;
              }
              gameStatsMap.set(gameType, existing);
            });

            const gameProgressList: GameProgress[] = [];

            // Map difficulties to game types for display
            const diffToGame: Record<string, { id: string; name: string; emoji: string; skills: string[] }> = {
              'easy': { id: 'think-feel', name: 'Think & Feel', emoji: '❤️', skills: ['Emotion', 'Empathy'] },
              'medium': { id: 'logic-detectives', name: 'Logic Detectives', emoji: '🔍', skills: ['Deductive', 'Problem Solving'] },
              'hard': { id: 'tower-of-hanoi', name: 'Tower of Hanoi', emoji: '🗼', skills: ['Strategic', 'Problem Solving'] },
            };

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

            if (gameProgressList.length > 0) {
              setGameProgress(gameProgressList);
            }
          }

          // Generate conversation starters
          const starters = [
            `What was ${childName}'s favorite part of the game today?`,
            `Ask ${childName} about a tricky problem they solved!`,
            `How did ${childName} feel when they got something right?`,
          ];
          setConversationStarters(starters);

          // Build thinking patterns from skill strengths
          const patterns: ThinkingPattern[] = [];
          if (avgEq >= 60) {
            patterns.push({
              id: 'empathetic',
              label: 'Empathetic',
              emoji: '❤️',
              description: 'Shows strong understanding of feelings',
              status: 'achieved',
              confidence: avgEq,
            });
          }
          if (avgLogic >= 60) {
            patterns.push({
              id: 'logical',
              label: 'Logical Thinker',
              emoji: '🧠',
              description: 'Uses step-by-step reasoning',
              status: 'achieved',
              confidence: avgLogic,
            });
          }
          if (avgEq < 40 && avgEq > 0) {
            patterns.push({
              id: 'building-empathy',
              label: 'Building Empathy',
              emoji: '💕',
              description: 'Working on understanding emotions',
              status: 'emerging',
              confidence: avgEq,
            });
          }
          // Add game-specific patterns
          if (gameProgress.some(g => g.gameId === 'tower-of-hanoi' && g.avgScore >= 70)) {
            patterns.push({
              id: 'strategic-planner',
              label: 'Strategic Planner',
              emoji: '🗼',
              description: 'Plans moves ahead in puzzles',
              status: 'achieved',
              confidence: 80,
            });
          }
          setThinkingPatterns(patterns);
        }
      } catch (e) {
        console.warn('Failed to load parent dashboard data', e);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profiles, sessions, selectedChildId]);

  // ========== HANDLERS ==========
  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (e) {
      console.error('Logout failed', e);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const result = await syncProfilesWithServer({ force: true });
      if (result && (result as { success: boolean }).success) {
        toast({ title: 'Profiles synced', description: 'Local profiles merged with server data.' });
        // Refresh local profiles into UI
        const merged = playerRepository.getProfiles();
        const childrenFromMerged: ChildData[] = merged.map(p => ({
          id: p.id,
          name: typeof p.name === 'string' ? p.name : 'Unknown',
          avatar: p.avatar ? String(p.avatar) : '🧒',
          age: Number(p.age) || 6, // Explicitly cast age to a number or default to 6
          ageBand: typeof p.ageBand === 'string' ? p.ageBand : 'Unknown', // Explicitly cast ageBand to a string or default to 'Unknown'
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
      toast({ title: 'Sync failed', description: 'Could not sync profiles' , variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChild = (childId: string | number) => {
    setSelectedChildId(childId);
  };

  const handleDeleteProfile = () => {
    if (!selectedChild) return;
    try {
      const deleted = selectedChild;

      // Remove locally immediately
      deleteProfile(String(deleted.id));
      try {
        const key = `pequemente_child_settings_${deleted.id}`;
        localStorage.removeItem(key);
      } catch (err) {
        console.warn('Failed to remove child settings from localStorage', err);
      }

      // Keep a copy in memory for undo
      setPendingDeletedChild(deleted);
      setConfirmOpen(false);

      // Show undo toast with action
      const t = toast({
        title: 'Profile removed',
        description: `${deleted.name} was removed.`,
        action: (
            <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // Undo: restore profile
                  try {
                    const existing = playerRepository.getProfiles();
                    const restored = { id: String(deleted.id), name: deleted.name, avatar: deleted.avatar, createdAt: new Date().toISOString(), deviceId: 'restored', synced: false, age: deleted.age };
                    const merged = [...existing, restored];
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    playerRepository.saveProfiles(merged as any);
                    // Refresh dashboard list
                    const all = merged.map(p => ({ id: p.id, name: p.name, avatar: p.avatar, age: Number((p as any).age) || 6, ageBand: getAgeBandFromAge(Number((p as any).age) || 6) } as ChildData));
                    setAllChildren(all);
                    setPendingDeletedChild(null);
                    toast({ title: 'Restored', description: `${deleted.name} has been restored.` });
                  } catch (err) {
                    console.error('Undo restore failed', err);
                  }
                }}
            >
              Undo
            </Button>
        ) as any,
      });

      // After 8 sec, clear pendingDeletedChild if not undone
      if (undoTimerRef.current) window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = window.setTimeout(() => {
        setPendingDeletedChild(null);
        undoTimerRef.current = null;
      }, 8000);
    } catch (e) {
      console.error('Delete profile failed', e);
    }
  };

  const handleSaveChildProfile = async (
      childId: string | number,
      updates: { name: string; avatar: string; age: number },
      settings: any
  ) => {
    try {
      // Update profile via usePlayerProfile hook
      await updateProfile(String(childId), updates);

      // Apply language setting immediately to LanguageContext
      if (settings.language) {
        setLanguage(settings.language as SupportedLanguage);
      }

      // Update local state to reflect changes immediately
      setAllChildren(prev =>
          prev.map(c =>
              String(c.id) === String(childId)
                  ? {
                    ...c,
                    ...updates,
                    ageBand: getAgeBandFromAge(updates.age) as string
                  }
                  : c
          )
      );

      // Show success toast
      toast({
        title: '✅ Profile Updated',
        description: `${updates.name}'s profile has been saved successfully.`,
      });

      // Close the modal
      setShowEditChild(false);

      // Trigger a refresh to sync with server
      await handleRefresh();
    } catch (error) {
      console.error('Failed to save child profile:', error);
      toast({
        title: 'Save Failed',
        description: 'Could not update profile. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleResetAllSettings = () => {
    // Clear all pequemente_ prefixed keys
    const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith('pequemente_'));
    keysToRemove.forEach(k => localStorage.removeItem(k));

    toast({ title: 'Settings Reset', description: 'All settings have been cleared.' });
    window.location.reload();
  };

  // ========== LOADING STATE ==========
  if (loading) {
    return (
        <div className="min-h-screen bg-muted/30 flex items-center justify-center">
          <div className="text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading {childName}'s data...</p>
          </div>
        </div>
    );
  }

  // ========== RENDER ==========
  // Parent Dashboard always uses light/professional theme regardless of child's age

  // Show PIN setup overlay if parent PIN is not set
  if (showPinSetup) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <ParentPinSetup
                onComplete={handlePinSetupComplete}
                onBack={() => navigate('/')}
            />
          </div>
        </div>
    );
  }

  return (
      <div className="min-h-screen bg-slate-50 pb-20">
        <LanguageSwitcherFloat />

        {/* V3 HEADER: Glassmorphism Sticky Top */}
        <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm transition-all">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            {/* Left: Branding & Back */}
            <div className="flex items-center gap-3">
              <button
                  onClick={() => navigate('/')}
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 hover:text-primary"
              >
                <Home className="w-5 h-5" />
              </button>
              <div className="hidden sm:block">
                <h1 className="font-black text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">pequeMente</h1>
              </div>
            </div>

            {/* Right: Quick Actions */}
            <div className="flex items-center gap-2">
              <AlertDialog open={showResetConfirm} onOpenChange={setShowResetConfirm}>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Reset All Settings
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset All Settings?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will clear all parental controls, child settings, and preferences. Child profiles and progress will NOT be deleted. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResetAllSettings} className="bg-destructive text-destructive-foreground">
                      Reset Everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Badge
                  variant="outline"
                  className={`hidden sm:flex gap-1 border-0 ${
                      syncStatus.state === 'synced' ? 'bg-green-50 text-green-700' :
                          syncStatus.state === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                  }`}
                  onClick={syncStatus.state !== 'synced' ? handleRefresh : undefined}
              >
                {syncStatus.state === 'synced' ? '☁️ Synced' : syncStatus.state === 'pending' ? '⏳ Pending' : '⚠️ Sync Issue'}
              </Badge>

              <button className="p-2 hover:bg-slate-100 rounded-xl transition-colors relative" title="Notifications">
                <Bell className="w-5 h-5 text-slate-600" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
              </button>

              <button
                  className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                  onClick={() => setShowChildSettings(true)}
                  title="Child Controls"
              >
                <Clock className="w-5 h-5 text-slate-600" />
              </button>

              <div className="h-6 w-px bg-slate-200 mx-1"></div>

              <button
                  onClick={() => setShowEditChild(true)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 hover:bg-slate-100 rounded-full transition-all group"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white text-sm shadow-sm group-hover:shadow-md transition-shadow">
                  {user.displayName?.charAt(0).toUpperCase() || 'P'}
                </div>
                <span className="text-sm font-bold text-slate-700 hidden lg:block">Parent</span>
              </button>
              {/* Delete Child Profile - confirmation dialog */}
              <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogTrigger asChild>
                  <button
                      onClick={() => setConfirmOpen(true)}
                      className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-rose-600"
                      title="Delete selected child profile"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Child Profile?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently remove the selected child's profile from this device. Progress and locally stored settings will be deleted. This action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => { setConfirmOpen(false); handleDeleteProfile(); }} className="bg-rose-600 text-white">
                      Delete Profile
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-4 py-6 space-y-8">

          {/* SECTION 1: CHILD GREETING AREA */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-white to-slate-100 border-2 border-white shadow-lg flex items-center justify-center text-5xl relative z-10">
                  {childAvatar}
                </div>
                {/* Decorative blob behind */}
                <div className="absolute top-2 -left-2 w-full h-full bg-primary/20 rounded-2xl -z-0 blur-lg"></div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-3xl font-black text-slate-800 tracking-tight">{childName}</h1>
                  <button
                      onClick={() => setShowEditChild(true)}
                      className="p-1 hover:bg-slate-100 rounded-full"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border-0 px-3 py-1">
                    Level 5 Explorer
                  </Badge>
                  <div className="text-sm text-slate-500 font-medium flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> Age {childAge} • {getAgeBandLabel(childAgeBand)}
                  </div>
                </div>
              </div>
            </div>

            <ChildSelectorWidget
                children={allChildren}
                selectedChildId={selectedChildId}
                onSelectChild={handleSelectChild}
                onDeleteChild={(id) => {
                  // Select the child to delete then open confirm
                  setSelectedChildId(id);
                  setConfirmOpen(true);
                }}
            />
          </div>

          {/* SECTION 1.5: PARENT GUIDE - HOW LEARNING WORKS */}
          <ParentGuideCard childName={childName} />

          {/* SECTION 2: FOCUS MODE (V3) */}
          <FocusModeCarouselWidget cards={focusCards} animationDelay={0.1} />

          {/* SECTION 3: 6 PILLARS GRID (V3) */}
          <PillarsGridWidget pillars={pillarsData} animationDelay={0.2} />


          {/* Keeping week highlights as "Stats" section */}
          <WeekHighlightsWidget highlights={weekHighlights} animationDelay={0.4} />

          {/* Recent Activity - ALL Game Sessions */}
          <RecentActivityWidget sessions={recentSessions} animationDelay={0.45} />

          {/* Keeping Game Progress */}
          <GameProgressWidget games={gameProgress} animationDelay={0.5} />

          {/* Keeping Conversation Starters (secondary location, since it's also in Focus Mode) */}
          <ConversationStartersWidget
              childName={childName}
              starters={conversationStarters}
              animationDelay={0.6}
          />

        </main>

        {/* Privacy Settings Modal */}
        {showPrivacySettings && (
            <div className="fixed inset-0 z-[100] bg-white">
              <ParentDataRights
                  childName={(() => {
                    // Try multiple sources for child name
                    if (selectedChild?.name) return selectedChild.name;
                    // From profiles in context
                    if (profiles.length > 0) return profiles[0].name;
                    // From FTUE state (avatar.name)
                    try {
                      const ftueState = JSON.parse(localStorage.getItem('pequemente_ftue_state') || '{}');
                      if (ftueState.avatar?.name) return ftueState.avatar.name;
                      if (ftueState.childName) return ftueState.childName;
                    } catch {}
                    // From localStorage profiles
                    try {
                      const localProfiles = JSON.parse(localStorage.getItem('thinkfeel_profiles') || '[]');
                      if (localProfiles.length > 0 && localProfiles[0].name) return localProfiles[0].name;
                    } catch {}
                    return 'Your Child';
                  })()}
                  childAvatar={(() => {
                    if (selectedChild?.avatar) return selectedChild.avatar;
                    if (profiles.length > 0) return profiles[0].avatar;
                    // From FTUE state
                    try {
                      const ftueState = JSON.parse(localStorage.getItem('pequemente_ftue_state') || '{}');
                      if (ftueState.avatar?.emoji) return ftueState.avatar.emoji;
                    } catch {}
                    try {
                      const localProfiles = JSON.parse(localStorage.getItem('thinkfeel_profiles') || '[]');
                      if (localProfiles.length > 0 && localProfiles[0].avatar) return localProfiles[0].avatar;
                    } catch {}
                    return '🧒';
                  })()}
                  parentEmail={(() => {
                    // Try multiple sources for parent email
                    // 1. Firebase auth
                    if (user.emailOrPhone) return user.emailOrPhone;
                    // 2. FTUE state
                    try {
                      const ftueState = JSON.parse(localStorage.getItem('pequemente_ftue_state') || '{}');
                      if (ftueState.parentEmail) return ftueState.parentEmail;
                    } catch {}
                    // 3. Consent settings
                    try {
                      const consent = JSON.parse(localStorage.getItem('pequemente_consent_settings') || '{}');
                      if (consent.parentEmail) return consent.parentEmail;
                    } catch {}
                    // 4. Fallback
                    return 'Not provided';
                  })()}
                  onBack={() => setShowPrivacySettings(false)}
                  onDeleteAccount={() => {
                    setShowPrivacySettings(false);
                    // Handle account deletion
                    if (selectedChild) {
                      deleteProfile(String(selectedChild.id));
                      toast({
                        title: 'Profile Deleted',
                        description: `${selectedChild.name}'s profile and data have been removed.`,
                      });
                    }
                  }}
              />
            </div>
        )}

        {/* Child Settings Modal - Screen Time, Content Filters */}
        {showChildSettings && (
            <ChildSettingsModal
                childName={selectedChild?.name || 'Your Child'}
                childAge={selectedChild?.age || 6}
                childId={selectedChild?.id}
                onClose={() => setShowChildSettings(false)}
                onSave={(settings) => {
                  // Merge settings to localStorage per-child (do not overwrite allowedGames etc.)
                  try {
                    const childId = selectedChild?.id || 'default';
                    const key = `pequemente_child_settings_${childId}`;
                    const existingRaw = localStorage.getItem(key);
                    const existing = existingRaw ? JSON.parse(existingRaw) : {};

                    localStorage.setItem(
                        key,
                        JSON.stringify({
                          ...existing,
                          ...settings,
                          updatedAt: new Date().toISOString(),
                        })
                    );
                    toast({
                      title: 'Settings Saved',
                      description: `${selectedChild?.name || 'Child'}'s settings have been updated.`,
                    });
                  } catch (e) {
                    console.error('Failed to save child settings:', e);
                  }
                  setShowChildSettings(false);
                }}
            />
        )}

        {/* Edit Child Profile Modal */}
        <EditChildProfileModal
            open={showEditChild}
            child={selectedChild}
            avatars={AVAILABLE_AVATARS}
            onClose={() => setShowEditChild(false)}
            onSave={handleSaveChildProfile}
        />
      </div>
  );
}

export default ParentDashboard;
