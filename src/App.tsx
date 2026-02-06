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

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <LanguageProvider>
      <AuthProvider>
        <CloudSyncProvider>
          <ThemeProvider initialAgeGroup="6-9">
            <QueryClientProvider client={queryClient}>
              <TooltipProvider>
                <Toaster />
                <Sonner />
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
                    {/* Dev-only admin route: simulate admin via localStorage (see README steps) */}
                    <Route path="/admin" element={<AdminPanel onLogout={() => { localStorage.removeItem('userProfile'); location.reload(); }} />} />
                    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </BrowserRouter>
              </TooltipProvider>
            </QueryClientProvider>
          </ThemeProvider>
        </CloudSyncProvider>
      </AuthProvider>
    </LanguageProvider>
  </HelmetProvider>
);

export default App;
