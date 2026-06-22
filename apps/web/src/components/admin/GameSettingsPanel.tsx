import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { GameSettings, getStoredSettings, saveGameSettings, defaultGameSettings } from '@/data/questions';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';

const GameSettingsPanel = () => {
  const { t } = useLanguage();
  const [settings, setSettings] = useState<GameSettings>(defaultGameSettings);

  useEffect(() => {
    setSettings(getStoredSettings());
  }, []);

  const handleSave = () => {
    saveGameSettings(settings);
    toast({
      title: t('common.saved'),
      description: 'Settings have been saved.',
    });
  };

  const handleReset = () => {
    setSettings(defaultGameSettings);
    saveGameSettings(defaultGameSettings);
    toast({ title: '🔄 Reset complete', description: 'Settings have been reset to defaults.' });
  };

  return (
    <div className="space-y-6">
      {/* Time Limits */}
      <div className="game-card">
        <h2 className="text-kid-lg font-bold mb-6 flex items-center gap-2">
          ⏱️ {t('admin.timeLimitsLabel')}
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="space-y-3">
            <Label className="text-kid-base font-bold flex items-center gap-2">
              🌟 {t('admin.easyLevelLabel')}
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
              {settings.timeLimits.easy} {t('admin.secondsPerQuestion') || 'seconds'}
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-kid-base font-bold flex items-center gap-2">
              ⭐ {t('admin.mediumLevelLabel')}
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
              {settings.timeLimits.medium} {t('admin.secondsPerQuestion') || 'seconds'}
            </p>
          </div>

          <div className="space-y-3">
            <Label className="text-kid-base font-bold flex items-center gap-2">
              💪 {t('admin.hardLevelLabel')}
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
              {settings.timeLimits.hard} {t('admin.secondsPerQuestion') || 'seconds'}
            </p>
          </div>
        </div>
      </div>

      {/* Questions Per Round */}
      <div className="game-card">
        <h2 className="text-kid-lg font-bold mb-6 flex items-center gap-2">
          📝 {t('admin.questionsPerRoundLabel')}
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
            {t('admin.eachGameWillHave', { count: settings.questionsPerRound })}
          </p>
        </div>
      </div>

      {/* Multiplayer Toggle */}
      <div className="game-card">
        <h2 className="text-kid-lg font-bold mb-6 flex items-center gap-2">
          👥 {t('admin.multiplayerModeLabel')}
        </h2>
        <div className="flex items-center justify-between max-w-md">
          <div>
            <p className="text-kid-base font-bold">{t('admin.enable2PlayerMode')}</p>
            <p className="text-kid-sm text-muted-foreground">
              {t('admin.allowPlayersToCompete')}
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
            🔄 {t('common.reset')}
          </Button>
          <Button
            onClick={handleSave}
            className="flex-1 h-14 text-kid-base rounded-2xl bg-success hover:bg-success/90"
          >
            💾 {t('common.save')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default GameSettingsPanel;
