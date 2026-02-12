/**
 * ParentSetup - Parent Dashboard Setup (One-Time)
 *
 * FTUE Screen 5: Quick parent configuration
 *
 * Theme-Aware: Works with both Thinking Island (light) and Cyber Core (dark) themes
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
import { useTheme } from '@/contexts/ThemeContext';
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
  initialEmail?: string;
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

export function ParentSetup({ childName, onComplete, onSkip, onBack, initialEmail }: ParentSetupProps) {
  const { feedbackClick, feedbackSuccess } = useDeviceFeedback();
  const { theme } = useTheme();
  const isDark = theme === 'cyber';

  const [settings, setSettings] = useState<ParentSettings>({
    email: initialEmail || '',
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

  // Theme-aware styles
  const sectionStyles = {
    email: isDark
      ? 'bg-blue-900/30 border-blue-500/50'
      : 'bg-gradient-to-r from-blue-50 to-sky-50 border-blue-200',
    screenTime: isDark
      ? 'bg-amber-900/30 border-amber-500/50'
      : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-200',
    filters: isDark
      ? 'bg-green-900/30 border-green-500/50'
      : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200',
    optional: isDark
      ? 'bg-gray-800/50 border-gray-600'
      : 'bg-gray-50 border-gray-200',
  };

  const textStyles = {
    sectionTitle: isDark ? 'text-white' : 'text-gray-800',
    sectionDesc: isDark ? 'text-gray-300' : 'text-gray-600',
    label: isDark ? 'text-white' : 'text-gray-700',
    hint: isDark ? 'text-gray-400' : 'text-gray-500',
  };

  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col flex-1 min-h-0"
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

        <div className={`rounded-2xl p-5 space-y-5 flex-1 min-h-0 overflow-y-auto ${isDark ? 'bg-gray-900/80 backdrop-blur border border-gray-700' : 'bg-card shadow-xl border border-border'}`}>

          {/* Step 1: Email */}
          <div className={`rounded-xl p-4 border ${sectionStyles.email}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${isDark ? 'bg-blue-500' : 'bg-blue-500'}`}>
                <span className="text-sm font-bold text-white">1</span>
              </div>
              <Label className={`text-base font-bold flex items-center gap-2 ${textStyles.sectionTitle}`}>
                <Mail className="w-4 h-4" />
                Weekly Progress Reports
              </Label>
            </div>
            <Input
              type="email"
              value={settings.email}
              onChange={(e) => updateSettings('email', e.target.value)}
              placeholder="parent@example.com"
              className={`h-12 ${isDark ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-500' : 'border-blue-200'}`}
            />
            <p className={`text-xs mt-2 ml-1 flex items-center gap-1 ${textStyles.hint}`}>
              📧 Get updates on {childName}'s learning journey
            </p>
          </div>

          {/* Step 2: Screen Time */}
          <div className={`rounded-xl p-4 border ${sectionStyles.screenTime}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${isDark ? 'bg-amber-500' : 'bg-amber-500'}`}>
                <span className="text-sm font-bold text-white">2</span>
              </div>
              <Label className={`text-base font-bold flex items-center gap-2 ${textStyles.sectionTitle}`}>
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
                      ? isDark 
                        ? 'border-amber-400 bg-amber-500/20 shadow-lg shadow-amber-500/20' 
                        : 'border-amber-500 bg-amber-100 shadow-md'
                      : isDark 
                        ? 'border-gray-600 bg-gray-800/50 hover:border-amber-500/50' 
                        : 'border-amber-200 bg-white hover:border-amber-400'
                  }`}
                >
                  <div className={`font-bold text-sm ${settings.screenTimeLimit === limit.value ? (isDark ? 'text-amber-300' : 'text-amber-800') : textStyles.label}`}>
                    {limit.label}
                  </div>
                  <div className={`text-[10px] ${isDark ? 'text-gray-400' : 'text-amber-600'}`}>{limit.description}</div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Step 3: Content Filters */}
          <div className={`rounded-xl p-4 border ${sectionStyles.filters}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${isDark ? 'bg-green-500' : 'bg-green-500'}`}>
                <span className="text-sm font-bold text-white">3</span>
              </div>
              <Label className={`text-base font-bold flex items-center gap-2 ${textStyles.sectionTitle}`}>
                <Shield className="w-4 h-4" />
                Content Filters
              </Label>
            </div>
            <div className="space-y-2">
              {/* Age-appropriate */}
              <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                settings.ageAppropriateOnly 
                  ? isDark ? 'bg-green-500/20 border-green-400' : 'bg-green-100 border-green-400'
                  : isDark ? 'bg-gray-800/50 border-gray-600' : 'bg-white border-gray-200'
              }`}>
                <Checkbox
                  id="age-appropriate"
                  checked={settings.ageAppropriateOnly}
                  onCheckedChange={(checked) => updateSettings('ageAppropriateOnly', checked as boolean)}
                  className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                />
                <div className="flex-1">
                  <Label htmlFor="age-appropriate" className={`font-bold cursor-pointer ${isDark ? 'text-green-300' : 'text-green-800'}`}>
                    Age-appropriate only ✓
                  </Label>
                  <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-green-600'}`}>
                    Only show content for {childName}'s age
                  </p>
                </div>
              </div>

              {/* Competitive */}
              <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                settings.allowCompetitive 
                  ? isDark ? 'bg-amber-500/20 border-amber-400' : 'bg-amber-50 border-amber-300'
                  : isDark ? 'bg-gray-800/50 border-gray-600' : 'bg-white border-gray-200'
              }`}>
                <Checkbox
                  id="competitive"
                  checked={settings.allowCompetitive}
                  onCheckedChange={(checked) => updateSettings('allowCompetitive', checked as boolean)}
                  className="data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
                />
                <div className="flex-1">
                  <Label htmlFor="competitive" className={`font-medium cursor-pointer ${textStyles.label}`}>
                    Competitive games
                  </Label>
                  <p className={`text-xs ${textStyles.hint}`}>
                    Allow leaderboards and rankings
                  </p>
                </div>
              </div>

              {/* Social */}
              <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                settings.allowSocial 
                  ? isDark ? 'bg-purple-500/20 border-purple-400' : 'bg-purple-50 border-purple-300'
                  : isDark ? 'bg-gray-800/50 border-gray-600' : 'bg-white border-gray-200'
              }`}>
                <Checkbox
                  id="social"
                  checked={settings.allowSocial}
                  onCheckedChange={(checked) => updateSettings('allowSocial', checked as boolean)}
                  className="data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                />
                <div className="flex-1">
                  <Label htmlFor="social" className={`font-medium cursor-pointer ${textStyles.label}`}>
                    Social features
                  </Label>
                  <p className={`text-xs ${textStyles.hint}`}>
                    Allow sharing and friends
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Step 4: Parent Age (optional) */}
          <div className={`rounded-xl p-4 border ${sectionStyles.optional}`}>
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm ${isDark ? 'bg-gray-600' : 'bg-gray-400'}`}>
                <span className="text-sm font-bold text-white">4</span>
              </div>
              <Label className={`text-base font-bold flex items-center gap-2 ${textStyles.sectionTitle}`}>
                <CalendarDays className="w-4 h-4" />
                Parent Age <span className="text-xs font-normal opacity-70">(optional)</span>
              </Label>
            </div>
            <Input
              type="number"
              value={settings.parentAge ?? ''}
              onChange={(e) => updateSettings('parentAge', e.target.value ? Number(e.target.value) : undefined)}
              placeholder="e.g. 35"
              className={`h-12 ${isDark ? 'bg-gray-800 border-gray-600 text-white placeholder:text-gray-500' : 'border-gray-200'}`}
            />
            <p className={`text-xs mt-2 ml-1 ${textStyles.hint}`}>
              💡 Helps us personalize tips and notifications for you
            </p>
          </div>

          {/* Per-child settings note */}
          <div className={`rounded-lg p-3 border ${isDark ? 'bg-blue-900/20 border-blue-500/30' : 'bg-blue-50/50 border-blue-100'}`}>
            <p className={`text-xs flex items-start gap-2 ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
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
            className={`flex-1 h-14 rounded-xl border-2 ${isDark ? 'border-gray-600 hover:border-gray-500 text-gray-300 bg-gray-800/50' : 'border-gray-300 hover:border-gray-400 text-gray-600'}`}
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip for now
          </Button>

          <Button
            onClick={handleComplete}
            className="flex-1 h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-lg font-bold text-base text-white"
          >
            Save Settings
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </div>

        {/* Back button */}
        {onBack && (
          <button
            onClick={onBack}
            className={`block mx-auto mt-4 text-sm ${isDark ? 'text-gray-400 hover:text-gray-200' : 'text-muted-foreground hover:text-foreground'}`}
          >
            ← Back
          </button>
        )}
      </motion.div>
    </div>
  );
}

export default ParentSetup;
