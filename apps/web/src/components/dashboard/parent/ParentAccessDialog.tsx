/**
 * Parent Access Dialog
 *
 * PIN-protected dialog for parent access during gameplay
 * Allows parents to:
 * - Modify child profile settings
 * - Change allowed games/menu items
 * - Adjust voice settings
 * - Set time limits
 * - Exit to parent dashboard
 */

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Lock, Shield, Settings, LogOut, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ChildProfile } from '@pequemente/shared/types/parentQuestions';
import { isParentPinSet, verifyParentPin } from '@/services/parent/parentPinService';

interface ParentAccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childProfile: ChildProfile;
  onUpdateProfile: (updates: Partial<ChildProfile>) => void;
  onExitToParent: () => void;
}

export function ParentAccessDialog({
  open,
  onOpenChange,
  childProfile,
  onUpdateProfile,
  onExitToParent,
}: ParentAccessDialogProps) {
  const [pin, setPin] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('permissions');
  const [isVerifying, setIsVerifying] = useState(false);

  const handlePinSubmit = async () => {
    if (!isParentPinSet()) {
      toast.error('Parent PIN not set yet');
      setPin('');
      return;
    }

    setIsVerifying(true);
    try {
      const isValid = await verifyParentPin(pin);
      if (!isValid) {
        toast.error('Incorrect PIN');
        setPin('');
        return;
      }

      setIsAuthenticated(true);
      toast.success('Access granted');
    } catch (error) {
      console.error('[ParentAccessDialog] PIN verification failed', error);
      toast.error('Unable to verify PIN right now');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleClose = () => {
    setPin('');
    setIsAuthenticated(false);
    setActiveTab('permissions');
    setIsVerifying(false);
    onOpenChange(false);
  };

  const handleDialogOpenChange = (next: boolean) => {
    if (next) {
      onOpenChange(true);
      return;
    }

    if (isVerifying) {
      return;
    }

    handleClose();
  };

  const handleMenuPermissionToggle = (key: keyof ChildProfile['allowedMenuItems']) => {
    onUpdateProfile({
      allowedMenuItems: {
        ...childProfile.allowedMenuItems,
        [key]: !childProfile.allowedMenuItems[key],
      },
    });
    toast.success(`${key} ${childProfile.allowedMenuItems[key] ? 'disabled' : 'enabled'}`);
  };

  const handleVoiceSettingToggle = (key: keyof ChildProfile['voiceSettings']) => {
    if (key === 'speed') return; // Speed uses slider
    onUpdateProfile({
      voiceSettings: {
        ...childProfile.voiceSettings,
        [key]: !childProfile.voiceSettings[key],
      },
    });
  };

  const handleVoiceSpeedChange = (speed: number) => {
    onUpdateProfile({
      voiceSettings: {
        ...childProfile.voiceSettings,
        speed,
      },
    });
  };

  if (!isAuthenticated) {
    const pinSet = isParentPinSet();
    return (
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Parent Access
            </DialogTitle>
            <DialogDescription>
              {pinSet
                ? 'Enter your PIN to access parent controls'
                : 'Set a Parent PIN in onboarding to unlock parent controls'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Parent PIN</Label>
              <Input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder={pinSet ? 'Enter 4-digit PIN' : 'PIN not set'}
                onKeyDown={(e) => e.key === 'Enter' && void handlePinSubmit()}
                autoFocus
                disabled={!pinSet || isVerifying}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={handleClose} variant="outline" className="flex-1" disabled={isVerifying}>
                Cancel
              </Button>
              <Button onClick={() => void handlePinSubmit()} className="flex-1" disabled={!pinSet || isVerifying}>
                {isVerifying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Lock className="w-4 h-4 mr-2" />}
                {isVerifying ? 'Checking...' : 'Unlock'}
              </Button>
            </div>

            {!pinSet && (
              <p className="text-xs text-muted-foreground text-center">
                Parent PIN is required to protect settings from kids.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Parent Controls - {childProfile.name}
          </DialogTitle>
          <DialogDescription>
            Manage permissions and settings for this profile
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="permissions">Menu Access</TabsTrigger>
            <TabsTrigger value="voice">Voice Settings</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
          </TabsList>

          {/* Menu Permissions Tab */}
          <TabsContent value="permissions" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Games Menu</Label>
                  <p className="text-xs text-muted-foreground">Access to game selection</p>
                </div>
                <Switch
                  checked={childProfile.allowedMenuItems.games}
                  onCheckedChange={() => handleMenuPermissionToggle('games')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Tutorials</Label>
                  <p className="text-xs text-muted-foreground">Access to tutorial island</p>
                </div>
                <Switch
                  checked={childProfile.allowedMenuItems.tutorials}
                  onCheckedChange={() => handleMenuPermissionToggle('tutorials')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Achievements</Label>
                  <p className="text-xs text-muted-foreground">View badges and progress</p>
                </div>
                <Switch
                  checked={childProfile.allowedMenuItems.achievements}
                  onCheckedChange={() => handleMenuPermissionToggle('achievements')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Leaderboard</Label>
                  <p className="text-xs text-muted-foreground">Compare with others (anonymous)</p>
                </div>
                <Switch
                  checked={childProfile.allowedMenuItems.leaderboard}
                  onCheckedChange={() => handleMenuPermissionToggle('leaderboard')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Settings</Label>
                  <p className="text-xs text-muted-foreground">Change app settings</p>
                </div>
                <Switch
                  checked={childProfile.allowedMenuItems.settings}
                  onCheckedChange={() => handleMenuPermissionToggle('settings')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Profile Editing</Label>
                  <p className="text-xs text-muted-foreground">Edit name, avatar, etc.</p>
                </div>
                <Switch
                  checked={childProfile.allowedMenuItems.profile}
                  onCheckedChange={() => handleMenuPermissionToggle('profile')}
                />
              </div>
            </div>
          </TabsContent>

          {/* Voice Settings Tab */}
          <TabsContent value="voice" className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Voice Enabled</Label>
                  <p className="text-xs text-muted-foreground">Text-to-speech on/off</p>
                </div>
                <Switch
                  checked={childProfile.voiceSettings.enabled}
                  onCheckedChange={() => handleVoiceSettingToggle('enabled')}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label>Auto-Play</Label>
                  <p className="text-xs text-muted-foreground">Automatically read questions</p>
                </div>
                <Switch
                  checked={childProfile.voiceSettings.autoPlay}
                  onCheckedChange={() => handleVoiceSettingToggle('autoPlay')}
                />
              </div>

              <div>
                <Label>Voice Speed</Label>
                <p className="text-xs text-muted-foreground mb-2">
                  Current: {childProfile.voiceSettings.speed}x
                </p>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleVoiceSpeedChange(0.75)}
                    className={childProfile.voiceSettings.speed === 0.75 ? 'bg-primary/20' : ''}
                  >
                    Slow (0.75x)
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleVoiceSpeedChange(1.0)}
                    className={childProfile.voiceSettings.speed === 1.0 ? 'bg-primary/20' : ''}
                  >
                    Normal (1x)
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleVoiceSpeedChange(1.25)}
                    className={childProfile.voiceSettings.speed === 1.25 ? 'bg-primary/20' : ''}
                  >
                    Fast (1.25x)
                  </Button>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Actions Tab */}
          <TabsContent value="actions" className="space-y-4">
            <div className="space-y-3">
              <Button
                onClick={() => {
                  handleClose();
                  toast.success('Returning to game');
                }}
                className="w-full"
                variant="outline"
              >
                <Settings className="w-4 h-4 mr-2" />
                Return to Game
              </Button>

              <Button
                onClick={() => {
                  handleClose();
                  onExitToParent();
                }}
                className="w-full"
                variant="secondary"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Exit to Parent Dashboard
              </Button>
            </div>

            <div className="p-4 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Tip:</strong> All changes are saved automatically. You can return
                to the game and these settings will remain in effect.
              </p>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end">
          <Button onClick={handleClose}>
            Done
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ParentAccessDialog;
