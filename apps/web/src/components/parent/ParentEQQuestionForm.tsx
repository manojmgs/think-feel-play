/**
 * ParentEQQuestionForm — simplified 3-step wizard for parents.
 *
 * Differences from full Admin wizard:
 *  - Age band is LOCKED to the child's profile (no override possible)
 *  - Bloom level is limited to the child's allowed levels (no manual override)
 *  - Shows a "why is this safe?" explainer about child progress data
 *  - Step 4 (Reflection) is still included when age ≥ 8
 *  - Status always = 'draft', is_approved = false (requires admin approval)
 *
 * Child psychologist note:
 *  Parents creating questions adds personalisation value, but we must ensure:
 *  - No gamification (scores/points) visible
 *  - No judgment language
 *  - Parent cannot see child's raw score data (only general progress summary)
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EQQuestionUploadWizard } from '../admin/eq-question-upload/EQQuestionUploadWizard';
import { Lock, Heart, Info } from 'lucide-react';
import type { AgeBand } from '@pequemente/shared/schemas/eqUploadSchema';

interface ParentEQQuestionFormProps {
  /** Child's profile age band — locked to prevent parent bypassing content gates */
  childAgeBand: AgeBand;
  childName: string;
  onSuccess?: (id: string) => void;
}

export function ParentEQQuestionForm({
  childAgeBand,
  childName,
  onSuccess,
}: ParentEQQuestionFormProps) {
  const [started, setStarted] = useState(false);

  if (!started) {
    return (
      <div className="max-w-xl mx-auto space-y-4">
        <div className="text-center space-y-2">
          <span className="text-4xl">💛</span>
          <h2 className="text-xl font-bold">Create a Learning Scenario for {childName}</h2>
          <p className="text-sm text-muted-foreground">
            You can write a personalised situation to help {childName} practice emotional skills.
            Your question will be reviewed before {childName} sees it.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <div className="border rounded-xl p-4 flex gap-3 items-start">
            <Lock className="w-5 h-5 text-blue-500 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">Age-matched automatically</p>
              <p className="text-muted-foreground text-xs">
                Content is set for ages <strong>{childAgeBand}</strong> based on {childName}'s profile.
                You don't need to worry about technical settings.
              </p>
            </div>
          </div>

          <div className="border rounded-xl p-4 flex gap-3 items-start">
            <Heart className="w-5 h-5 text-pink-500 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">No right or wrong answers</p>
              <p className="text-muted-foreground text-xs">
                The game shows consequences, not corrections. {childName} learns from seeing what happens next, not from being told they're wrong.
              </p>
            </div>
          </div>

          <div className="border rounded-xl p-4 flex gap-3 items-start">
            <Info className="w-5 h-5 text-amber-500 mt-0.5 shrink-0" />
            <div className="text-sm">
              <p className="font-semibold">{childName}'s progress is safe</p>
              <p className="text-muted-foreground text-xs">
                Your draft is reviewed before going live. {childName}'s existing learning data is never affected by drafts or rejected questions.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-muted/30 p-4">
          <div className="flex items-center gap-2 text-sm">
            <Badge variant="outline">Ages {childAgeBand}</Badge>
            <span className="text-muted-foreground">Locked to {childName}'s profile</span>
          </div>
        </div>

        <Button onClick={() => setStarted(true)} className="w-full gap-2 bg-pink-500 hover:bg-pink-600 text-white">
          💛 Start Creating a Scenario
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/30 rounded-xl p-3">
        <Lock className="w-4 h-4" />
        <span>Creating for <strong>{childName}</strong> — Age band locked to <Badge variant="outline" className="mx-1">Ages {childAgeBand}</Badge></span>
      </div>

      <EQQuestionUploadWizard
        creatorType="parent"
        lockedAgeBand={childAgeBand}
        onSuccess={onSuccess}
      />
    </div>
  );
}

