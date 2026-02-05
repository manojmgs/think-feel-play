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

import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Settings, Home,
  RefreshCw, Calendar, Clock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/useAuth';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { toast } from '@/hooks/use-toast';
import { ParentDataRights } from '@/components/privacy/ParentDataRights';
import { ChildSettingsModal } from '@/components/dashboard/ChildSettingsModal';
import EditChildProfileModal from '@/components/dashboard/EditChildProfileModal';
import { ParentGuideCard } from '@/components/dashboard/ParentGuideCard';
import { ParentPinSetup } from '@/components/ftue/ParentPinSetup';
import { Trash2 } from 'lucide-react';
import { AVAILABLE_AVATARS, getAgeBandLabel } from '@/components/dashboard/parent/parentDashboardUtils';
import {
  ChildSelectorWidget,
  WeekHighlightsWidget,
  RecentActivityWidget,
  ConversationStartersWidget,
  GameProgressWidget,
  FocusModeCarouselWidget,
  PillarsGridWidget,
} from './widgets/ParentDashboardWidgets';
import type { ParentDashboardProps } from '@/components/dashboard/parent/parentDashboardTypes';
import { useParentDashboard } from '@/components/dashboard/hooks/useParentDashboard';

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
    gameProgress,
    conversationStarters,
    showEditChild,
    setShowEditChild,
    showPrivacySettings,
    setShowPrivacySettings,
    showChildSettings,
    setShowChildSettings,
    showPinSetup,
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
    syncStatus,
    handleRefresh,
    handleDeleteProfile,
    handleSaveChildProfile,
    handleResetAllSettings,
    handlePinSetupComplete,
  } = useParentDashboard({ childName: propChildName, childAvatar: propChildAvatar, childId: propChildId });

  const selectedChild = useMemo(() => allChildren.find(c => String(c.id) === String(selectedChildId)) || null, [allChildren, selectedChildId]);

  const childAgeLabel = getAgeBandLabel(childAgeBand);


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
        {/* <LanguageSwitcherFloat /> */}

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
                  onClick={() => setShowEditChild(true)}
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
                    <Calendar className="w-3 h-3" /> Age {childAge} • {childAgeLabel}
                  </div>
                </div>
              </div>
            </div>

            <ChildSelectorWidget
                children={allChildren}
                selectedChildId={selectedChildId}
                onSelectChild={setSelectedChildId}
                onDeleteChild={(id) => {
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
            avatars={[...AVAILABLE_AVATARS]}
            onClose={() => setShowEditChild(false)}
            onSave={handleSaveChildProfile}
        />
      </div>
  );
}

export default ParentDashboard;
