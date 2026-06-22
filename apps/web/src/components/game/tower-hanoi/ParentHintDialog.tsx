import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import type { HanoiTier } from './HanoiStartScreen';

interface ParentHintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tier?: HanoiTier;
}

const TIER_HINTS: Record<string, { title: string; purpose: string; tips: string[] }> = {
  baby: {
    title: 'Ages 3–5: Gentle planning + confidence',
    purpose:
      "This version builds early executive function: waiting, taking turns, and noticing 'small on big' rules—without pressure.",
    tips: [
      'Use story words: “Let’s help the smallest one cross the bridge.”',
      'Ask 1-choice questions: “Home or Bridge?” (avoid too many options).',
      'Praise effort: “You tried a new tower—nice thinking!”',
      'Keep sessions short (2–5 minutes) and stop while it’s still fun.',
    ],
  },
  little: {
    title: 'Ages 5–8: Working memory + rule-following',
    purpose:
      'Kids practice holding 1–2 steps in mind and learning from mistakes—core skills for math and reading.',
    tips: [
      'Before a move, ask: “What’s our goal for this turn?”',
      'Encourage verbalization: “Small can sit on big, big can’t sit on small.”',
      'Let them spot the mistake first; give hints only after a pause.',
      'Celebrate strategy: “You cleared a space—smart planning!”',
    ],
  },
  clever: {
    title: 'Ages 9–12: Strategy + pattern discovery',
    purpose:
      'This tier strengthens multi-step planning and pattern recognition (a foundation for coding and problem solving).',
    tips: [
      'Ask: “What’s the smallest repeating pattern you notice?”',
      'Challenge them to beat their own best score, not someone else.',
      'Talk about “temporary steps” (moving away to move forward).',
      'After a win, ask them to explain the plan in 3 sentences.',
    ],
  },
  master: {
    title: 'Ages 12–15: Optimization + perseverance',
    purpose:
      'Teens learn patience under constraints and how to optimize moves—skills used in algorithms and real-life planning.',
    tips: [
      'Introduce the idea of “optimal moves” as a personal puzzle challenge.',
      'Encourage reflection: “Which move made the rest easier?”',
      'Let them teach you the strategy—teaching cements learning.',
      'Keep tone playful; stress reduces problem-solving quality.',
    ],
  },
};

const ParentHintDialog: React.FC<ParentHintDialogProps> = ({ open, onOpenChange, tier }) => {
  const t = String(tier ?? 'little');
  const content = TIER_HINTS[t] ?? TIER_HINTS.little;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Parent Tips</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Quick coaching to help your child learn—without taking over.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-1 space-y-3">
          <div className="rounded-xl bg-muted/40 p-3">
            <div className="font-semibold text-sm">{content.title}</div>
            <p className="text-sm text-muted-foreground mt-1">{content.purpose}</p>
          </div>

          <div className="space-y-2 text-sm text-muted-foreground">
            {content.tips.map((tip) => (
              <div key={tip} className="flex gap-2">
                <span className="mt-0.5">•</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>

          <div className="rounded-xl border p-3 text-sm">
            <div className="font-semibold">How this helps growth</div>
            <div className="text-muted-foreground mt-1">
              Tower of Hanoi gently builds focus, self-control, memory, and step-by-step thinking—skills that transfer to school and daily routines.
            </div>
          </div>

          <div className="rounded-xl bg-indigo-50 p-3 text-sm">
            <div className="font-semibold text-indigo-900">Want more guided learning?</div>
            <div className="text-indigo-800 mt-1">
              We’ll add deeper courses soon. For now, here’s a temporary link you can bookmark:
              <div className="mt-1 font-mono text-xs break-all">https://example.com/parent-courses</div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <Button className="w-full" onClick={() => onOpenChange(false)}>Got it</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ParentHintDialog;

