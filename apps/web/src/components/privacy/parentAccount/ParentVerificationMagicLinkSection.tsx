/**
 * Magic-link section for the parent-account verification step.
 */

import { Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ParentVerificationMagicLinkSectionProps {
  hint: string;
  buttonLabel: string;
  busyActionIsMagic: boolean;
  disabled: boolean;
  onSendMagicLink: () => Promise<void>;
}

export function ParentVerificationMagicLinkSection({
  hint,
  buttonLabel,
  busyActionIsMagic,
  disabled,
  onSendMagicLink,
}: ParentVerificationMagicLinkSectionProps) {
  return (
    <div className="space-y-3 rounded-2xl border border-dashed p-4 dark:border-white/10">
      <p className="text-sm text-muted-foreground">{hint}</p>
      <Button type="button" variant="outline" onClick={onSendMagicLink} disabled={disabled} className="h-12 w-full rounded-xl">
        {busyActionIsMagic ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
        {buttonLabel}
      </Button>
    </div>
  );
}
