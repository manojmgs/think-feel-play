/**
 * ChildSettingsModal - Per-Child Screen Time & Content Settings
 *
 * Allows parents to configure:
 * - Screen time limits
 * - Content filters (age-appropriate, competitive, social)
 *
 * These are the same settings from FTUE ParentSetup, but accessible from the dashboard
 * for editing or if the parent skipped during FTUE.
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Shield, Save, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ChildSettingsModalProps {
  childName: string;
  childAge: number;
  childId?: string | number;
  onClose: () => void;
  onSave: (settings: ChildSettings) => void;
}

export interface ChildSettings {
  screenTimeLimit: number; // minutes per day, 0 = unlimited
  ageAppropriateOnly: boolean;
  allowCompetitive: boolean;
  allowSocial: boolean;
}

const screenTimeLimits = [
  { value: 30, label: '30 min/day', description: 'Recommended for ages 3-5', color: 'from-green-50 to-emerald-50 border-green-300' },
  { value: 60, label: '1 hour/day', description: 'Recommended for ages 6-9', color: 'from-blue-50 to-sky-50 border-blue-300' },
  { value: 120, label: '2 hours/day', description: 'Recommended for ages 10+', color: 'from-amber-50 to-yellow-50 border-amber-300' },
  { value: 0, label: 'Unlimited', description: 'No daily limit', color: 'from-gray-50 to-slate-50 border-gray-300' },
];

function getRecommendedLimit(age: number): number {
  if (age <= 5) return 30;
  if (age <= 9) return 60;
  return 120;
}

export function ChildSettingsModal({ childName, childAge, childId, onClose, onSave }: ChildSettingsModalProps) {
  const [settings, setSettings] = useState<ChildSettings>({
    screenTimeLimit: getRecommendedLimit(childAge),
    ageAppropriateOnly: true,
    allowCompetitive: false,
    allowSocial: false,
  });

  // Load existing settings from localStorage
  useEffect(() => {
    try {
      // Prefer stable per-child key by id, fallback to name key for legacy
      const keys = [
        childId !== undefined ? `pequemente_child_settings_${childId}` : null,
        `pequemente_child_settings_${childName}`,
        'pequemente_ftue_state',
      ].filter(Boolean) as string[];

      for (const key of keys) {
        const stored = localStorage.getItem(key);
        if (stored) {
          const parsed = JSON.parse(stored);
          // From FTUE state
          if (parsed.parentSettings) {
            setSettings({
              screenTimeLimit: parsed.parentSettings.screenTimeLimit ?? getRecommendedLimit(childAge),
              ageAppropriateOnly: parsed.parentSettings.ageAppropriateOnly ?? true,
              allowCompetitive: parsed.parentSettings.allowCompetitive ?? false,
              allowSocial: parsed.parentSettings.allowSocial ?? false,
            });
            break;
          }
          // Direct child settings
          if (parsed.screenTimeLimit !== undefined) {
            setSettings({
              screenTimeLimit: parsed.screenTimeLimit,
              ageAppropriateOnly: parsed.ageAppropriateOnly ?? true,
              allowCompetitive: parsed.allowCompetitive ?? false,
              allowSocial: parsed.allowSocial ?? false,
            });
            break;
          }
        }
      }
    } catch (e) {
      console.error('Failed to load child settings:', e);
    }
  }, [childName, childAge, childId]);

  const updateSetting = <K extends keyof ChildSettings>(key: K, value: ChildSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const recommendedLimit = getRecommendedLimit(childAge);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-purple-500 to-indigo-500 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">⚙️ Settings for {childName}</h2>
              <p className="text-xs text-purple-100">Manage screen time & content filters</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 space-y-5">
            {/* Screen Time Section */}
            <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-xl p-4 border border-amber-200">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-white" />
                </div>
                <Label className="text-base font-bold text-amber-800">
                  Daily Screen Time
                </Label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {screenTimeLimits.map((limit) => {
                  const isSelected = settings.screenTimeLimit === limit.value;
                  const isRecommended = limit.value === recommendedLimit;

                  return (
                    <button
                      key={limit.value}
                      onClick={() => updateSetting('screenTimeLimit', limit.value)}
                      className={`p-3 rounded-xl text-left transition-all border-2 relative ${
                        isSelected
                          ? 'border-amber-500 bg-amber-100 shadow-md ring-2 ring-amber-200'
                          : 'border-amber-200 bg-white hover:border-amber-400'
                      }`}
                    >
                      {isRecommended && (
                        <span className="absolute -top-2 -right-2 text-xs bg-green-500 text-white px-1.5 py-0.5 rounded-full font-bold">
                          ✓
                        </span>
                      )}
                      <div className={`font-bold text-sm ${isSelected ? 'text-amber-800' : 'text-gray-700'}`}>
                        {limit.label}
                      </div>
                      <div className="text-[10px] text-amber-600">{limit.description}</div>
                    </button>
                  );
                })}
              </div>

              <p className="text-xs text-amber-700 mt-3 flex items-center gap-1">
                💡 Based on {childName}'s age ({childAge}), we recommend <strong>{recommendedLimit === 0 ? 'Unlimited' : `${recommendedLimit} min/day`}</strong>
              </p>
            </div>

            {/* Content Filters Section */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-200">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <Label className="text-base font-bold text-green-800">
                  Content Filters
                </Label>
              </div>

              <div className="space-y-2">
                {/* Age-appropriate */}
                <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                  settings.ageAppropriateOnly 
                    ? 'bg-green-100 border-green-400' 
                    : 'bg-white border-gray-200'
                }`}>
                  <Checkbox
                    id="age-appropriate"
                    checked={settings.ageAppropriateOnly}
                    onCheckedChange={(checked) => updateSetting('ageAppropriateOnly', checked as boolean)}
                    className="border-green-400 data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                  />
                  <div className="flex-1">
                    <Label htmlFor="age-appropriate" className="font-bold cursor-pointer text-green-800 flex items-center gap-1">
                      Age-appropriate only
                      {settings.ageAppropriateOnly && <span className="text-xs">✓</span>}
                    </Label>
                    <p className="text-xs text-green-600">
                      Only show content suitable for {childName}'s age
                    </p>
                  </div>
                </div>

                {/* Competitive games */}
                <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                  settings.allowCompetitive 
                    ? 'bg-amber-50 border-amber-300' 
                    : 'bg-white border-gray-200'
                }`}>
                  <Checkbox
                    id="competitive"
                    checked={settings.allowCompetitive}
                    onCheckedChange={(checked) => updateSetting('allowCompetitive', checked as boolean)}
                    className="border-amber-400 data-[state=checked]:bg-amber-500 data-[state=checked]:border-amber-500"
                  />
                  <div className="flex-1">
                    <Label htmlFor="competitive" className="font-medium cursor-pointer text-gray-800">
                      Competitive games
                    </Label>
                    <p className="text-xs text-gray-600">
                      Allow leaderboards and rankings
                    </p>
                  </div>
                </div>

                {/* Social features */}
                <div className={`flex items-center space-x-3 p-3 rounded-xl border-2 transition-all ${
                  settings.allowSocial 
                    ? 'bg-purple-50 border-purple-300' 
                    : 'bg-white border-gray-200'
                }`}>
                  <Checkbox
                    id="social"
                    checked={settings.allowSocial}
                    onCheckedChange={(checked) => updateSetting('allowSocial', checked as boolean)}
                    className="border-purple-400 data-[state=checked]:bg-purple-500 data-[state=checked]:border-purple-500"
                  />
                  <div className="flex-1">
                    <Label htmlFor="social" className="font-medium cursor-pointer text-gray-800">
                      Social features
                    </Label>
                    <p className="text-xs text-gray-600">
                      Allow sharing and friends
                    </p>
                  </div>
                </div>
              </div>

              {!settings.ageAppropriateOnly && (
                <div className="mt-3 p-2 bg-amber-100 border border-amber-300 rounded-lg flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-amber-700">
                    Disabling age-appropriate filtering may expose {childName} to content designed for older children.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-gray-50 p-4 border-t flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 h-12 rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={() => onSave(settings)}
              className="flex-1 h-12 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 font-bold"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Settings
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default ChildSettingsModal;
