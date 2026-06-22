/**
 * AvatarCreation - Create Your Character! (FTUE Screen 4)
 *
 * Thin composition shell: wires the avatar-creation state hook into the
 * presentational view. All cosmetic catalogs and pure transforms live in
 * ./avatarCreation/avatarCreation.domain.ts; state lives in
 * ./avatarCreation/useAvatarCreation.ts.
 */

import { useTheme } from '@/modules/kid-theme';
import { type AvatarConfig } from './avatarCreation/avatarCreation.domain';
import { useAvatarCreation } from './avatarCreation/useAvatarCreation';
import { AvatarCreationView } from './avatarCreation/AvatarCreationView';

export type { AvatarConfig } from './avatarCreation/avatarCreation.domain';

interface AvatarCreationProps {
  ageGroup: string;
  onComplete: (avatar: AvatarConfig) => void;
  onBack?: () => void;
}

export function AvatarCreation({ ageGroup, onComplete, onBack }: AvatarCreationProps) {
  const { theme } = useTheme();
  const isDark = theme === 'cyber';
  const avatar = useAvatarCreation(ageGroup, onComplete);

  return (
    <AvatarCreationView
      config={avatar.config}
      avatars={avatar.avatars}
      isDark={isDark}
      showConfetti={avatar.showConfetti}
      canComplete={avatar.canComplete}
      onSelectEmoji={avatar.selectEmoji}
      onChangeName={avatar.changeName}
      onCycle={avatar.cycleOption}
      onRandomize={avatar.randomize}
      onComplete={avatar.complete}
      onBack={onBack}
    />
  );
}

export default AvatarCreation;
