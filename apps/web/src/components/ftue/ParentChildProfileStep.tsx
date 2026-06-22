import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarDays, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ageFromDob, getAgeBandFromAge } from '@/config/ageBands';
import type { AgeGroup } from '@/modules/kid-theme';
import { getAvatarsForAge } from './avatarCreation/avatarCreation.domain';

export interface ParentChildProfileData {
  name: string;
  avatar: string;
  age: number;
  ageGroup: AgeGroup;
  dob: string;
}

interface ParentChildProfileStepProps {
  onComplete: (profile: ParentChildProfileData) => void;
  onBack?: () => void;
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

export function ParentChildProfileStep({ onComplete, onBack }: ParentChildProfileStepProps) {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const resolvedAge = dob ? ageFromDob(dob) : undefined;
  const ageGroup = (typeof resolvedAge === 'number' ? getAgeBandFromAge(resolvedAge) : DEFAULT_AGE_GROUP) as AgeGroup;
  const avatars = useMemo(() => getAvatarsForAge(ageGroup), [ageGroup]);
  const [selectedAvatar, setSelectedAvatar] = useState<string>(avatars[0] ?? '🧒');

  useEffect(() => {
    if (!avatars.includes(selectedAvatar)) {
      setSelectedAvatar(avatars[0] ?? '🧒');
    }
  }, [avatars, selectedAvatar]);

  const canContinue = name.trim().length > 0
    && typeof resolvedAge === 'number'
    && resolvedAge >= 3
    && resolvedAge <= 17;

  const handleContinue = () => {
    if (!canContinue || typeof resolvedAge !== 'number') return;
    onComplete({
      name: name.trim(),
      avatar: selectedAvatar,
      age: resolvedAge,
      ageGroup,
      dob,
    });
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-amber-50 via-white to-sky-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl rounded-3xl border border-amber-100 bg-white/95 p-6 shadow-xl"
      >
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-3xl">🧒</div>
          <h1 className="text-3xl font-black text-slate-900">Add your first child</h1>
          <p className="text-sm text-slate-600">Choose a name, an avatar, and a birthday so we can personalize the first session.</p>
        </div>

        <div className="mt-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-900" htmlFor="ftue-child-name">Child name</label>
            <Input
              id="ftue-child-name"
              value={name}
              onChange={(event) => setName(event.target.value.slice(0, 20))}
              placeholder="e.g. Maya"
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-slate-900" htmlFor="ftue-child-dob">
              <CalendarDays className="h-4 w-4 text-amber-600" />
              Birthday
            </label>
            <Input
              id="ftue-child-dob"
              type="date"
              value={dob}
              min={MIN_CHILD_DOB}
              max={MAX_CHILD_DOB}
              onChange={(event) => setDob(event.target.value)}
            />
            <p className="text-xs text-slate-500">A calendar date keeps the learning level accurate as your child grows.</p>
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

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {avatars.map((avatar) => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`flex aspect-square items-center justify-center rounded-2xl border-2 text-3xl transition-all ${selectedAvatar === avatar ? 'border-amber-500 bg-amber-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <Button
            onClick={handleContinue}
            disabled={!canContinue}
            size="lg"
            className="h-14 w-full rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-lg font-bold hover:from-amber-600 hover:to-orange-600"
          >
            Save child profile
          </Button>

          <div className="flex items-center justify-center gap-2 text-xs text-green-700">
            <Shield className="h-3.5 w-3.5" />
            Parent verified
          </div>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="w-full text-sm text-slate-500 transition-colors hover:text-slate-800"
            >
              ← Back
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default ParentChildProfileStep;