import { Button } from '@/components/ui/button';
import { Lightbulb, X } from 'lucide-react';

type HintTier = 'nudge' | 'show-targets';

export interface HanoiHintModalProps {
  open: boolean;
  hintTier: HintTier;
  title?: string;
  message: string;
  onContinue: () => void;
  onClose: () => void;
}

export default function HanoiHintModal({
  open,
  hintTier,
  title = 'Need a hint?',
  message,
  onContinue,
  onClose,
}: HanoiHintModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="w-full max-w-md rounded-3xl bg-white shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-5 bg-gradient-to-r from-amber-50 to-yellow-50 border-b border-slate-100">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-600" />
              <h3 className="text-lg font-black text-slate-800">{title}</h3>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-black/5 text-slate-600"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-sm text-slate-700">{message}</p>
        </div>

        <div className="p-5">
          <div className="text-xs text-slate-500">
            {hintTier === 'nudge'
              ? 'Tip: Slow down, pick the smallest penguin you can move, and look for a safe place to land.'
              : 'Tip: We’ll highlight where your selected penguin can land.'}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button variant="outline" onClick={onClose}>
              Not now
            </Button>
            <Button className="bg-amber-500 hover:bg-amber-600" onClick={onContinue}>
              Show hint
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
