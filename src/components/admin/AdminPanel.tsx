import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import MultiLangQuestionManager from './MultiLangQuestionManager';
import GameSettingsPanel from './GameSettingsPanel';
import { useLanguage } from '@/contexts/LanguageContext';
import { runMigrations } from '@/services/storage/migrations';
import { toast } from '@/hooks/use-toast';

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel = ({ onLogout }: AdminPanelProps) => {
  const [activeTab, setActiveTab] = useState('questions');
  const { t } = useLanguage();

  const handleManualMigration = () => {
    // Force run migration by clearing the flag first (optional, or just call runMigrations logic directly)
    // But runMigrations checks the flag. Let's create a force mode or just clear flag.
    // For safety, let's just call it. If it already ran, it logs.
    // To force it for admin, we might want to clear the key first.
    localStorage.removeItem('thinkfeel_migration_v1_cleanup_system_questions');
    runMigrations();
    toast({ title: '✅ Maintenance Complete', description: 'System data cleanup has been performed.' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="game-card mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <span className="text-4xl">⚙️</span>
              <div>
                <h1 className="text-kid-xl font-bold text-foreground">
                  {t('adminPanel')}
                </h1>
                <p className="text-kid-sm text-muted-foreground">
                  {t('manageQuestionsAndGameSettings')}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleManualMigration}
                variant="ghost"
                className="h-12 px-4 text-kid-sm rounded-2xl text-muted-foreground hover:text-primary"
                title="Run system cleanup"
              >
                🧹 Cleanup Data
              </Button>
              <Button
                onClick={onLogout}
                variant="outline"
                className="h-12 px-6 text-kid-base rounded-2xl"
              >
                {t('logout')} 👋
              </Button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full h-16 rounded-3xl bg-muted p-2 mb-6">
            <TabsTrigger
              value="questions"
              className="flex-1 h-full text-kid-base rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              📝 {t('questionsTab')}
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="flex-1 h-full text-kid-base rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              ⚙️ {t('settingsTab')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="questions">
            <MultiLangQuestionManager />
          </TabsContent>

          <TabsContent value="settings">
            <GameSettingsPanel />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPanel;
