import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import QuestionManager from './QuestionManager';
import GameSettingsPanel from './GameSettingsPanel';

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel = ({ onLogout }: AdminPanelProps) => {
  const [activeTab, setActiveTab] = useState('questions');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-muted to-background p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="game-card mb-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <span className="text-4xl">⚙️</span>
              <div>
                <h1 className="text-kid-xl font-bold text-foreground">Admin Panel</h1>
                <p className="text-kid-sm text-muted-foreground">
                  Manage questions and game settings
                </p>
              </div>
            </div>
            <Button
              onClick={onLogout}
              variant="outline"
              className="h-12 px-6 text-kid-base rounded-2xl"
            >
              Logout 👋
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full h-16 rounded-3xl bg-muted p-2 mb-6">
            <TabsTrigger
              value="questions"
              className="flex-1 h-full text-kid-base rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              📝 Questions
            </TabsTrigger>
            <TabsTrigger
              value="settings"
              className="flex-1 h-full text-kid-base rounded-2xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              ⚙️ Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="questions">
            <QuestionManager />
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
