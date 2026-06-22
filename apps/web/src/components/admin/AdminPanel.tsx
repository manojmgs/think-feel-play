import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MultiLangQuestionManager from './MultiLangQuestionManager';
import { default as CompetitionModule } from './CompetitionModule'; // Ensure correct import
import { TeacherDashboard } from './dashboard/TeacherDashboard';
import GameSettingsPanel from './GameSettingsPanel';
import { useLanguage } from '@/contexts/LanguageContext';
import { runMigrations } from '@/services/storage/migrations';
import { toast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/useAuth';
import { Trophy, School, Brain } from 'lucide-react';
import { runMigrationAndQueueTranslations } from '@/services/translation/migrationRunner';
import { runAutoTranslateAll } from '@/services/translation/autoTranslateRunner';
import { shouldShowUpsell } from '@/lib/accessControl';
import { AdminUpgradeModal } from './AdminUpgradeModal';
import { TranslationsAdmin } from './TranslationsAdmin';
import { TeacherEQQuestionPanel } from './dashboard/TeacherEQQuestionPanel';

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel = ({ onLogout }: AdminPanelProps) => {
  const [activeTab, setActiveTab] = useState('questions');
  const [showUpgradeModal, setShowUpgradeModal] = useState(false); // State for modal
  const { t } = useLanguage();
  const { user } = useAuth(); // Get user

  const isTeacherOrCollege = user.role === 'teacherAdmin' || user.role === 'collegeAdmin';
  // Check if we should restrict/upsell
  const showUpsell = shouldShowUpsell(user, 'admin');

  const handleManualMigration = () => {
    // Force run migration by clearing the flag first (optional, or just call runMigrations logic directly)
    // But runMigrations checks the flag. Let's create a force mode or just clear flag.
    // For safety, let's just call it. If it already ran, it logs.
    // To force it for admin, we might want to clear the key first.
    localStorage.removeItem('thinkfeel_migration_v1_cleanup_system_questions');
    runMigrations();
    toast({ title: t('admin.panel.maintenanceCompleteTitle'), description: t('admin.panel.maintenanceCompleteDesc') });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background p-4">
      <AdminUpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="game-card mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <span className="text-4xl">⚙️</span>
              <div>
                <h1 className="text-kid-xl font-bold text-foreground">
                  {t('adminPanel')}
                  {user.role === 'admin' && <span className="text-xs ml-2 bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full">{t('admin.panel.badge.freeTier')}</span>}
                  {user.role === 'parentAdmin' && <span className="text-xs ml-2 bg-purple-200 text-purple-800 px-2 py-1 rounded-full">{t('admin.panel.badge.parent')}</span>}
                  {user.role === 'teacherAdmin' && <span className="text-xs ml-2 bg-blue-200 text-blue-800 px-2 py-1 rounded-full">{t('admin.panel.badge.teacher')}</span>}
                </h1>
                <p className="text-kid-sm text-muted-foreground">
                  {t('manageQuestionsAndGameSettings')}
                </p>
              </div>
            </div>
             <div className="flex gap-4">
             {showUpsell && (
               <Button
              className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white font-bold animate-pulse"
              onClick={() => setShowUpgradeModal(true)}
               >
                 {t('admin.panel.upgradeAdminBtn')}
               </Button>
             )}
               <Button variant="outline" onClick={onLogout}>
                  {t('logout')}
               </Button>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="h-14 p-1 bg-card border-2 border-border/50 rounded-2xl">
            <TabsTrigger
              value="questions"
              className="h-full rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-lg"
            >
              ❓ {t('admin.questions')}
            </TabsTrigger>

            <TabsTrigger
              value="education"
              className="h-full rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-lg"
            >
              📚 {t('admin.panel.educationTab')}
            </TabsTrigger>

            <TabsTrigger
              value="competition"
              className="h-full rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-lg flex gap-2 items-center"
            >
              <Trophy className="w-5 h-5" />
              {t('admin.competitions') || 'Competitions'}
              {!isTeacherOrCollege && <span className="ml-1 text-xs px-1.5 py-0.5 bg-muted/80 rounded">🔒</span>}
            </TabsTrigger>

            <TabsTrigger
              value="settings"
              className="h-full rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-lg"
            >
              🛠️ {t('admin.settings')}
            </TabsTrigger>
           <TabsTrigger
              value="translations"
              className="h-full rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-lg"
            >
              🌐 Translations
           </TabsTrigger>
           <TabsTrigger
              value="eq-upload"
              data-testid="tab-eq-upload"
              className="h-full rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-lg flex gap-2 items-center"
            >
              <Brain className="w-5 h-5" />
              EQ Questions
           </TabsTrigger>
          </TabsList>

          <TabsContent value="questions">
             {/* Pass readOnly or restriction props based on role if needed, or rely on internal logic */}
             <div className="relative">
                <MultiLangQuestionManager />
                {/* Example of soft-gate warning inside */}
             </div>
          </TabsContent>

          <TabsContent value="education">
             {isTeacherOrCollege ? (
                <TeacherDashboard />
             ) : (
                <div className="game-card flex flex-col items-center justify-center p-12 text-center bg-muted/5">
                    <School className="w-16 h-16 text-muted-foreground mb-4" />
                      <h3 className="text-xl font-bold mb-2">{t('admin.panel.classroomLockedTitle')}</h3>
                      <p className="mb-6 max-w-md text-muted-foreground">{t('admin.panel.classroomLockedDesc')}</p>
                      <Button onClick={() => setShowUpgradeModal(true)}>{t('admin.panel.unlockTeachingToolsBtn')}</Button>
                </div>
             )}
          </TabsContent>

          <TabsContent value="competition">
             {/* Soft Gate logic: still render component but it might be read-only or blocked */}
             {isTeacherOrCollege ? (
                 <CompetitionModule />
             ) : (
                 <div className="game-card flex flex-col items-center justify-center p-12 text-center bg-muted/5 relative overflow-hidden">
                     <div className="absolute inset-0 bg-background/80 backdrop-blur-[2px] z-10 flex flex-col items-center justify-center">
                        <Trophy className="w-16 h-16 text-yellow-500 mb-4" />
                        <h3 className="text-xl font-bold mb-2">{t('admin.panel.competitionsPremiumTitle')}</h3>
                        <p className="mb-6 max-w-md text-muted-foreground">{t('admin.panel.competitionsPremiumDesc')}</p>
                        <Button onClick={() => setShowUpgradeModal(true)}>{t('admin.panel.upgradeToHostBtn')}</Button>
                     </div>
                     {/* Render obscured content behind */}
                     <div className="opacity-20 pointer-events-none filter blur-sm">
                        <CompetitionModule />
                     </div>
                 </div>
             )}
          </TabsContent>

          <TabsContent value="settings">
            <GameSettingsPanel />
            <div className="mt-8 p-4 border-2 border-dashed border-border rounded-xl">
               <h3 className="font-bold mb-2">🛠️ Developer Tools</h3>
               <Button variant="outline" size="sm" onClick={handleManualMigration}>
                 {t('admin.panel.runSystemMigrationBtn')}
               </Button>
               <Button variant="outline" size="sm" onClick={() => { runMigrationAndQueueTranslations(['es','hi']); toast({ title: t('admin.panel.queuedTranslationsTitle'), description: t('admin.panel.queuedTranslationsDesc', { langs: 'es, hi' }) }); }} className="ml-3">
                {t('admin.panel.migrateQuestionsBtn')}
               </Button>
               <Button variant="outline" size="sm" onClick={async () => {
                 const res = await runAutoTranslateAll(['es','hi']);
                 const drafted = res.filter(r => r.status === 'drafted').length;
                 const skipped = res.filter(r => r.status === 'skipped').length;
                 const errored = res.filter(r => r.status === 'error').length;
                 toast({ title: t('admin.panel.mtRunCompleteTitle'), description: t('admin.panel.mtRunCompleteDesc', { drafted, skipped, errored }) });
               }} className="ml-3">
                {t('admin.panel.autoTranslateBtn')}
               </Button>
            </div>
          </TabsContent>

          <TabsContent value="translations">
            <TranslationsAdmin />
          </TabsContent>

          <TabsContent value="eq-upload">
            <TeacherEQQuestionPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPanel;
