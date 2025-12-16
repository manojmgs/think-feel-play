import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { GameSettings, getStoredSettings, saveSettings, defaultGameSettings } from '@/data/questions';
import { toast } from '@/hooks/use-toast';

const GameSettingsPanel = () => {
  const [settings, setSettings] = useState<GameSettings>(defaultGameSettings);

  useEffect(() => {
    setSettings(getStoredSettings());
  }, []);

  const handleSave = () => {
    saveSettings(settings);
    toast({ title: '✅ Settings saved!', description: 'Game settings have been updated.' });
  };

  const handleReset = () => {
    setSettings(defaultGameSettings);
    saveSettings(defaultGameSettings);
    toast({ title: '🔄 Reset complete', description: 'Settings have been reset to defaults.' });
  };

  return (
    <div className="space-y-6">
      {/* Time Limits */}
      <div className="game-card">
        <h2 className="text-kid-lg font-bold mb-6 flex items-center gap-2">
          ⏱️ Time Limits (seconds per question)
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <Label className="text-kid-base font-bold flex items-center gap-2">
              🌟 Easy Level
            </Label>
            <Input
              type="number"
              min={10}
              max={60}
              value={settings.timeLimits.easy}
              onChange={(e) => setSettings({
                ...settings,
                timeLimits: { ...settings.timeLimits, easy: parseInt(e.target.value) || 30 }
              })}
              className="h-14 text-kid-lg text-center rounded-2xl"
            />
            <p className="text-kid-sm text-muted-foreground text-center">
              {settings.timeLimits.easy} seconds
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-kid-base font-bold flex items-center gap-2">
              ⭐ Medium Level
            </Label>
            <Input
              type="number"
              min={10}
              max={60}
              value={settings.timeLimits.medium}
              onChange={(e) => setSettings({
                ...settings,
                timeLimits: { ...settings.timeLimits, medium: parseInt(e.target.value) || 20 }
              })}
              className="h-14 text-kid-lg text-center rounded-2xl"
            />
            <p className="text-kid-sm text-muted-foreground text-center">
              {settings.timeLimits.medium} seconds
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-kid-base font-bold flex items-center gap-2">
              💪 Hard Level
            </Label>
            <Input
              type="number"
              min={10}
              max={60}
              value={settings.timeLimits.hard}
              onChange={(e) => setSettings({
                ...settings,
                timeLimits: { ...settings.timeLimits, hard: parseInt(e.target.value) || 15 }
              })}
              className="h-14 text-kid-lg text-center rounded-2xl"
            />
            <p className="text-kid-sm text-muted-foreground text-center">
              {settings.timeLimits.hard} seconds
            </p>
          </div>
        </div>
      </div>

      {/* Questions Per Round */}
      <div className="game-card">
        <h2 className="text-kid-lg font-bold mb-6 flex items-center gap-2">
          📝 Questions Per Round
        </h2>
        <div className="max-w-xs">
          <Input
            type="number"
            min={3}
            max={20}
            value={settings.questionsPerRound}
            onChange={(e) => setSettings({
              ...settings,
              questionsPerRound: parseInt(e.target.value) || 5
            })}
            className="h-14 text-kid-lg text-center rounded-2xl"
          />
          <p className="text-kid-sm text-muted-foreground text-center mt-2">
            Each game will have {settings.questionsPerRound} questions
          </p>
        </div>
      </div>

      {/* Multiplayer Toggle */}
      <div className="game-card">
        <h2 className="text-kid-lg font-bold mb-6 flex items-center gap-2">
          👥 Multiplayer Mode
        </h2>
        <div className="flex items-center justify-between max-w-md">
          <div>
            <p className="text-kid-base font-bold">Enable 2-Player Mode</p>
            <p className="text-kid-sm text-muted-foreground">
              Allow players to compete against each other
            </p>
          </div>
          <Switch
            checked={settings.multiplayerEnabled}
            onCheckedChange={(checked) => setSettings({
              ...settings,
              multiplayerEnabled: checked
            })}
            className="scale-125"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="game-card">
        <div className="flex gap-4">
          <Button
            onClick={handleReset}
            variant="outline"
            className="flex-1 h-14 text-kid-base rounded-2xl"
          >
            🔄 Reset to Defaults
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 h-14 text-kid-base rounded-2xl bg-success hover:bg-success/90"
          >
            💾 Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GameSettingsPanel;
