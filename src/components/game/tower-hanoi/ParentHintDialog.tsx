import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ParentHintDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ParentHintDialog: React.FC<ParentHintDialogProps> = ({ open, onOpenChange }) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">How to help your child</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Tips for parents — short, encouraging and action-oriented.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-3 text-sm text-muted-foreground">
          <div>
            <strong>1. Encourage planning:</strong> Ask your child to point out which disk to move first and where it should go.
          </div>
          <div>
            <strong>2. Talk through moves:</strong> Use simple language: "Move the smallest disk to the empty tower." Keep it positive.
          </div>
          <div>
            <strong>3. Use hints sparingly:</strong> The hint highlights one legal move — let them try before nudging.
          </div>
          <div>
            <strong>4. Praise effort:</strong> Celebrate attempts, not only success. "Great job trying a different tower!" works well.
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

