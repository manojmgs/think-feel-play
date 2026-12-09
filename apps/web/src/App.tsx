import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { CloudSyncProvider } from "@/contexts/CloudSyncContext";
import { ThemeProvider, ThemeSwitcherFloat } from "./modules/kid-theme";
import { ServiceProvider } from "@/contexts/ServiceProvider";
import { GlobalSoundProvider } from "@/contexts/GlobalSoundContext";
import { AGE_BANDS } from "@/config/ageBands";
// Theme module (includes styles via side-effect)
import "@/modules/kid-theme";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SkillTreeDemo from "./pages/SkillTreeDemo";
import AppDemo from "./pages/AppDemo";
import PrivacyDemo from "./pages/PrivacyDemo";
import { TeacherDashboard } from "./components/dashboard/TeacherDashboard";
import { ClassDetailView } from "./components/dashboard/ClassDetailView";
import { ParentDashboard } from "./components/dashboard/ParentDashboard";
import AdminPanel from '@/components/admin/AdminPanel';
import FTUEPage from "@/pages/FTUE";
import React, { useEffect } from 'react';
import { ParentPinSyncBootstrap } from '@/components/parent/ParentPinSyncBootstrap';
import { OfflineSyncBootstrap } from '@/components/offline/OfflineSyncBootstrap';
import { OfflineBanner } from '@/components/offline/OfflineBanner';
import { useDeviceSessionGuard } from '@/hooks/useDeviceSessionGuard';
import SharedGamesHub from '@/pages/SharedGamesHub';
import SharedGamePage from '@/pages/SharedGamePage';
// Dev/test-only — clock accuracy harness at /hora-clock-test
import ClockTestHarness from '@/pages/ClockTestHarness';
// Dev/test-only — LanguageBee cross-language harness at /languagebee-test
import LanguageBeeTestHarness from '@/pages/LanguageBeeTestHarness';
// Dev/architect — local Ollama /api/tags tester & Java/React Architect Q&A
import OllamaArchitectPage from '@/pages/OllamaArchitectPage';
import LanguageBeeHomeV2Preview from '@/pages/LanguageBeeHomeV2Preview';
import LanguageBeeLearnPreview from '@/pages/LanguageBeeLearnPreview';
// Beta — registry-driven Home Hub preview at /play-v2
import { ThinkFeelGameViewV2 } from '@/components/game/ThinkFeelGameView.v2';
import ParentEQUploadPage from '@/pages/ParentEQUploadPage';
// Sprint 5 — Billing
import BillingPage from '@/pages/BillingPage';
import BillingSuccessPage from '@/pages/BillingSuccessPage';
// Sprint 6 — School admin dashboard
import { SchoolAdminDashboard } from '@/components/admin/SchoolAdminDashboard';
// Sprint 7 — Org admin dashboard
import OrgAdminPage from '@/pages/OrgAdminPage';
// Sprint 8 — SystemAdmin panel
import SystemAdminPage from '@/pages/SystemAdminPage';
import RequireRoleRoute from '@/components/auth/RequireRoleRoute';
// Email verification callback for parent auth
import VerifyParentPage from '@/pages/VerifyParentPage';
import AuthCallbackPage from '@/pages/AuthCallbackPage';
import LoginPage from '@/pages/LoginPage';
import ResetPasswordPage from '@/pages/ResetPasswordPage';
import { AUTH_ROUTES } from '@/constants/authRoutes';
import { AuthRole } from '@/contexts/AuthCore';
import { DemoKidFlow } from '@/components/demo/kid/DemoKidFlow';
import { DemoParentDashboard } from '@/components/demo/parent/DemoParentDashboard';
import { DemoTeacherHeatmap } from '@/components/demo/teacher/DemoTeacherHeatmap';
import { DemoConversionScreen, generateInsight } from '@/components/ftue/demo/DemoConversionScreen';
import { demoKidStore, type DemoKidSession } from '@/services/storage/demoKidStore';
// localStorage cleanup
import { cleanupStaleDemoData } from '@/services/storage/localStorageCleanup';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { useState } from 'react';

const queryClient = new QueryClient();

function DemoKidRoute() {
  const navigate = useNavigate();

  return (
    <DemoKidFlow
      onConvert={() => navigate(AUTH_ROUTES.DEMO_COMPLETE)}
      onContinueLocal={() => navigate(AUTH_ROUTES.DEMO_PARENT)}
    />
  );
}

function DemoParentRoute() {
  const navigate = useNavigate();

  return <DemoParentDashboard onConvert={() => navigate(AUTH_ROUTES.DEMO_COMPLETE)} />;
}

function DemoTeacherRoute() {
  const navigate = useNavigate();

  return <DemoTeacherHeatmap onConvert={() => navigate(AUTH_ROUTES.DEMO_COMPLETE)} />;
}

function DemoCompleteRoute() {
  const navigate = useNavigate();
  const [demoSession, setDemoSession] = useState<DemoKidSession | null>(null);

  useEffect(() => {
    void demoKidStore.load().then((session) => {
      setDemoSession(session);
    });
  }, []);

  const childName = demoSession?.childName ?? 'your child';
  const answers = demoSession?.sessions[0]?.answers ?? demoSession?.sessions[0]?.questions ?? [];
  const insight = generateInsight(childName, answers.map((answer) => ({
    helpfulness: answer.helpfulness,
    thinkingPattern: answer.thinkingPattern,
    emotionalProximity: answer.emotionalProximity,
  })));

  return (
    <DemoConversionScreen
      childNickname={childName}
      insight={insight}
      onCreateAccount={() => navigate('/ftue?from=demo')}
      onMaybeLater={() => navigate(AUTH_ROUTES.DEMO_KID)}
    />
  );
}

