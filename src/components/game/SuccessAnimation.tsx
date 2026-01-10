import { motion, AnimatePresence } from 'framer-motion';
import { FeedbackType } from '@/hooks/useSuccessFeedback';
import Confetti from './Confetti';
import Sparkles from './Sparkles'; // Assuming this exists or I will use a simple version
import { Check, X, Trophy, Flame } from 'lucide-react';

interface SuccessAnimationProps {
  feedback: {
    type: FeedbackType;
    message?: string;
    isVisible: boolean;
    position?: { x: number; y: number };
  } | null;
}

const SuccessAnimation = ({ feedback }: SuccessAnimationProps) => {
  if (!feedback || !feedback.isVisible) return null;

  const { type, message, position } = feedback;

  // Position logic: if position is provided, we can position absolute there.
  // Otherwise we might show a toast-like overlay or center it.
  // For mobile game UX, a central or top-center feedback is often good if no specific element is targeted.
  // If position is provided (e.g. tap coordinates), we float it there.

  const isPositional = !!position;
  const style: React.CSSProperties = isPositional
      ? { left: position.x, top: position.y, position: 'fixed', transform: 'translate(-50%, -50%)', zIndex: 100 }
      : { left: '50%', top: '15%', position: 'fixed', transform: 'translateX(-50%)', zIndex: 100 }; // Higher start for mobile feel

  return (
    <AnimatePresence>
      {/* Global Effects */}
      {type === 'mastery' && <Confetti key="confetti" />}

      {/* Full Screen Sparkle Burst for any correct answer */}
      {(type === 'correct_subtle' || type === 'correct_streak' || type === 'mastery') && (
          <div key="full-burst" className="fixed inset-0 pointer-events-none z-[60] flex items-center justify-center">
              <Sparkles active={true} count={50} className="w-full h-full" />
          </div>
      )}

      {/* Local/Floating Feedback */}
      <motion.div
        key="floating-feedback"
        initial={{ opacity: 0, scale: 0.5, y: 50 }} // Start lower down
        animate={{ opacity: 1, scale: 1, y: 0 }} // Float up to position
        exit={{ opacity: 0, scale: 0.8, y: -20 }} // Float away up
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className="pointer-events-none flex flex-col items-center justify-center pointer-events-none"
        style={style}
      >
        {/* Icon / Visual */}
        <div className="relative">
            {type === 'correct_subtle' && (
                <motion.div
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                    className="text-green-500 bg-white rounded-full p-2 shadow-lg"
                >
                    <Check className="w-8 h-8" strokeWidth={4} />
                    {/* Small sparkle for normal correct */}
                    <Sparkles active={true} count={15} className="absolute -top-4 -right-4 w-12 h-12 pointer-events-none" />
                </motion.div>
            )}

            {type === 'correct_streak' && (
                <motion.div
                    animate={{ scale: [1, 1.3, 1] }}
                    className="text-orange-500 bg-white rounded-full p-3 shadow-xl border-2 border-orange-200"
                >
                    <Flame className="w-10 h-10 fill-orange-500" />
                    {/* More sparkles for streak (3 in a row) */}
                    <Sparkles active={true} count={35} className="absolute -top-8 -right-8 w-20 h-20 pointer-events-none" />
                    <Sparkles active={true} count={35} className="absolute -bottom-8 -left-8 w-20 h-20 pointer-events-none" />
                </motion.div>
            )}

            {type === 'mastery' && (
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                    className="text-yellow-500 bg-white rounded-full p-4 shadow-2xl border-4 border-yellow-200"
                >
                    <Trophy className="w-12 h-12 fill-yellow-400" />
                    {/* Super sparkles for mastery/all correct */}
                    <Sparkles active={true} count={60} className="absolute -top-12 -right-12 w-32 h-32 pointer-events-none" />
                    <Sparkles active={true} count={60} className="absolute -bottom-12 -left-12 w-32 h-32 pointer-events-none" />
                </motion.div>
            )}

            {type === 'incorrect' && (
                <motion.div
                    animate={{ x: [-5, 5, -5, 5, 0] }}
                    transition={{ duration: 0.4 }}
                    className="text-gray-400 bg-white rounded-full p-2 shadow-md opacity-80"
                >
                    <X className="w-8 h-8" />
                </motion.div>
            )}
        </div>

        {/* Text Message */}
        {message && (
             <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-2 px-4 py-1 rounded-full text-sm font-bold shadow-sm backdrop-blur-sm whitespace-nowrap
                    ${type === 'incorrect' ? 'bg-gray-100/90 text-gray-600' : 'bg-white/90 text-slate-800'}
                `}
             >
                {message}
             </motion.div>
        )}

      </motion.div>
    </AnimatePresence>
  );
};

export default SuccessAnimation;
