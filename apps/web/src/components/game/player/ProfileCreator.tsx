import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { ChildProfileForm } from '@/components/child-profile/ChildProfileForm';

/* ─── Props ──────────────────────────────────────────────────────────────────*/

interface ProfileCreatorProps {
  readonly avatars:    string[];
  readonly defaultAge: number;
  readonly onBack?:    () => void;
  readonly onCreate:   (name: string, avatar: string, age?: number, dob?: string) => void | Promise<void>;
}

/* ─── Main component ─────────────────────────────────────────────────────────*/

const ProfileCreator = ({ avatars, defaultAge, onBack, onCreate }: ProfileCreatorProps) => {
  const { t } = useLanguage();
  const [creating, setCreating] = useState(false);

  const handleCreate = async (profile: { name: string; avatar: string; age: number; dob: string }): Promise<void> => {
    if (creating) return;
    try {
      setCreating(true);
      await Promise.resolve(onCreate(profile.name, profile.avatar, profile.age, profile.dob));
    } catch (err) {
      console.error('[ProfileCreator] onCreate failed:', err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <ChildProfileForm
      title="Create a child profile"
      description="Use one child profile flow everywhere: name, birthday calendar, and avatar in a single step."
      submitLabel={creating ? t('common.creating') : t('common.create')}
      onSubmit={handleCreate}
      onBack={onBack}
      backLabel={t('common.back')}
      isSubmitting={creating}
      avatarFallbacks={avatars}
      initialDob={(() => {
        const now = new Date();
        now.setFullYear(now.getFullYear() - Math.min(Math.max(defaultAge, 3), 17));
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      })()}
    />
  );
};

export default ProfileCreator;
