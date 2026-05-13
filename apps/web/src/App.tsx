import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { CloudSyncProvider } from "@/contexts/CloudSyncContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { ServiceProvider } from "@/contexts/ServiceProvider";
import { GlobalSoundProvider } from "@/contexts/GlobalSoundContext";
import { AGE_BANDS } from "@/config/ageBands";
import { ThemeSwitcherFloat } from "@/components/theme/ThemeSwitcherFloat";
import "@/styles/kidThemes.css";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import SkillTreeDemo from "./pages/SkillTreeDemo";
import FTUEDemo from "./pages/FTUEDemo";
import AppDemo from "./pages/AppDemo";
import PrivacyDemo from "./pages/PrivacyDemo";
import { TeacherDashboard } from "./components/dashboard/TeacherDashboard";
import { ParentDashboard } from "./components/dashboard/ParentDashboard";
import DemoVerification from "@/components/demo/DemoVerification";
import AdminPanel from '@/components/admin/AdminPanel';
import FTUEPage from "@/pages/FTUE";
import React from 'react';
import { ParentPinSyncBootstrap } from '@/components/parent/ParentPinSyncBootstrap';
import { OfflineSyncBootstrap } from '@/components/offline/OfflineSyncBootstrap';
import { OfflineBanner } from '@/components/offline/OfflineBanner';
import SharedGamesHub from '@/pages/SharedGamesHub';
import SharedGamePage from '@/pages/SharedGamePage';
// Dev/test-only — clock accuracy harness at /hora-clock-test
import ClockTestHarness from '@/pages/ClockTestHarness';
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

const queryClient = new QueryClient();

const App = () => {
  // Use the existing flow and contexts. Language selection and FTUE flow are handled
  // by the existing FTUE components/routes and contexts. No LanguageGate short-circuit.
  return (
    <ServiceProvider>
    <HelmetProvider>
      <LanguageProvider>
        <AuthProvider>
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
                    <Routes>
                      <Route path="/" element={<Index />} />
                      <Route path="/skill-tree-demo" element={<SkillTreeDemo />} />
                      <Route path="/ftue-demo" element={<FTUEDemo />} />
                      <Route path="/app-demo" element={<AppDemo />} />
                      <Route path="/privacy-demo" element={<PrivacyDemo />} />
                      <Route path="/demo/verify" element={<DemoVerification />} />
                      <Route path="/teacher" element={<TeacherDashboard />} />
                      <Route path="/parent" element={<ParentDashboard />} />
                      <Route path="/ftue" element={<FTUEPage />} />
                      <Route path="/play" element={<SharedGamesHub />} />
                      <Route path="/play/:slug" element={<SharedGamePage />} />
                      {/* Dev/test-only: clock visual accuracy harness */}
                      <Route path="/hora-clock-test" element={<ClockTestHarness />} />
                      {/* Parent EQ question authoring — age-locked per child */}
                      <Route path="/parent/eq-upload" element={<ParentEQUploadPage />} />
                      {/* Sprint 5 — Billing */}
                      <Route path="/billing" element={<BillingPage />} />
                      <Route path="/billing/success" element={<BillingSuccessPage />} />
                      {/* Sprint 6 — School admin dashboard */}
                      <Route path="/school" element={<SchoolAdminDashboard />} />
                      {/* Sprint 7 — Org admin */}
                      <Route path="/org-admin" element={<OrgAdminPage />} />
                      {/* Sprint 8 — SystemAdmin panel */}
                      <Route path="/system-admin" element={<SystemAdminPage />} />
                      {/* Dev-only admin route: simulate admin via localStorage (see README steps) */}
                      <Route path="/admin" element={<AdminPanel onLogout={() => { localStorage.removeItem('userProfile'); location.reload(); }} />} />
                      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </BrowserRouter>
                </TooltipProvider>
              </QueryClientProvider>
              </GlobalSoundProvider>
            </ThemeProvider>
          </CloudSyncProvider>
        </AuthProvider>
      </LanguageProvider>
    </HelmetProvider>
    </ServiceProvider>
  );
};

export default App;
