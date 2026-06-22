import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { X, Check, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from '@/hooks/use-toast';
import { getGamesGroupedByCategory, getGamePrimarySkillNames, GAME_CATEGORY_LABELS, type GameTypeId } from '@/config/skillsConfig';
import {
  dobFromMonthYear,
  ageFromDob,
} from '@/config/ageBands';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ChildProfileForm } from '@/components/child-profile/ChildProfileForm';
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

// Valid playing ages are 3–17 → build the selectable birth-year window from "today".
const CURRENT_YEAR = new Date().getFullYear();

export default function EditChildProfileModal({ open, child, avatars, onClose, onSave, onCreate }: EditChildProfileModalProps) {
  const [profileName, setProfileName] = useState(child?.name || '');
  const [profileDob, setProfileDob] = useState('');
  const [profileAvatar, setProfileAvatar] = useState<string>(child?.avatar || avatars[0] || '🦁');
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<EditChildProfileSettings>(DEFAULT_SETTINGS);
  const [activeTab, setActiveTab] = useState<'profile' | 'settings'>('profile');

  useEffect(() => {
    setProfileName(child?.name || '');
    setProfileAvatar(child?.avatar || avatars[0] || '🦁');

    // Birthday is canonical. Fall back to an approximate Jan 1 DOB when only
    // a legacy numeric age exists so the shared calendar form can stay canonical.
    if (child?.dob) {
      setProfileDob(child.dob);
    } else if (typeof child?.age === 'number') {
      setProfileDob(dobFromMonthYear(1, CURRENT_YEAR - child.age));
    } else {
      setProfileDob('');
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

  const resolvedAge = ageFromDob(profileDob) ?? child?.age;

  const toggleGame = (gameId: GameTypeId) => {
    setSettings(prev => {
      const allowed = prev.allowedGames || [];
      const has = allowed.includes(gameId);
      const next = has ? allowed.filter(g => g !== gameId) : [...allowed, gameId];
      return { ...prev, allowedGames: next };
    });
  };

  const handleSaveProfile = async (profile: { name: string; avatar: string; age: number; dob: string }) => {
    if (!child) return;

    const finalName = profile.name.trim() || child.name;
    setSaving(true);
    try {
      const canonicalSettings: ChildSettings = {
        screenTimeLimit: settings.screenTimeLimit,
        ageAppropriateOnly: settings.ageAppropriateOnly,
        allowCompetitive: settings.allowCompetitive,
        allowSocial: settings.allowSocial,
      };

      const profileUpdates = {
        name: finalName,
        avatar: profile.avatar,
        age: profile.age,
        dob: profile.dob || undefined,
      };

      saveChildProfileSettings(child.id, settings);
      await Promise.resolve(onSave(child.id, profileUpdates, canonicalSettings));
      onClose();
    } catch (e) {
      console.error('Failed to save child profile', e);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!child) {
      return;
    }

    if (typeof resolvedAge !== 'number') {
      toast({
        title: 'Birthday required',
        description: 'Pick the birthday so we can set the right level.',
        variant: 'destructive',
      });
      return;
    }

    await handleSaveProfile({
      name: profileName,
      avatar: profileAvatar,
      age: resolvedAge,
      dob: profileDob,
    });
  };

  const handleCreate = async (profile: { name: string; avatar: string; age: number; dob: string }) => {
    if (!onCreate) {
      console.warn('Create handler is required when opening child profile modal without a child');
      return;
    }

    setSaving(true);
    try {
      await Promise.resolve(onCreate({
        name: profile.name,
        avatar: profile.avatar,
        age: profile.age,
        dob: profile.dob,
      }, settings));
      onClose();
    } catch (e) {
      console.error('Failed to create child profile', e);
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

            {isCreateMode ? (
              <div className="flex-1 overflow-y-auto p-6">
                <ChildProfileForm
                  title="Add child"
                  description="Use the same child profile form everywhere: child name, birthday calendar, and avatar in one step."
                  submitLabel={saving ? 'Creating...' : 'Create Child'}
                  onSubmit={handleCreate}
                  onBack={onClose}
                  backLabel="Cancel"
                  isSubmitting={saving}
                  avatarFallbacks={avatars}
                  hideIntro
                />
              </div>
            ) : (
              <>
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
                    <ChildProfileForm
                      title={`Edit ${child.name}`}
                      description="Keep the child profile details current with the same birthday-first form used everywhere else."
                      submitLabel="Save Changes"
                      onSubmit={handleSaveProfile}
                      isSubmitting={saving}
                      avatarFallbacks={avatars}
                      hideIntro
                      name={profileName}
                      dob={profileDob}
                      avatar={profileAvatar}
                      onNameChange={setProfileName}
                      onDobChange={setProfileDob}
                      onAvatarChange={setProfileAvatar}
                    />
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
                {activeTab === 'settings' && (
                  <div className="p-4 border-t bg-slate-50 flex gap-3">
                     <Button variant="ghost" className="flex-1" onClick={onClose}>
                       Cancel
                     </Button>
                     <Button
                       className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white shadow-lg"
                       onClick={handleSaveSettings}
                       disabled={saving}
                     >
                       {saving ? 'Saving...' : 'Save Changes'}
                     </Button>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
