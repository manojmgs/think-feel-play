import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ClockQuestParentHintDialog: React.FC<Props> = ({ open, onOpenChange }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Parent tips — Clock Quest</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            How this activity supports development and how you can help.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-3 text-sm text-muted-foreground">
          <div>
            <strong>Early learners (3–5):</strong> Focus on recognition and naming. Use discrete ticks and point to the short (hour) and long (minute) hands. Keep explanations brief and playful.
          </div>
          <div>
            <strong>Young learners (5–8):</strong> Match analog to digital times, practise "o'clock" and half-past. Encourage counting around the clock and simple puzzles.
          </div>
          <div>
            <strong>Older children (9–12):</strong> Introduce continuous motion, seconds hand, and remove numbers (advanced mode) to build spatial intuition.
          </div>
          <div>
            <strong>Teens (12–15):</strong> Explore time zones, DST and world-clock offsets as challenges or bonus lessons.
          </div>

          <div>
            <strong>How to help:</strong> Ask open questions: "Where is the hour hand? What time is it?" Praise strategy and attempts rather than only correct answers.
          </div>

          <div>
            <strong>Further learning:</strong> For a deeper course on clocks and time (timezones, DST and world clocks), visit our courses page: <a href="https://example.com/courses/clock-quest" target="_blank" rel="noreferrer" className="text-indigo-600 underline">example.com/courses/clock-quest</a> (temporary link).
          </div>
        </div>

        <div className="mt-6">
          <Button className="w-full" onClick={() => onOpenChange(false)}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClockQuestParentHintDialog;

