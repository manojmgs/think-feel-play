/**
 * Presentational shell for the parent-account FTUE step.
 */

import { motion } from 'framer-motion';
import { Shield } from 'lucide-react';
import { ParentVerificationCard } from './ParentVerificationCard';
import type { ParentVerificationCardProps } from './ParentVerificationCard';

export interface ParentVerificationViewProps extends ParentVerificationCardProps {
  onBack?: () => void;
  copy: ParentVerificationCardProps['copy'];
}

export function ParentVerificationView({ onBack, ...cardProps }: ParentVerificationViewProps) {
  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4 safe-area-inset">
      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-200">
            <Shield className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-black text-foreground">{cardProps.copy.title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">{cardProps.copy.subtitle}</p>
        </div>

        <ParentVerificationCard {...cardProps} />

        {onBack ? (
          <button type="button" onClick={onBack} className="mx-auto mt-6 block text-sm text-muted-foreground hover:text-foreground">
            ← {cardProps.copy.back}
          </button>
        ) : null}
      </motion.div>
    </div>
  );
}
