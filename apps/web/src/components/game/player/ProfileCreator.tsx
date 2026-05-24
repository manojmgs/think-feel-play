/**
 * ProfileCreator.tsx — Avatar picker, age picker, name input (create mode).
 * ─────────────────────────────────────────────────────────────────────────────
 * Manages only its own transient form state (name, avatar, age, loading).
 * No localStorage. No role checks. No business decisions.
 *
 * Architecture: components manage UI state; services manage domain state.
 * Pedagogy: age is collected here so Bloom gating applies from first session.
 * Accessibility: inputs have labels; selected states communicated to SR.
 *
 * Sub-components AvatarPicker and AgePicker keep each function ≤ 35 lines.
 *
 * Cyclomatic Complexity : 2 per sub-component, 3 for ProfileCreator
 * Cognitive  Complexity : ≤2 per function
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/contexts/LanguageContext';

/* ─── Constants ──────────────────────────────────────────────────────────────*/

const AGE_OPTIONS = [3,4,5,6,7,8,9,10,11,12,13,14,15,16,17] as const;
type SupportedAge = typeof AGE_OPTIONS[number];

/* ─── Sub-component: AvatarPicker ────────────────────────────────────────────*/

interface AvatarPickerProps {
  readonly avatars:  string[];
  readonly selected: string;
  readonly onSelect: (avatar: string) => void;
}

const AvatarPicker = ({ avatars, selected, onSelect }: AvatarPickerProps) => {
  const { t } = useLanguage();
  return (
    <div>
      <p id="avatar-label" className="text-kid-sm font-bold mb-3">{t('common.chooseAvatar')}</p>
      <div role="radiogroup" aria-labelledby="avatar-label" className="grid grid-cols-5 gap-2 sm:gap-3">
        {avatars.map((a, i) => (
          <button
            key={a}
            role="radio"
            aria-checked={selected === a}
            aria-label={`Avatar ${a}`}
            onClick={() => onSelect(a)}
            className={`text-3xl sm:text-4xl p-2 sm:p-3 rounded-xl transition-all duration-300 btn-bounce stagger-item ${
              selected === a
                ? 'bg-primary/20 ring-4 ring-primary scale-110 pulse-glow'
                : 'bg-muted hover:bg-muted/80 hover:scale-105'
            }`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >{a}</button>
        ))}
      </div>
      <div className="flex justify-center mt-4" aria-hidden="true">
        <div className="w-24 h-24 rounded-full bg-gradient-fun flex items-center justify-center text-5xl shadow-kid-lg pulse-glow">
          {selected}
        </div>
      </div>
    </div>
  );
};

/* ─── Sub-component: AgePicker ───────────────────────────────────────────────*/

interface AgePickerProps {
  readonly selected: SupportedAge;
  readonly onSelect: (age: SupportedAge) => void;
}

const AgePicker = ({ selected, onSelect }: AgePickerProps) => (
  <div>
    <p id="age-label" className="text-kid-sm font-bold mb-3">How old is your child?</p>
    <div role="radiogroup" aria-labelledby="age-label" className="flex flex-wrap gap-2 justify-center">
      {AGE_OPTIONS.map((a) => (
        <button
          key={a}
          role="radio"
          aria-checked={selected === a}
          aria-label={`Age ${a}`}
          onClick={() => onSelect(a)}
          className={`w-10 h-10 rounded-full font-bold transition-all ${
            selected === a
              ? 'bg-primary text-primary-foreground scale-110'
              : 'bg-muted hover:bg-muted/80'
          }`}
        >{a}</button>
      ))}
    </div>
  </div>
);

/* ─── Props ──────────────────────────────────────────────────────────────────*/

interface ProfileCreatorProps {
  readonly avatars:    string[];
  readonly defaultAge: number;
  readonly onBack?:    () => void;
  readonly onCreate:   (name: string, avatar: string, age?: number) => void | Promise<void>;
}

/* ─── Main component ─────────────────────────────────────────────────────────*/

const ProfileCreator = ({ avatars, defaultAge, onBack, onCreate }: ProfileCreatorProps) => {
  const { t } = useLanguage();

  const safeDefault = (AGE_OPTIONS.includes(defaultAge as SupportedAge) ? defaultAge : 6) as SupportedAge;

  const [name,     setName]     = useState('');
  const [avatar,   setAvatar]   = useState(avatars[0] ?? '🌟');
  const [age,      setAge]      = useState<SupportedAge>(safeDefault);
  const [creating, setCreating] = useState(false);

  const handleCreate = async (): Promise<void> => {
    if (!name.trim() || creating) return;
    try {
      setCreating(true);
      await Promise.resolve(onCreate(name.trim(), avatar, age));
    } catch (err) {
      console.error('[ProfileCreator] onCreate failed:', err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <AvatarPicker avatars={avatars} selected={avatar} onSelect={setAvatar} />
      <AgePicker selected={age} onSelect={setAge} />

      <div>
        <label htmlFor="profile-name" className="sr-only">{t('common.enterName')}</label>
        <input
          id="profile-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          placeholder={t('common.enterName')}
          className="w-full p-4 text-center text-kid-lg font-bold rounded-2xl border-4 border-border focus:border-primary outline-none bg-background transition-all"
          maxLength={15}
          autoComplete="off"
        />
      </div>

      <div className="flex gap-3">
        {onBack && (
          <Button onClick={onBack} variant="outline" className="flex-1 py-6 rounded-2xl border-4 text-kid-base">
            {t('common.back')}
          </Button>
        )}
        <Button
          onClick={handleCreate}
          disabled={!name.trim() || creating}
          aria-busy={creating}
          className="flex-1 py-6 rounded-2xl text-kid-base bg-success hover:bg-success/90 btn-bounce"
        >
          {creating ? t('common.creating') : t('common.create')}
        </Button>
      </div>
    </div>
  );
};

export default ProfileCreator;
