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

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings, Home, RefreshCw, Calendar, Trash2, Wand2, Brain, UserPlus, LogOut
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/useAuth';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';
import { ParentDataRights } from '@/components/privacy/ParentDataRights';
import { ChildSettingsModal } from '@/components/dashboard/ChildSettingsModal';
import EditChildProfileModal from '@/components/dashboard/EditChildProfileModal';
import { ParentPinSetup } from '@/components/ftue/ParentPinSetup';
import { AVAILABLE_AVATARS, getAgeBandLabel } from '@/components/dashboard/parent/parentDashboardUtils';
import {
  FocusModeCarouselWidget,
  ConversationStartersWidget,
} from './widgets/ParentDashboardWidgets';
import { ChildStoryBubbles } from './widgets/ChildStoryBubbles';
import { PillarRingGrid } from './widgets/PillarRingGrid';
import { LanguageBeeLevelProgressWidget } from './widgets/LanguageBeeLevelProgressWidget';
import { RecentActivityCard } from './widgets/RecentActivityCard';
import { BottomNav } from './widgets/BottomNav';
import type { ParentDashboardProps } from '@/components/dashboard/parent/parentDashboardTypes';
import { useParentDashboard } from '@/components/dashboard/hooks/useParentDashboard';
import { HighlightsWidget } from '@/components/dashboard/widgets/highlights/HighlightsWidget';
import { useCloudSyncContext } from '@/contexts/CloudSyncContext';
import SyncIndicator from '@/components/ui/SyncIndicator';
import { MissionAuthorModal } from '@/components/dashboard/parent/MissionAuthorModal';
import { LogoutDialog } from '@/components/dashboard/LogoutDialog';
import { ModeSwitch } from '@/components/auth/ModeSwitch';
import { InstallAppButton } from '@/pwa/InstallAppButton';
import { PinGate } from '@/components/auth/PinGate';
import { useChildRealtime } from '@/hooks/useChildRealtime';
import type { MissionSpec } from '@pequemente/pedagogy';
import {
  isParentPortalEnabled,
  isDemoParentSession,
  getParentEmailFromFtueState,
  saveChildSettings,
} from './parentDashboardStorage';
import { PARENT_PIN_STATUS_CHANGED_EVENT, isParentPinSet, isParentPinVerifiedRecently } from '@/services/parent/parentPinService';

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function ParentDashboard({
                                  childName: propChildName,
                                  childAvatar: propChildAvatar,
                                  childId: propChildId,
                                }: ParentDashboardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    loading,
    allChildren,
    selectedChildId,
    setSelectedChildId,
    recentSessions,
    showEditChild,
    setShowEditChild,
    showPrivacySettings,
    setShowPrivacySettings,
    showChildSettings,
    setShowChildSettings,
    showPinSetup,
    hasChildren,
    confirmOpen,
    setConfirmOpen,
    childName,
    childAvatar,
    childAge,
    childAgeBand,
    focusCards,
    pillarsData,
    weekHighlights,
    conversationStarters,
    highlightsRange,
    setHighlightsRange,
    syncStatus,
    emailVerificationRequiredForSync,
    handleRefresh,
    handleDeleteProfile,
    handleCreateChildProfile,
    handleSaveChildProfile,
    handlePinSetupComplete,
  } = useParentDashboard({ childName: propChildName, childAvatar: propChildAvatar, childId: propChildId });

  // CloudSyncContext integration
  const {
    syncStatus: cloudSyncStatus,
    lastSyncedAt,
    forceSync,
    isOffline,
  } = useCloudSyncContext();

  const selectedChild = useMemo(() => allChildren.find(c => String(c.id) === String(selectedChildId)) || null, [allChildren, selectedChildId]);

  const childAgeLabel = getAgeBandLabel(childAgeBand);

  // Mission Author state
  const [showMissionAuthor, setShowMissionAuthor] = useState(false);
  const [_savedMissions, setSavedMissions] = useState<MissionSpec[]>([]);
  const [isCreatingChild, setIsCreatingChild] = useState(false);
  const [latestRealtimeAt, setLatestRealtimeAt] = useState<string | null>(null);
  const [isPinUnlocked, setIsPinUnlocked] = useState(() => isParentPinVerifiedRecently());
  const [showLogout, setShowLogout] = useState(false);
  const isPortalEnabled = isParentPortalEnabled();
  const isDemoSession = isDemoParentSession();
  const [hasParentPin, setHasParentPin] = useState(() => {
    if (isDemoSession) return true;

    try {
      return isParentPinSet();
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const refreshParentPin = () => {
      if (isDemoSession) {
        setHasParentPin(true);
        return;
      }

      try {
        setHasParentPin(isParentPinSet());
      } catch {
        setHasParentPin(false);
      }
    };

    refreshParentPin();
    window.addEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshParentPin);
    return () => window.removeEventListener(PARENT_PIN_STATUS_CHANGED_EVENT, refreshParentPin);
  }, [isDemoSession]);

  const handleLiveChildUpdate = useCallback(() => {
    setLatestRealtimeAt(new Date().toLocaleTimeString());
  }, []);

  useChildRealtime(selectedChildId ? String(selectedChildId) : null, handleLiveChildUpdate);

  const openCreateChildModal = () => {
    setIsCreatingChild(true);
    setShowEditChild(true);
  };

  const closeChildModal = () => {
    setIsCreatingChild(false);
    setShowEditChild(false);
  };

  const handleCreateChildFromModal = async (
    updates: { name: string; avatar: string; age: number },
    settings: { screenTimeLimit: number; ageAppropriateOnly: boolean; allowCompetitive: boolean; allowSocial: boolean; allowedGames?: string[]; startingDifficulty?: 'easy' | 'medium' | 'hard' | 'expert' },
  ) => {
    await handleCreateChildProfile(updates, settings);
    setIsCreatingChild(false);
  };

  const handleSaveExistingChild = async (
    id: string | number,
    updates: { name: string; avatar: string; age: number },
    settings: { screenTimeLimit: number; ageAppropriateOnly: boolean; allowCompetitive: boolean; allowSocial: boolean },
  ) => {
    await handleSaveChildProfile(id, updates, settings);
    setIsCreatingChild(false);
  };

  const handlePinSetupThenCreateChild = async (pin: string) => {
    await handlePinSetupComplete(pin);
    setIsPinUnlocked(true);
    openCreateChildModal();
  };


  // ========== DATA LOADING ==========
  // Removed data loading logic as it's now handled in the useParentDashboard hook

  // ========== HANDLERS ==========
  // Removed handlers as they're now provided by the useParentDashboard hook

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

  // Redirect to FTUE if no profiles exist
  // If no children exist yet, show an empty state instead of redirecting.
  // This supports Parent FTUE "Skip for now" (parent may want to land on dashboard first).
  // const hasChildren = !!allChildren && allChildren.length > 0;
  //
  // // When there are no children yet, keep the dashboard route usable.
  // // We render a minimal dashboard shell with guidance (no hard block / no CTA).
  // if (!hasChildren) {
  //   return (
  //     <div className="min-h-screen bg-slate-50 pb-20">
  //       <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm transition-all">
  //         <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
  //           <div className="flex items-center gap-3">
  //             <button
  //               onClick={() => navigate('/')}
  //               className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-600 hover:text-primary"
  //             >
  //               <Home className="w-5 h-5" />
  //             </button>
  //             <div className="hidden sm:block">
  //               <h1 className="font-black text-xl bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">pequeMente</h1>
  //             </div>
  //           </div>
  //           <div className="flex items-center gap-2">
  //             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white text-sm shadow-sm">
  //               {user.displayName?.charAt(0).toUpperCase() || 'P'}
  //             </div>
  //           </div>
  //         </div>
  //       </header>
  //
  //       <main className="max-w-6xl mx-auto px-4 py-10">
  //         <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
  //           <h2 className="text-xl font-black text-slate-900">Parent Dashboard</h2>
  //           <p className="mt-2 text-sm text-slate-600">
  //             No child profiles yet. Your dashboard will start showing progress once a child profile is created.
  //           </p>
  //           {!user || user.role === 'anonymous' ? (
  //             <p className="mt-4 text-xs text-slate-500">
  //               Tip: Sign in to sync your dashboard across devices.
  //             </p>
  //           ) : null}
  //         </div>
  //       </main>
  //     </div>
  //   );
  // }

  // Show PIN setup overlay if parent PIN is not set
  if (showPinSetup && !isPortalEnabled && !isDemoSession) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full">
            <ParentPinSetup
                onComplete={handlePinSetupThenCreateChild}
                onBack={() => navigate('/')}
            />
          </div>
        </div>
    );
  }

  if (hasParentPin && !isPinUnlocked && !isDemoSession) {
    return (
      <PinGate
        isOpen={true}
        reason="parent_dashboard"
        onSuccess={() => setIsPinUnlocked(true)}
        onCancel={() => navigate('/')}
      />
    );
  }


  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Sync Status & Controls */}
      <div className="max-w-6xl mx-auto px-4 py-2 flex items-center gap-4">
        <ModeSwitch />
        <InstallAppButton />
        {latestRealtimeAt ? (
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
            Live child updates • {latestRealtimeAt}
          </span>
        ) : null}
        <SyncIndicator status={cloudSyncStatus} lastSyncedAt={lastSyncedAt} showLabel />
        <span className="text-xs text-slate-500">
          Last synced: {lastSyncedAt ? lastSyncedAt.toLocaleString() : 'Never'}
        </span>
        {isOffline && (
          <span className="text-xs text-red-600 font-bold ml-2">Offline: Sync will resume when connection is restored</span>
        )}

        {emailVerificationRequiredForSync && !isOffline && (
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
            <span className="text-base leading-none">✉️</span>
            <span>Verify email to sync to cloud</span>
          </div>
        )}

        <Button
          variant="outline"
          size="sm"
          onClick={() => { void forceSync(); void handleRefresh(); }}
          disabled={cloudSyncStatus === 'syncing' || isOffline}
        >
          Sync Now
        </Button>
        <Button
          size="sm"
          className="bg-purple-600 hover:bg-purple-700 text-white gap-1.5"
          onClick={() => setShowMissionAuthor(true)}
          title="Create a custom learning story for your child"
        >
          <Wand2 className="w-4 h-4" />
          <span className="hidden sm:inline">Create Story</span>
        </Button>
        {selectedChildId && (
          <Button
            size="sm"
            variant="outline"
            className="gap-1.5 border-purple-300 text-purple-700 hover:bg-purple-50"
            onClick={() => navigate(`/parent/eq-upload?childId=${selectedChildId}`)}
            title="Create an EQ learning scenario for your child"
          >
            <Brain className="w-4 h-4" />
            <span className="hidden sm:inline">Create EQ Scenario</span>
          </Button>
        )}
      </div>

      {/* <LanguageSwitcherFloat /> */}

      {/* V3 HEADER: Glassmorphism Sticky Top */}
      <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-sm transition-all">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Left: Branding & Back */}
          <div className="flex items-center gap-3">
            <button
                onClick={() => navigate(hasChildren ? '/' : '/parent')}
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
            {/* Sync pill only (all other header actions removed for clarity) */}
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

            <button
                onClick={() => setShowEditChild(true)}
                className="flex items-center gap-2 pl-1 pr-3 py-1 hover:bg-slate-100 rounded-full transition-all group"
                title="Parent account"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white text-sm shadow-sm group-hover:shadow-md transition-shadow">
                {user.displayName?.charAt(0).toUpperCase() || 'P'}
              </div>
              <span className="text-sm font-bold text-slate-700 hidden lg:block">
                {user.emailOrPhone || user.email || getParentEmailFromFtueState() || 'Parent'}
              </span>
            </button>

            <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowLogout(true)}
                className="gap-1.5 text-slate-600 hover:text-red-600 hover:bg-red-50"
                title="Log out of this device"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6 pb-24">

        {!hasChildren ? (
          <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UserPlus className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-black text-slate-900">Add your first child</h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
              Your parent account is ready. Add a child profile next so learning can begin with the right age, avatar, and settings.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button onClick={openCreateChildModal} className="gap-2">
                <UserPlus className="h-4 w-4" />
                Add Child Profile
              </Button>
            </div>
          </section>
        ) : (
        <>
        {/* V4 CHILD STORY BUBBLES */}
        <section className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-3">
             <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Your Children</h2>
             <button onClick={() => setShowEditChild(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-primary transition-colors">
               <Settings className="w-4 h-4" />
               <span className="text-xs font-medium hidden sm:inline">Settings</span>
             </button>
          </div>
          <ChildStoryBubbles
              children={allChildren.map(c => ({
                id: c.id,
                name: c.name,
                avatar: c.avatar,
                isActive: String(c.id) === String(selectedChildId),
                todayActivity: String(c.id) === String(selectedChildId) && recentSessions.length > 0 ? 2 : 0,
                hasNewInsight: false
              }))}
              onSelect={setSelectedChildId}
              onAddChild={openCreateChildModal}
              onDeleteChild={(id) => {
                setSelectedChildId(id);
                setConfirmOpen(true);
              }}
          />
        </section>

        {/* SELECTED CHILD INFO HEADER */}
        <section className="bg-gradient-to-r from-primary/5 via-purple-50 to-indigo-50 rounded-2xl p-6 border border-primary/10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white shadow-md flex items-center justify-center text-4xl border-2 border-white">
                {childAvatar}
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-800">{childName}</h2>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Age {childAge}</span>
                  <span>•</span>
                  <span className="text-primary font-medium">{childAgeLabel}</span>
                </div>
              </div>
            </div>
            <div className="sm:ml-auto flex items-center gap-3">
              <div className="text-center px-4 py-2 bg-white rounded-xl shadow-sm border border-slate-100">
                <p className="text-2xl font-black text-primary">{recentSessions.length}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Sessions</p>
              </div>
              <div className="text-center px-4 py-2 bg-white rounded-xl shadow-sm border border-slate-100">
                <p className="text-2xl font-black text-green-600">{pillarsData.filter(p => p.status === 'unlocked' && p.progress > 0).length}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Active Skills</p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT COLUMN: Focus & Growth */}
          <div className="lg:col-span-2 space-y-6">
            {/* SECTION 2: FOCUS MODE (V3) */}
            <FocusModeCarouselWidget cards={focusCards} animationDelay={0.1} />

            {/* SECTION 3: V4 PILLAR RING GRID */}
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
              <h2 className="text-lg font-bold text-slate-800 mb-4">Growth Areas</h2>
              <PillarRingGrid
                pillars={pillarsData}
                onPillarClick={(id) => toast({ title: "Thinking Pillar", description: `${id} details coming soon` })}
              />
            </section>

            {/* LanguageBee CEFR level progress (per started language) */}
            {selectedChildId && (
              <LanguageBeeLevelProgressWidget
                profileId={String(selectedChildId)}
                ageBand={childAgeBand}
              />
            )}

            {/* Highlights */}
            <HighlightsWidget
              label={highlightsRange === 'week' ? 'This Week' : highlightsRange === 'month' ? 'This Month' : 'This Year'}
              range={highlightsRange}
              onRangeChange={setHighlightsRange}
              highlights={weekHighlights}
            />
          </div>

          {/* RIGHT COLUMN: Recent Activity - Sticky on Desktop */}
          <div className="space-y-6">
            <section className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 lg:sticky lg:top-20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800">Recent Activity</h3>
                <Badge variant="secondary" className="bg-primary/10 text-primary">{recentSessions.length}</Badge>
              </div>

              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {recentSessions.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <div className="text-4xl mb-3">🎮</div>
                    <p className="text-slate-500 text-sm font-medium mb-2">No activity yet</p>
                    <Button variant="default" size="sm" onClick={() => navigate('/')} className="mt-2">
                      Start Playing
                    </Button>
                  </div>
                ) : (
                  recentSessions.map((session) => (
                     <RecentActivityCard key={session.id} session={session} />
                   ))
                 )}
              </div>
            </section>

            {recentSessions.length > 0 ? (
              <ConversationStartersWidget
                childName={childName}
                starters={conversationStarters}
                animationDelay={0.1}
              />
            ) : null}
          </div>
        </div>
        </>
        )}
      </main>

      {/* V4 BOTTOM NAV (Mobile Only) */}
      <div className="lg:hidden">
        <BottomNav onScrollToTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
      </div>

      {/* Privacy Settings Modal */}
      {showPrivacySettings && (
          <div className="fixed inset-0 z-[100] bg-white">
            <ParentDataRights
                childName={childName}
                childAvatar={childAvatar}
                parentEmail={user.emailOrPhone || 'Not provided'}
                onBack={() => setShowPrivacySettings(false)}
                onDeleteAccount={() => {
                  setShowPrivacySettings(false);
                  handleDeleteProfile();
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
                 const childId = selectedChild?.id || 'default';
                 saveChildSettings(childId, settings);
                 toast({
                   title: 'Settings Saved',
                   description: `${selectedChild?.name || 'Child'}'s settings have been updated.`,
                 });
                 setShowChildSettings(false);
               }}
           />
       )}

      {/* Edit Child Profile Modal */}
      <EditChildProfileModal
          open={showEditChild}
          child={isCreatingChild ? null : selectedChild}
          avatars={Array.from(AVAILABLE_AVATARS)}
          onClose={closeChildModal}
          onSave={handleSaveExistingChild}
          onCreate={handleCreateChildFromModal}
      />

      {/* Delete Child Confirmation Dialog */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Profile?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <strong>{selectedChild?.name || 'this child'}</strong>'s profile?
              This action cannot be undone. All progress and session data will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteProfile}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Profile
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {/* Mission Author Modal — parent creates custom learning stories */}
      <MissionAuthorModal
        open={showMissionAuthor}
        onClose={() => setShowMissionAuthor(false)}
        parentId={(user as { uid?: string; id?: string }).uid ?? (user as { uid?: string; id?: string }).id ?? 'local'}
        onMissionSaved={(mission) => {
          setSavedMissions((prev) => [...prev, mission]);
          toast({
            title: '✨ Story created!',
            description: `"${mission.story.title}" will appear in ${childName || 'your child'}'s next session.`,
          });
        }}
      />

      <LogoutDialog
        open={showLogout}
        onOpenChange={setShowLogout}
        onLoggedOut={() => { setShowLogout(false); navigate('/'); }}
      />

    </div>
  );
}

// Note: ParentDashboard is exported as a named export and imported that way.