function handleAdminLogout(): void {
  browserStorage.removeItem('userProfile');
  location.reload();
}

function AppRoutes() {
  useDeviceSessionGuard();
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/skill-tree-demo" element={<SkillTreeDemo />} />
      <Route path="/app-demo" element={<AppDemo />} />
      <Route path="/privacy-demo" element={<PrivacyDemo />} />
      <Route path={AUTH_ROUTES.DEMO_KID} element={<DemoKidRoute />} />
      <Route path={AUTH_ROUTES.DEMO_PARENT} element={<DemoParentRoute />} />
      <Route path={AUTH_ROUTES.DEMO_TEACHER} element={<DemoTeacherRoute />} />
      <Route path="/ftue/demo/complete" element={<DemoCompleteRoute />} />
      <Route
        path="/teacher"
        element={(
          <RequireRoleRoute allowedRoles={['teacher']}>
            <TeacherDashboard />
          </RequireRoleRoute>
        )}
      />
      <Route
        path="/teacher/class/:classId"
        element={(
          <RequireRoleRoute allowedRoles={['teacher']}>
            <ClassDetailView />
          </RequireRoleRoute>
        )}
      />
      <Route
        path="/parent"
        element={(
          <RequireRoleRoute allowedRoles={[AuthRole.Parent, AuthRole.ParentAdmin]}>
            <ParentDashboard />
          </RequireRoleRoute>
        )}
      />
      <Route path="/ftue" element={<FTUEPage />} />
      <Route path="/play" element={<SharedGamesHub />} />
      <Route path="/play/:slug" element={<SharedGamePage />} />
      {import.meta.env.DEV && (
        <>
          <Route path="/hora-clock-test" element={<ClockTestHarness />} />
          <Route path="/languagebee-test" element={<LanguageBeeTestHarness />} />
          <Route path="/architect-qa" element={<OllamaArchitectPage />} />
          <Route path="/ollama-test" element={<OllamaArchitectPage />} />
          <Route path="/languagebee-v2" element={<LanguageBeeHomeV2Preview />} />
          <Route path="/languagebee-learn" element={<LanguageBeeLearnPreview />} />
        </>
      )}
      <Route path="/play-v2" element={<ThinkFeelGameViewV2 />} />
      <Route
        path="/parent/eq-upload"
        element={(
          <RequireRoleRoute allowedRoles={[AuthRole.Parent, AuthRole.ParentAdmin]}>
            <ParentEQUploadPage />
          </RequireRoleRoute>
        )}
      />
      <Route path="/billing" element={<BillingPage />} />
      <Route path="/billing/success" element={<BillingSuccessPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path={AUTH_ROUTES.RESET_PASSWORD} element={<ResetPasswordPage />} />
      <Route
        path="/school"
        element={(
          <RequireRoleRoute allowedRoles={['schoolAdmin']}>
            <SchoolAdminDashboard />
          </RequireRoleRoute>
        )}
      />
      <Route
        path="/org-admin"
        element={(
          <RequireRoleRoute allowedRoles={[AuthRole.OrgAdmin, AuthRole.CollegeAdmin]}>
            <OrgAdminPage />
          </RequireRoleRoute>
        )}
      />
      <Route
        path="/system-admin"
        element={(
          <RequireRoleRoute allowedRoles={['systemAdmin']}>
            <SystemAdminPage />
          </RequireRoleRoute>
        )}
      />
      <Route path="/verify-parent" element={<VerifyParentPage />} />
      <Route path="/admin" element={<AdminPanel onLogout={handleAdminLogout} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => {
  // Clean up stale demo localStorage on app startup
  useEffect(() => {
    cleanupStaleDemoData();
  }, []);

  // Use the existing flow and contexts. Language selection and FTUE flow are handled
  // by the existing FTUE components/routes and contexts. No LanguageGate short-circuit.
  return (
    <ServiceProvider>
    <HelmetProvider>
      <AuthProvider>
        <LanguageProvider>
          <CloudSyncProvider>
              <ThemeProvider initialAgeGroup={AGE_BANDS.EARLY_EXPLORERS}>
              <GlobalSoundProvider>
              <QueryClientProvider client={queryClient}>
                <TooltipProvider>
                  <Toaster />
                  <Sonner />
                  <ParentPinSyncBootstrap />
                  {/* Offline-first: start sync engine + show banner */}
                  <OfflineSyncBootstrap />
                  <OfflineBanner />
                  {/* Floating Theme Switcher - available on all pages */}
                  <ThemeSwitcherFloat position="bottom-left" />
                  <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <AppRoutes />
                  </BrowserRouter>
                </TooltipProvider>
              </QueryClientProvider>
              </GlobalSoundProvider>
            </ThemeProvider>
          </CloudSyncProvider>
        </LanguageProvider>
      </AuthProvider>
    </HelmetProvider>
    </ServiceProvider>
  );
};

export default App;
