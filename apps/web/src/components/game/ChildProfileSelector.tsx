/**
 * ChildProfileSelector
 *
 * Shown when a parent account has multiple child profiles and no child
 * is currently selected. Displays each profile as a large touch target
 * with avatar + nickname + last-played metadata.
 *
 * Commandment rules enforced:
 *   - NO scores shown between children
 *   - NO level comparisons between children
 *   - Touch targets minimum 80x80px
 *   - Parent Dashboard triggers PinGate (no direct navigation)
 *
 * Sprint K2 — Task 3
 */

import { useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { ChildSessionProfile } from './ChildFirstSessionFlow';

// ── Props ─────────────────────────────────────────────────────────────────────

export interface ChildProfileSelectorProps {
  /** Max 3 premium, max 1 free — enforced by the calling component */
  profiles: ChildSessionProfile[];
  onSelectProfile: (id: string) => void;
  onOpenParentDashboard: () => void;  // triggers PinGate separately
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatLastPlayed(t: any, dateString?: string): string {
  if (!dateString) return t('game.played.new');
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return t('game.played.new');

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return t('game.played.today');
  if (diffDays === 1) return t('game.played.yesterday');
  if (diffDays < 7)  return t('game.played.daysAgo', { count: diffDays });
  if (diffDays < 30) return t('game.played.weeksAgo', { count: Math.floor(diffDays / 7) });
  return t('game.played.monthsAgo', { count: Math.floor(diffDays / 30) });
}

// ── Component ─────────────────────────────────────────────────────────────────

export function ChildProfileSelector({
  profiles,
  onSelectProfile,
  onOpenParentDashboard,
}: ChildProfileSelectorProps) {
  const { t } = useLanguage();

  const handleSelect = useCallback(
    (id: string) => { onSelectProfile(id); },
    [onSelectProfile],
  );

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center
        bg-gradient-to-b from-purple-50 to-white px-6 py-10"
      role="main"
      aria-label={t('game.whosPlayingAria')}
    >
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
          {t('game.whosPlayingTitle')}
        </h1>
        <p className="text-gray-500 mt-2 text-sm">{t('game.chooseProfileToContinue')}</p>
      </div>

      {/* Profile grid */}
      <div
        className="flex flex-wrap justify-center gap-6 w-full max-w-2xl"
        role="list"
        aria-label="Child profiles"
      >
        {profiles.map((profile) => (
          <ChildProfileCard
            key={profile.id}
            profile={profile}
            onSelect={handleSelect}
          />
        ))}
      </div>

      {/* Parent Dashboard button — triggers PinGate, NOT direct navigation */}
      <div className="mt-12">
        <button
          type="button"
          onClick={onOpenParentDashboard}
          aria-label={t('game.parentDashboardAria')}
          className="text-sm text-gray-400 hover:text-gray-600 transition-colors
            underline underline-offset-2 focus:outline-none focus:ring-2
            focus:ring-purple-300 rounded px-2 py-1"
        >
          {t('common.parentSettings')}
        </button>
      </div>
    </div>
  );
}

// ── ChildProfileCard sub-component ────────────────────────────────────────────

interface ChildProfileCardProps {
  profile: ChildSessionProfile;
  onSelect: (id: string) => void;
}

function ChildProfileCard({ profile, onSelect }: ChildProfileCardProps) {
  const displayName = profile.nickname ?? profile.name;
  const { t } = useLanguage();
  // lastPlayedAt would come from profile metadata — currently in ChildSessionProfile
  // as an optional extension field; fall back to undefined
  const lastPlayedAt = (profile as ChildSessionProfile & { lastPlayedAt?: string }).lastPlayedAt;
  const lastPlayedLabel = formatLastPlayed(t, lastPlayedAt);

  return (
    <button
      type="button"
      onClick={() => onSelect(profile.id)}
      role="listitem"
      aria-label={`Play as ${displayName}, ${lastPlayedLabel}`}
      className="flex flex-col items-center gap-3 p-6 rounded-3xl border-2
        border-gray-100 bg-white shadow-sm
        hover:border-purple-300 hover:shadow-md
        active:scale-95 transition-all
        focus:outline-none focus:ring-4 focus:ring-purple-200"
      style={{ minWidth: 80, minHeight: 80 }}
    >
      {/* Avatar — no score or level shown */}
      <div
        className="w-24 h-24 rounded-full bg-purple-100 flex items-center justify-center
          text-5xl shadow-inner"
        aria-hidden="true"
      >
        {profile.age !== undefined ? (
          <span role="img" aria-label="avatar">
            {/* Use age as a simple avatar hint */}
            {['3-5'].includes(profile.ageGroup) ? '🌱' :
             ['6-7'].includes(profile.ageGroup) ? '🌼' :
             ['8-10'].includes(profile.ageGroup) ? '🌟' :
             ['11-13'].includes(profile.ageGroup) ? '🌙' : '⭐'}
          </span>
        ) : (
          <span role="img" aria-label="avatar">👤</span>
        )}
      </div>

      {/* Nickname — no level, no score */}
      <span className="text-lg font-bold text-gray-800 text-center">
        {displayName}
      </span>

      {/* Last played — NOT a score or comparison */}
      <span className="text-xs text-gray-400">{lastPlayedLabel}</span>
    </button>
  );
}

export default ChildProfileSelector;

