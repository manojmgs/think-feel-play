import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AudioNarrator } from '@/components/ui/AudioNarrator';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';

interface ParentHandoffStepProps {
  childName: string;
  childAvatar: string;
  childAge: number;
  onContinue: () => void;
}

/** Final parent FTUE screen that explicitly hands the device to the child. */
export function ParentHandoffStep({ childName, childAvatar, childAge, onContinue }: ParentHandoffStepProps) {
  const { feedbackSuccess } = useDeviceFeedback();
  const shouldAutoPlay = childAge >= 3 && childAge <= 7;
  const speechText = `Hi, ${childName}! It's your turn. Let's start your first thinking adventure.`;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      feedbackSuccess();
      onContinue();
    }, 3800);

    return () => window.clearTimeout(timer);
  }, [feedbackSuccess, onContinue]);

  const handleContinue = () => {
    feedbackSuccess();
    onContinue();
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <Card className="rounded-3xl border-2 border-violet-200 bg-white/95 p-6 shadow-xl">
          <div className="space-y-6 text-center">
            <div className="space-y-2">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-violet-100 text-5xl shadow-sm">
                {childAvatar || '🧒'}
              </div>
              <h2 className="text-3xl font-black text-slate-900">Hand the device to {childName}</h2>
              <p className="mx-auto max-w-xl text-sm text-slate-600">
                Their first session starts with a calm warm-up, then the app will guide them through one thoughtful question at a time.
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-violet-50 px-4 py-5 text-left">
              <div className="flex items-start gap-4">
                <AudioNarrator
                  text={speechText}
                  autoPlay={shouldAutoPlay}
                  size="lg"
                  ariaLabel={`Read the handoff message for ${childName}`}
                />
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-slate-900">What happens next</p>
                  <ul className="space-y-1 text-sm text-slate-700">
                    <li>1. Give the device to {childName}.</li>
                    <li>2. They will start their first session automatically.</li>
                    <li>3. You can return to the parent dashboard after their first session.</li>
                  </ul>
                </div>
              </div>
            </div>

            <Button onClick={handleContinue} className="min-h-12 rounded-2xl bg-violet-600 px-6 text-white hover:bg-violet-700">
              Start {childName}'s first session
            </Button>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}


