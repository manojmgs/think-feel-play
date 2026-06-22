/**
 * ProfileHeader.tsx — Animated greeting header.
 * ─────────────────────────────────────────────────────────────────────────────
 * Pure presentational component — zero logic, zero side-effects.
 * Renders the emoji, title, and subtitle based on current profile mode.
 *
 * Architecture: components must not own business logic (doc/architecture/03).
 * Accessibility: heading has proper semantic role; emoji has aria-hidden.
 *
 * Cyclomatic Complexity : 1
 * Cognitive  Complexity : 0
 * Lines                 : ~40
 */

import { useLanguage } from '@/contexts/LanguageContext';
import type { ProfileMode } from '@/hooks/useProfileMode';

interface ProfileHeaderProps {
  readonly mode: ProfileMode;
}

const ProfileHeader = ({ mode }: ProfileHeaderProps) => {
  const { t } = useLanguage();

  return (
    <>
      <div className="mb-6 relative">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 blur-3xl -z-10"
        />
        <span aria-hidden="true" className="text-6xl emoji-bounce inline-block">
          👋
        </span>
      </div>

      <h2 className="text-kid-xl md:text-kid-2xl font-black text-gradient-fun mb-2">
        {mode === 'select' ? t('common.welcomeBack') : t('common.createProfile')}
      </h2>

      <p className="text-kid-sm text-muted-foreground mb-6">
        {mode === 'select' ? t('common.chooseProfile') : t('common.pickNameAvatar')}
      </p>
    </>
  );
};

export default ProfileHeader;

