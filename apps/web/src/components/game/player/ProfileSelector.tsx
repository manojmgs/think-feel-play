/**
 * ProfileSelector.tsx — Profile list and contextual actions (select mode).
 * ─────────────────────────────────────────────────────────────────────────────
 * Receives pre-computed booleans — no localStorage or role checks here.
 * All business decisions are made upstream (hooks / services).
 *
 * Architecture: components must not own business logic (doc/architecture/03).
 * Accessibility: each profile button has an accessible name.
 * No shame language. No extrinsic rewards. No A/B/C/D labels.
 *
 * Cyclomatic Complexity : 3
 * Cognitive  Complexity : 2
 * Lines                 : ~90
 */

import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';
import type { PlayerProfile as PlayerProfileType } from '@/hooks/usePlayerProfile';

/* ─── Props ──────────────────────────────────────────────────────────────────*/

interface ProfileSelectorProps {
  readonly profiles:        PlayerProfileType[];
  readonly isAuthenticated: boolean;
  readonly isInDemoMode:    boolean;
  readonly pinSet:          boolean;
  readonly onSelect:        (profile: PlayerProfileType) => void;
  readonly onRequestCreate: () => void;
  readonly onCompleteFtue:  () => void;
}

/* ─── Pure helper: contextual info message ───────────────────────────────────
 * Extracted to keep JSX flat. No logic inside JSX.
 * ──────────────────────────────────────────────────────────────────────────── */

function resolveInfoMessage(
  isInDemoMode:    boolean,
  pinSet:          boolean,
  isAuthenticated: boolean,
): string {
  if (isInDemoMode)    return 'You are in demo mode. Select your profile to continue playing!';
  if (pinSet)          return 'Use the parent dashboard to add or manage child profiles.';
  if (isAuthenticated) return 'Open the parent dashboard to finish setup before adding child profiles.';
  return 'A parent can add profiles. Continue to play or use Guest / Demo.';
}

function getProfileRenderKey(profile: PlayerProfileType): string {
  const serverId = profile.serverId ? String(profile.serverId) : null;
  if (serverId && serverId.length > 0) return `server:${serverId}`;

  const id = String(profile.id);
  return /^\d+$/.test(id) ? `server:${id}` : `local:${id}`;
}

/* ─── Component ──────────────────────────────────────────────────────────────*/

const ProfileSelector = ({
  profiles,
  isAuthenticated,
  isInDemoMode,
  pinSet,
  onSelect,
  onRequestCreate,
  onCompleteFtue,
}: ProfileSelectorProps) => {
  const { t } = useLanguage();
  const seenKeys = new Map<string, number>();

  return (
    <div className="space-y-4">
      {/* Profile list */}
      <div className="space-y-3 max-h-60 overflow-y-auto" role="list" aria-label="Child profiles">
        {profiles.map((profile, index) => (
          <button
            key={(() => {
              const baseKey = getProfileRenderKey(profile);
              const occurrence = seenKeys.get(baseKey) ?? 0;
              seenKeys.set(baseKey, occurrence + 1);
              return occurrence === 0 ? baseKey : `${baseKey}:${occurrence}`;
            })()}
            role="listitem"
            aria-label={`Play as ${profile.name}`}
            onClick={() => onSelect(profile)}
            className="w-full p-4 rounded-2xl border-4 border-border bg-card hover:border-primary hover:bg-primary/5 transition-all flex items-center gap-4 text-left btn-bounce stagger-item card-glow"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <span aria-hidden="true" className="text-4xl">{profile.avatar}</span>
            <div className="flex-1">
              <p className="text-kid-base font-bold">{profile.name}</p>
              <p className="text-sm text-muted-foreground">
                {t('common.since')} {new Date(profile.createdAt).toLocaleDateString()}
              </p>
            </div>
            <span aria-hidden="true" className="text-2xl animate-bounce-soft">▶️</span>
          </button>
        ))}
      </div>

      {/* Actions */}
      <div className="border-t border-border pt-4 space-y-3">
        {isAuthenticated && !isInDemoMode && (
          <Button
            onClick={onRequestCreate}
            variant="outline"
            className="w-full py-5 rounded-2xl border-4 text-kid-sm btn-bounce rainbow-border"
          >
            ➕ {t('common.manageChildProfiles')}
          </Button>
        )}

        {/* Contextual hint — no shame language */}
        <div className="rounded-xl border border-border bg-background/50 px-4 py-3 text-sm text-muted-foreground">
          {resolveInfoMessage(isInDemoMode, pinSet, isAuthenticated)}
        </div>

        {isInDemoMode && (
          <Button
            onClick={onCompleteFtue}
            variant="outline"
            className="w-full py-5 rounded-2xl border-4 text-kid-sm btn-bounce"
          >
            ✨ {t('complete ftue setup')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default ProfileSelector;

