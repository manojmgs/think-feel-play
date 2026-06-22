import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import {
  ChildProfileForm,
  type ChildProfileFormData,
} from '@/components/child-profile/ChildProfileForm';

export type ParentChildProfileData = ChildProfileFormData;

interface ParentChildProfileStepProps {
  onComplete: (profile: ParentChildProfileData) => void;
  onBack?: () => void;
}

export function ParentChildProfileStep({ onComplete, onBack }: ParentChildProfileStepProps) {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4 sm:p-6 bg-gradient-to-br from-amber-50 via-white to-sky-50">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl rounded-3xl border border-amber-100 bg-white/95 p-6 shadow-xl"
      >
        <ChildProfileForm
          title="Add your first child"
          description="Choose a name, an avatar, and a birthday so we can personalize the first session."
          submitLabel="Save child profile"
          onSubmit={onComplete}
          onBack={onBack}
          footer={(
            <div className="flex items-center justify-center gap-2 text-xs text-green-700">
              <Shield className="h-3.5 w-3.5" />
              Parent verified
            </div>
          )}
        />
      </motion.div>
    </div>
  );
}

export default ParentChildProfileStep;