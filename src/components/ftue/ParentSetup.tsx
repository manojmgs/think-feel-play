/**
 * ParentSetup - Parent Dashboard Setup (One-Time)
 *
 * FTUE Screen 5: Quick parent configuration
 *
 * Features:
 * - Parent email (optional) for weekly reports
 * - Screen time limit selection
 * - Content filters (age-appropriate, competitive, social)
 * - Skip for now option
 *
 * Part of FTUE (First-Time User Experience)
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Mail, Clock, Shield, ChevronRight, SkipForward } from 'lucide-react';

interface ParentSetupProps {
  childName: string;
  onComplete: (settings: ParentSettings) => void;
  onSkip: () => void;
  onBack?: () => void;
}

export interface ParentSettings {
  email: string;
  screenTimeLimit: number; // minutes per day, 0 = unlimited
  ageAppropriateOnly: boolean;
  allowCompetitive: boolean;
  allowSocial: boolean;
}

const screenTimeLimits = [
  { value: 30, label: '30 min/day', description: 'Recommended for ages 3-5' },
  { value: 60, label: '1 hour/day', description: 'Recommended for ages 6-9' },
  { value: 120, label: '2 hours/day', description: 'Recommended for ages 10+' },
  { value: 0, label: 'Unlimited', description: 'No daily limit' },
];

export function ParentSetup({ childName, onComplete, onSkip, onBack }: ParentSetupProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();

  const [settings, setSettings] = useState<ParentSettings>({
    email: '',
    screenTimeLimit: 60,
    ageAppropriateOnly: true,
    allowCompetitive: false,
    allowSocial: false,
  });

  const updateSettings = <K extends keyof ParentSettings>(key: K, value: ParentSettings[K]) => {
    feedbackClick();
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleComplete = () => {
    feedbackSuccess();
    onComplete(settings);
  };

  const handleSkip = () => {
    feedbackClick();
    onSkip();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <motion.span
            className="text-5xl inline-block mb-2"
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            👨‍👩‍👧‍👦
          </motion.span>
          <h1 className="text-2xl font-black text-foreground">
            Parent Dashboard Setup
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Quick setup for {childName}'s account (2 minutes)
          </p>
        </div>

        <div className="game-card p-5 space-y-6">
          {/* Step 1: Email */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">1</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Parent Email (Optional)
              </Label>
            </div>
            <Input
              type="email"
              value={settings.email}
              onChange={(e) => updateSettings('email', e.target.value)}
              placeholder="parent@example.com"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground mt-1 ml-1">
              → Get weekly progress reports
            </p>
          </div>

          {/* Step 2: Screen Time */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">2</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Screen Time Limit
              </Label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {screenTimeLimits.map((limit) => (
                <motion.button
                  key={limit.value}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => updateSettings('screenTimeLimit', limit.value)}
                  className={`p-3 rounded-xl text-left transition-all border-2 ${
                    settings.screenTimeLimit === limit.value
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card hover:border-primary/50'
                  }`}
                >
                  <div className="font-bold text-sm">{limit.label}</div>
                  <div className="text-[10px] text-muted-foreground">{limit.description}</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Step 3: Content Filters */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">3</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Content Filters
              </Label>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                <Checkbox
                  id="age-appropriate"
                  checked={settings.ageAppropriateOnly}
                  onCheckedChange={(checked) =>
                    updateSettings('ageAppropriateOnly', checked as boolean)
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="age-appropriate" className="font-medium cursor-pointer">
                    Age-appropriate only
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Only show content for {childName}'s age
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                <Checkbox
                  id="competitive"
                  checked={settings.allowCompetitive}
                  onCheckedChange={(checked) =>
                    updateSettings('allowCompetitive', checked as boolean)
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="competitive" className="font-medium cursor-pointer">
                    Competitive games
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Allow leaderboards and rankings
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50">
                <Checkbox
                  id="social"
                  checked={settings.allowSocial}
                  onCheckedChange={(checked) =>
                    updateSettings('allowSocial', checked as boolean)
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="social" className="font-medium cursor-pointer">
                    Social features
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Allow sharing and friends
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="flex-1 h-12 rounded-xl"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip for now
          </Button>

          <Button
            onClick={handleComplete}
            className="flex-1 h-12 rounded-xl"
          >
            Save & Continue
            <ChevronRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {/* Back button */}
        {onBack && (
          <button
            onClick={onBack}
            className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back
          </button>
        )}
      </motion.div>
    </div>
  );
}

export default ParentSetup;
