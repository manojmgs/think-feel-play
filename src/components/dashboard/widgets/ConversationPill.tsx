import { useState } from 'react';
import { MessageCircle, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface ConversationPillProps {
  prompt: string;
  gameType: string;
  className?: string;
  onMarkAsked?: () => void;
}

export function ConversationPill({ prompt, gameType, className, onMarkAsked }: ConversationPillProps) {
  const [asked, setAsked] = useState(false);

  const handleAsk = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAsked(true);
    onMarkAsked?.();
  };

  return (
    <div className={cn("mt-3", className)}>
      <AnimatePresence mode="wait">
        {!asked ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="relative bg-indigo-50/50 rounded-lg p-3 border border-indigo-100/50 group"
          >
            <div className="absolute top-3 left-3 text-indigo-400">
              <MessageCircle className="w-4 h-4" />
            </div>
            <div className="pl-6 pr-20">
              <p className="text-xs text-indigo-900 font-medium italic leading-relaxed">
                "{prompt}"
              </p>
            </div>
            <button
              onClick={handleAsk}
              className="absolute right-2 top-2 bottom-2 bg-white hover:bg-indigo-50 text-indigo-600 text-[10px] font-bold px-3 rounded-md shadow-sm border border-indigo-100 transition-colors"
            >
              Ask Now
            </button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-green-50 rounded-lg p-2 flex items-center gap-2 border border-green-100"
          >
            <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center text-green-600">
              <Check className="w-3 h-3" />
            </div>
            <span className="text-xs font-medium text-green-700">Great conversation starter!</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
