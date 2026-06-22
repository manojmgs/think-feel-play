import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ageFromDob, getAgeBandFromAge } from '@/config/ageBands';
import type { AgeGroup } from '@/modules/kid-theme';
import { getAvatarsForAge } from '@/components/ftue/avatarCreation/avatarCreation.domain';

export interface ChildProfileFormData {
  name: string;
  avatar: string;
  age: number;
  ageGroup: AgeGroup;
  dob: string;
}

interface ChildProfileFormProps {
  title: string;
  description: string;
  submitLabel: string;
  onSubmit: (profile: ChildProfileFormData) => void | Promise<void>;
  onBack?: () => void;
  backLabel?: string;
  isSubmitting?: boolean;
  initialName?: string;
  initialDob?: string;
  initialAvatar?: string;
  avatarFallbacks?: string[];
  maxNameLength?: number;
  footer?: ReactNode;
  hideIntro?: boolean;
  name?: string;
  dob?: string;
  avatar?: string;
  onNameChange?: (name: string) => void;
  onDobChange?: (dob: string) => void;
  onAvatarChange?: (avatar: string) => void;
}

function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildBirthDateLimit(age: number): string {
  const date = new Date();
  date.setFullYear(date.getFullYear() - age);
  return formatDateForInput(date);
}

const MIN_CHILD_DOB = buildBirthDateLimit(17);
const MAX_CHILD_DOB = buildBirthDateLimit(3);
const DEFAULT_AGE_GROUP: AgeGroup = '5-7';

export function ChildProfileForm({
  title,
  description,
  submitLabel,
  onSubmit,
  onBack,
  backLabel = 'Back',
  isSubmitting = false,
  initialName = '',
  initialDob = '',
  initialAvatar,
  avatarFallbacks = [],
  maxNameLength = 20,
  footer,
  hideIntro = false,
  name: controlledName,
  dob: controlledDob,
  avatar: controlledAvatar,
  onNameChange,
  onDobChange,
  onAvatarChange,
}: ChildProfileFormProps) {
  const [internalName, setInternalName] = useState(initialName);
  const [internalDob, setInternalDob] = useState(initialDob);
  const name = controlledName ?? internalName;
  const dob = controlledDob ?? internalDob;
  const resolvedAge = dob ? ageFromDob(dob) : undefined;
  const ageGroup = (typeof resolvedAge === 'number' ? getAgeBandFromAge(resolvedAge) : DEFAULT_AGE_GROUP) as AgeGroup;

  const avatars = useMemo(() => {
    const ageBandAvatars = getAvatarsForAge(ageGroup);
    if (ageBandAvatars.length > 0) {
      return ageBandAvatars;
    }
    if (avatarFallbacks.length > 0) {
      return avatarFallbacks;
    }
    return ['🧒'];
  }, [ageGroup, avatarFallbacks]);

  const [internalAvatar, setInternalAvatar] = useState<string>(initialAvatar ?? avatars[0] ?? '🧒');
  const selectedAvatar = controlledAvatar ?? internalAvatar;

  useEffect(() => {
    if (controlledName === undefined) {
      setInternalName(initialName);
    }
  }, [controlledName, initialName]);

  useEffect(() => {
    if (controlledDob === undefined) {
      setInternalDob(initialDob);
    }
  }, [controlledDob, initialDob]);

  useEffect(() => {
    const desiredAvatar = initialAvatar ?? avatars[0] ?? '🧒';
    if (!avatars.includes(selectedAvatar)) {
      if (onAvatarChange) {
        onAvatarChange(desiredAvatar);
      } else {
        setInternalAvatar(desiredAvatar);
      }
    }
  }, [avatars, initialAvatar, onAvatarChange, selectedAvatar]);

  const setName = (nextName: string) => {
    if (onNameChange) {
      onNameChange(nextName);
      return;
    }
    setInternalName(nextName);
  };

  const setDob = (nextDob: string) => {
    if (onDobChange) {
      onDobChange(nextDob);
      return;
    }
    setInternalDob(nextDob);
  };

  const setSelectedAvatar = (nextAvatar: string) => {
    if (onAvatarChange) {
      onAvatarChange(nextAvatar);
      return;
    }
    setInternalAvatar(nextAvatar);
  };

  const canSubmit = name.trim().length > 0
    && typeof resolvedAge === 'number'
    && resolvedAge >= 3
    && resolvedAge <= 17
    && !isSubmitting;

  const handleSubmit = async () => {
    if (!canSubmit || typeof resolvedAge !== 'number') return;
    await Promise.resolve(onSubmit({
      name: name.trim(),
      avatar: selectedAvatar,
      age: resolvedAge,
      ageGroup,
      dob,
    }));
  };

  return (
    <div className="space-y-6">
      {!hideIntro && (
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl">🧒</div>
          <h1 className="text-3xl font-black text-slate-900">{title}</h1>
          <p className="text-sm text-slate-600">{description}</p>
        </div>
      )}

      <div className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-900" htmlFor="child-profile-name">Child name</label>
          <Input
            id="child-profile-name"
            value={name}
            onChange={(event) => setName(event.target.value.slice(0, maxNameLength))}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                void handleSubmit();
              }
            }}
            placeholder="e.g. Maya"
            autoComplete="off"
          />
        </div>

        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-bold text-slate-900" htmlFor="child-profile-dob">
            <CalendarDays className="h-4 w-4 text-amber-600" />
            Birthday
          </label>
          <Input
            id="child-profile-dob"
            type="date"
            value={dob}
            min={MIN_CHILD_DOB}
            max={MAX_CHILD_DOB}
            onChange={(event) => setDob(event.target.value)}
          />
          <p className="text-xs text-slate-500">Use the birthday calendar so the learning level stays accurate as your child grows.</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-amber-50 px-4 py-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Profile preview</p>
              <p className="text-sm text-slate-600">
                {typeof resolvedAge === 'number'
                  ? `${name.trim() || 'Your child'} is ${resolvedAge} years old • Ages ${ageGroup}`
                  : 'Pick the birthday to unlock the right age band.'}
              </p>
            </div>
            <div className="text-4xl" aria-hidden>{selectedAvatar}</div>
          </div>

          <div role="radiogroup" aria-label="Choose avatar" className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {avatars.map((avatar) => (
              <button
                key={avatar}
                type="button"
                role="radio"
                aria-checked={selectedAvatar === avatar}
                onClick={() => setSelectedAvatar(avatar)}
                className={`flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl transition-all ${selectedAvatar === avatar ? 'border-amber-500 bg-amber-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}
              >
                {avatar}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <Button
          onClick={() => { void handleSubmit(); }}
          disabled={!canSubmit}
          aria-busy={isSubmitting}
          size="lg"
          className="h-14 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-lg font-bold hover:from-amber-600 hover:to-orange-600"
        >
          {isSubmitting ? 'Saving child profile...' : submitLabel}
        </Button>

        {footer}

        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-full text-sm text-slate-500 transition-colors hover:text-slate-800"
          >
            ← {backLabel}
          </button>
        )}
      </div>
    </div>
  );
}

export default ChildProfileForm;