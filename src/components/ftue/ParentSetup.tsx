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
import { Mail, Clock, Shield, ChevronRight, SkipForward, CalendarDays } from 'lucide-react';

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
  parentAge?: number;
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
    parentAge: undefined,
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

        <div className="game-card p-5 space-y-5">
          {/* Step 1: Email - Blue for trust/communication */}
          <div className="bg-gradient-to-r from-blue-50 to-sky-50 rounded-xl p-4 border border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-sm">
                <span className="text-sm font-bold text-white">1</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2 text-blue-800">
                <Mail className="w-4 h-4" />
                Weekly Progress Reports
              </Label>
            </div>
            <Input
              type="email"
              value={settings.email}
              onChange={(e) => updateSettings('email', e.target.value)}
              placeholder="parent@example.com"
              className="h-12 border-blue-200 focus:border-blue-400"
            />
            <p className="text-xs text-blue-600 mt-2 ml-1 flex items-center gap-1">
              📧 Get updates on {childName}'s learning journey
            </p>
          </div>

          {/* Step 2: Screen Time - Amber for mindfulness/balance */}
          <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl p-4 border border-amber-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center shadow-sm">
                <span className="text-sm font-bold text-white">2</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2 text-amber-800">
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
                      ? 'border-amber-500 bg-amber-100 shadow-md'
                      : 'border-amber-200 bg-white hover:border-amber-400'
                  }`}
                >
                  <div className={`font-bold text-sm ${settings.screenTimeLimit === limit.value ? 'text-amber-800' : 'text-gray-700'}`}>
                    {limit.label}
                  </div>
                  <div className="text-[10px] text-amber-600">{limit.description}</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Step 3: Content Filters - Green for safety/protection */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center shadow-sm">
                <span className="text-sm font-bold text-white">3</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2 text-green-800">
                <Shield className="w-4 h-4" />
                Content Filters
              </Label>
            </div>
            <div className="space-y-2">
              {/* Age-appropriate - Always recommended */}
              <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                settings.ageAppropriateOnly 
                  ? 'bg-green-100 border-green-400' 
                  : 'bg-white border-green-200'
              }`}>
                <Checkbox
                  id="age-appropriate"
                  checked={settings.ageAppropriateOnly}
                  onCheckedChange={(checked) =>
                    updateSettings('ageAppropriateOnly', checked as boolean)
                  }
                  className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                />
                <div className="flex-1">
                  <Label htmlFor="age-appropriate" className="font-bold cursor-pointer text-green-800">
                    Age-appropriate only ✓
                  </Label>
                  <p className="text-xs text-green-600">
                    Only show content for {childName}'s age
                  </p>
                </div>
              </div>

              {/* Competitive - Optional */}
              <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                settings.allowCompetitive 
                  ? 'bg-amber-50 border-amber-300' 
                  : 'bg-white border-gray-200'
              }`}>
                <Checkbox
                  id="competitive"
                  checked={settings.allowCompetitive}
                  onCheckedChange={(checked) =>
                    updateSettings('allowCompetitive', checked as boolean)
                  }
                  className="data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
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

              {/* Social - Requires caution */}
              <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                settings.allowSocial 
                  ? 'bg-purple-50 border-purple-300' 
                  : 'bg-white border-gray-200'
              }`}>
                <Checkbox
                  id="social"
                  checked={settings.allowSocial}
                  onCheckedChange={(checked) =>
                    updateSettings('allowSocial', checked as boolean)
                  }
                  className="data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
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

          {/* Step 4: Parent Age (optional) - Gray/subtle for optional */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-gray-400 flex items-center justify-center shadow-sm">
                <span className="text-sm font-bold text-white">4</span>
              </div>
              <Label className="text-base font-bold flex items-center gap-2 text-gray-600">
                <CalendarDays className="w-4 h-4" />
                Parent Age <span className="text-xs font-normal">(optional)</span>
              </Label>
            </div>
            <Input
              type="number"
              value={settings.parentAge ?? ''}
              onChange={(e) => updateSettings('parentAge', e.target.value ? Number(e.target.value) : undefined)}
              placeholder="e.g. 35"
              className="h-12 border-gray-200"
            />
            <p className="text-xs text-gray-500 mt-2 ml-1">
              💡 Helps us personalize tips and notifications for you
            </p>
          </div>

          {/* Note about per-child settings */}
          <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100">
            <p className="text-xs text-blue-700 flex items-start gap-2">
              <span className="text-base">👶</span>
              <span>
                These settings are for <strong>{childName}</strong> only.
                You can set different limits for each child from the Parent Dashboard.
              </span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          <Button
            variant="outline"
            onClick={handleSkip}
            className="flex-1 h-14 rounded-xl border-2 border-gray-300 hover:border-gray-400 text-gray-600"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip for now
          </Button>

          <Button
            onClick={handleComplete}
            className="flex-1 h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg font-bold text-base"
          >
            Save Settings
            <ChevronRight className="w-5 h-5 ml-2" />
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
