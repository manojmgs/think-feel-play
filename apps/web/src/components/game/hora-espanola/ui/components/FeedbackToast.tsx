import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface FeedbackToastProps {
  message: string | null;
  positive?: boolean;
}

export function FeedbackToast({ message, positive = false }: FeedbackToastProps) {
  return (
    <AnimatePresence>
      {message ? (
        <motion.div
          initial={{ opacity: 0, y: -10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="pointer-events-none fixed left-1/2 top-5 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2"
        >
          <Card
            className={cn(
              'rounded-3xl border-2 px-4 py-3 shadow-xl backdrop-blur',
              positive ? 'border-emerald-300 bg-emerald-50/95 text-emerald-950' : 'border-amber-200 bg-white/95 text-slate-900',
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn('mt-0.5 rounded-full p-2', positive ? 'bg-emerald-100' : 'bg-amber-100')}>
                {positive ? <CheckCircle2 className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              </div>
              <p className="text-sm font-semibold leading-5">{message}</p>
            </div>
          </Card>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

