import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X, Check, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '@/hooks/use-toast';
import { getGamesGroupedByCategory, getGamePrimarySkillNames, GAME_CATEGORY_LABELS, type GameTypeId } from '@/config/skillsConfig';
import {
  dobFromMonthYear,
  monthYearFromDob,
  ageFromDob,
  getAgeBandFromAge,
  AGE_BAND_INFO,
} from '@/config/ageBands';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import type { ChildSettings } from '@/components/dashboard/ChildSettingsModal';
import { loadChildProfileSettings, saveChildProfileSettings } from './childProfileStorageHelpers';

// Mobile-friendly segmented control option
function SegmentedOption({
  selected,
  onClick,
  label,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-all
        ${selected ? 'bg-primary text-primary-foreground shadow-sm scale-[1.02]' : 'bg-muted text-muted-foreground hover:bg-muted/80'}
      `}
    >
      {label}
    </button>
  );
}

// Local (profile-level) settings edited in this modal and persisted locally.
// This is intentionally separate from ChildSettingsModal's canonical parental-control settings.
type LocalProfileSettings = {
  allowedGames: string[]; // empty => all allowed
  startingDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
};

type EditChildProfileSettings = ChildSettings & LocalProfileSettings;

interface EditChildProfileModalProps {
  open: boolean;
  child: { id: string | number; name: string; avatar: string; age?: number; dob?: string } | null;
  avatars: string[];
  onClose: () => void;
  onSave: (id: string | number, updates: { name: string; avatar: string; age: number; dob?: string }, settings: ChildSettings) => Promise<void> | void;
  onCreate?: (updates: { name: string; avatar: string; age: number; dob?: string }, settings: EditChildProfileSettings) => Promise<void> | void;
}

const DEFAULT_SETTINGS: EditChildProfileSettings = {
  screenTimeLimit: 30,
  ageAppropriateOnly: true,
  allowCompetitive: false,
  allowSocial: false,
  allowedGames: [],
  startingDifficulty: 'medium',
};

// We'll dynamically render games grouped by category using helpers
const groupedGamesStatic = getGamesGroupedByCategory();

const BIRTH_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Valid playing ages are 3–17 → build the selectable birth-year window from "today".
const CURRENT_YEAR = new Date().getFullYear();
const MIN_BIRTH_YEAR = CURRENT_YEAR - 17;
const MAX_BIRTH_YEAR = CURRENT_YEAR - 3;
const BIRTH_YEARS = Array.from(
  { length: MAX_BIRTH_YEAR - MIN_BIRTH_YEAR + 1 },
  (_, i) => MAX_BIRTH_YEAR - i,
);


export default function EditChildProfileModal({ open, child, avatars, onClose, onSave, onCreate }: EditChildProfileModalProps) {
  const [name, setName] = useState(child?.name || '');
  const [birthMonth, setBirthMonth] = useState<number | undefined>(undefined);
  const [birthYear, setBirthYear] = useState<number | undefined>(undefined);
  const [avatar, setAvatar] = useState<string>(child?.avatar || avatars[0] || '🦁');
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<EditChildProfileSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>('profile');

  useEffect(() => {
    setName(child?.name || '');
    setAvatar(child?.avatar || avatars[0] || '🦁');

    // Birthday is canonical. Prefer stored DOB; fall back to deriving an
    // approximate birth year from a legacy stored age (month left empty).
    const fromDob = child?.dob ? monthYearFromDob(child.dob) : undefined;
    if (fromDob) {
      setBirthMonth(fromDob.month);
      setBirthYear(fromDob.year);
    } else if (typeof child?.age === 'number') {
      setBirthMonth(undefined);
      setBirthYear(CURRENT_YEAR - child.age);
    } else {
      setBirthMonth(undefined);
      setBirthYear(undefined);
    }

    // Load settings for this child from storage
    if (child?.id) {
      const loaded = loadChildProfileSettings(child.id);
      if (loaded) {
        setSettings(prev => ({ ...prev, ...loaded }));
        return;
      }
    }
    setSettings(DEFAULT_SETTINGS);
  }, [child, avatars, open]); // Added 'open' dependency to reset when re-opened

  if (!open) return null;

  const isCreateMode = child === null;

  // Derive the canonical DOB + exact age from the birthday selection.
  const resolvedDob = birthMonth && birthYear ? dobFromMonthYear(birthMonth, birthYear) : undefined;
  const resolvedAge = ageFromDob(resolvedDob) ?? child?.age;
  const ageBand = typeof resolvedAge === 'number' ? getAgeBandFromAge(resolvedAge) : undefined;
  const ageBandLabel = ageBand ? AGE_BAND_INFO[ageBand].label : undefined;

  const toggleGame = (gameId: GameTypeId) => {
    setSettings(prev => {
      const allowed = prev.allowedGames || [];
      const has = allowed.includes(gameId);
      const next = has ? allowed.filter(g => g !== gameId) : [...allowed, gameId];
      return { ...prev, allowedGames: next };
    });
  };

  const handleSave = async () => {
    const trimmedName = name.trim();
    if (isCreateMode && !trimmedName) {
      toast({
        title: 'Child name required',
        description: 'Enter a child name before creating the profile.',
        variant: 'destructive',
      });
      return;
    }

    if (typeof resolvedAge !== 'number') {
      toast({
        title: 'Birthday required',
        description: 'Pick the birth month and year so we can set the right level.',
        variant: 'destructive',
      });
      return;
    }

    const finalName = trimmedName || child?.name || '';
    setSaving(true);
    try {
      // Only pass canonical settings to the dashboard hook (safe + stable contract)
      const canonicalSettings: ChildSettings = {
        screenTimeLimit: settings.screenTimeLimit,
        ageAppropriateOnly: settings.ageAppropriateOnly,
        allowCompetitive: settings.allowCompetitive,
        allowSocial: settings.allowSocial,
      };

      const profileUpdates = { name: finalName, avatar, age: resolvedAge, dob: resolvedDob };

      if (isCreateMode) {
        if (!onCreate) {
          console.warn('Create handler is required when opening child profile modal without a child');
          return;
        }
        await Promise.resolve(onCreate?.(profileUpdates, settings));
      } else {
        saveChildProfileSettings(child.id, settings);
        await Promise.resolve(onSave(child.id, profileUpdates, canonicalSettings));
      }
      onClose();
    } catch (e) {
      console.error('Failed to save child profile', e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-purple-50 to-indigo-50">
              <div>
                <h3 className="text-xl font-black text-foreground">{isCreateMode ? 'Add Child' : `Edit ${child.name}`}</h3>
                <p className="text-sm text-muted-foreground">{isCreateMode ? 'Create a child profile to begin playing' : 'Update profile & parental controls'}</p>
              </div>
              <button onClick={onClose} className="p-2 -mr-2 text-muted-foreground hover:bg-black/5 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Mobile Tabs */}
            <div className="flex p-1 mx-6 mt-4 bg-muted/50 rounded-xl">
              <button
                onClick={() => setActiveTab('profile')}
                className={`flex-1 py-1.5 text-sm font-bold rounded-lg transition-all ${activeTab === 'profile' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
              >
                👤 Profile
              </button>
              <button
                onClick={() => setActiveTab('settings')}
                className={`flex-1 py-1.5 text-sm font-bold rounded-lg transition-all ${activeTab === 'settings' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
              >
                ⚙️ Settings
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6">

              {/* PROFILE TAB */}
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  {/* Name Input */}
                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-gray-700">Display Name</Label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      maxLength={20}
                      className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-lg"
                        placeholder="Enter child's name"
                    />
                  </div>

                  {/* Avatar Selection */}
                  <div className="space-y-2">
                    <Label className="text-sm font-bold text-gray-700">Choose Avatar</Label>
                    <div className="grid grid-cols-5 gap-2">
                      {avatars.map(av => (
                        <button
                          key={av}
                          onClick={() => setAvatar(av)}
                          className={`
                            aspect-square flex items-center justify-center text-3xl rounded-xl transition-all
                            ${avatar === av 
                              ? 'bg-primary/10 ring-2 ring-primary scale-110 shadow-sm' 
                              : 'bg-slate-50 hover:bg-slate-100'}
                          `}
                        >
                          {av}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Birthday Selection (canonical age source) */}
                  <div className="space-y-3">
                    <Label className="text-sm font-bold text-gray-700">🎂 Birthday</Label>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={birthMonth ?? ''}
                        onChange={(e) => setBirthMonth(e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full px-3 py-3 rounded-xl border-2 border-slate-200 bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-base appearance-none"
                        aria-label="Birth month"
                      >
                        <option value="" disabled>Month</option>
                        {BIRTH_MONTHS.map((m, i) => (
                          <option key={m} value={i + 1}>{m}</option>
                        ))}
                      </select>
                      <select
                        value={birthYear ?? ''}
                        onChange={(e) => setBirthYear(e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full px-3 py-3 rounded-xl border-2 border-slate-200 bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-base appearance-none"
                        aria-label="Birth year"
                      >
                        <option value="" disabled>Year</option>
                        {BIRTH_YEARS.map((y) => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>

                    {/* Gamified live age reveal */}
                    <AnimatePresence mode="wait">
                      {typeof resolvedAge === 'number' ? (
                        <motion.div
                          key={`${resolvedAge}-${ageBandLabel}`}
                          initial={{ opacity: 0, scale: 0.9, y: 6 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-purple-100 to-indigo-100 px-4 py-3"
                        >
                          <span className="text-3xl" aria-hidden>{avatar}</span>
                          <div className="leading-tight">
                            <p className="text-base font-black text-purple-900">
                              {(name.trim() || 'Your child')} is {resolvedAge}! 🎉
                            </p>
                            {ageBandLabel && (
                              <span className="inline-block mt-1 rounded-full bg-white/70 px-2.5 py-0.5 text-xs font-bold text-purple-700">
                                Ages {ageBandLabel} level
                              </span>
                            )}
                          </div>
                        </motion.div>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          Pick a birth month and year to set the right level. 🌱
                        </p>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}

              {/* SETTINGS TAB */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  {/* Time Limit */}
                  <div className="space-y-2">
                    <Label className="text-sm font-bold">Daily Time Limit</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {[15,30,45,60,90,0].map(v => (
                        <SegmentedOption
                          key={v}
                          label={v === 0 ? '∞ Unlimited' : `${v} min`}
                          selected={settings.screenTimeLimit === v}
                          onClick={() => setSettings(p => ({ ...p, screenTimeLimit: v }))}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Starting Difficulty */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-bold">Starting Difficulty Level</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            The system automatically adjusts difficulty as your child plays. This sets the initial starting point.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="flex gap-2 bg-muted/30 p-1 rounded-xl">
                      {['easy','medium','hard','expert'].map(d => (
                         <button
                           key={d}
                           onClick={() => setSettings(p => ({ ...p, startingDifficulty: d as EditChildProfileSettings['startingDifficulty'] }))}
                           className={`
                             flex-1 py-2 text-xs font-bold rounded-lg capitalize transition-all
                             ${settings.startingDifficulty === d 
                               ? 'bg-white shadow-sm text-primary border border-slate-200' 
                               : 'text-muted-foreground hover:text-foreground'}
                           `}
                         >
                           {d}
                         </button>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      💡 Tip: Choose based on your child's skill level. The system will increase or decrease difficulty automatically.
                    </p>
                  </div>

                  {/* Allowed Games */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Label className="text-sm font-bold">Allowed Games</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="w-4 h-4 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            Choose which games your child has access to. Leave all unchecked to allow all games.
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <div className="grid grid-cols-1 gap-3 max-h-[400px] overflow-y-auto">
                      {Object.entries(groupedGamesStatic).map(([category, games]) => {
                        const categoryMeta = GAME_CATEGORY_LABELS[category as keyof typeof GAME_CATEGORY_LABELS];
                        return (
                        <div key={category} className="space-y-2">
                          <h4 className="text-xs font-semibold text-muted-foreground">
                            {categoryMeta.emoji} {categoryMeta.name}
                          </h4>
                          {games.map(game => {
                            const isSelected = settings.allowedGames?.includes(game.id);
                            const skillNames = getGamePrimarySkillNames(game.id as GameTypeId);
                            return (
                              <button
                                key={game.id}
                                onClick={() => toggleGame(game.id as GameTypeId)}
                                className={`flex items-start justify-between px-4 py-3 rounded-xl border-2 transition-all text-left w-full ${
                                  isSelected 
                                    ? 'bg-primary/5 border-primary text-primary-foreground font-semibold' 
                                    : 'bg-white border-slate-100 text-slate-600 hover:border-slate-200'
                                 }`}
                               >
                                <div>
                                  <span className="font-medium">{game.emoji} {game.name}</span>
                                  <p className="text-xs text-muted-foreground mt-1">
                                    Skills: {skillNames.slice(0, 2).join(', ')}
                                  </p>
                                </div>
                                {isSelected && <Check className="w-4 h-4 text-primary mt-1" />}
                              </button>
                            );
                          })}
                        </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t bg-slate-50 flex gap-3">
               <Button variant="ghost" className="flex-1" onClick={onClose}>
                 Cancel
               </Button>
               <Button
                 className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg"
                 onClick={handleSave}
                 disabled={saving}
               >
                 {saving ? (isCreateMode ? 'Creating...' : 'Saving...') : (isCreateMode ? 'Create Child' : 'Save Changes')}
               </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
