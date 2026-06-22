/**
 * ParentGuideCard - Collapsible info section explaining adaptive learning system
 *
 * Shows:
 * - How starting difficulty works
 * - How the system adapts automatically
 * - What allowed subjects do
 * - Quick tips for parents
 */

import { useState } from 'react';
import { ChevronDown, Lightbulb, BarChart2, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ParentGuideCardProps {
  childName?: string;
}

export function ParentGuideCard({ childName = 'Your child' }: ParentGuideCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      className="w-full bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200 overflow-hidden"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-blue-100/50 transition-colors"
      >
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
            <Lightbulb className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-foreground">💡 How Our Learning Works</h3>
            <p className="text-xs text-muted-foreground">Adaptive system explained</p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-blue-600 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {/* Content */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-blue-200 overflow-hidden"
          >
            <div className="px-6 py-4 space-y-4">
              {/* Section 1: Starting Difficulty */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  <h4 className="font-semibold text-sm text-foreground">Starting Difficulty Level</h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You choose where {childName} begins (Easy, Medium, Hard, or Expert). This is just the starting point.
                </p>
              </div>

              {/* Section 2: Automatic Adaptation */}
              <div className="space-y-2 pt-2 border-t border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart2 className="w-4 h-4 text-green-600" />
                  <h4 className="font-semibold text-sm text-foreground">Automatic Adaptation</h4>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  <strong>The system learns as {childName} plays:</strong>
                </p>
                <ul className="text-xs text-muted-foreground space-y-1 ml-4">
                  <li>✅ <strong>Getting 80%+ correct?</strong> Games gradually get harder</li>
                  <li>⚠️ <strong>Below 40% accuracy?</strong> Games gradually get easier</li>
                  <li>🎯 <strong>60-79% correct?</strong> Perfect challenge zone—stay here</li>
                </ul>
              </div>

              {/* Section 3: Allowed Subjects */}
              <div className="space-y-2 pt-2 border-t border-blue-200">
                <h4 className="font-semibold text-sm text-foreground">Learning Areas</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  You control which learning areas are available. {childName} can only see and play games in the areas you've selected.
                </p>
              </div>

              {/* Tips */}
              <div className="space-y-2 pt-2 border-t border-blue-200 bg-blue-100/40 rounded-lg p-3">
                <h5 className="font-semibold text-xs text-blue-900">Parent Tips:</h5>
                <ul className="text-xs text-blue-800 space-y-1 list-disc list-inside">
                  <li>Choose an honest starting difficulty—not too easy, not too hard</li>
                  <li>The system adjusts automatically, so don't worry about changing difficulty often</li>
                  <li>Focus on encouraging effort, not just getting questions right</li>
                </ul>
              </div>

              {/* No difficulty cap info */}
              <div className="pt-2 border-t border-blue-200 text-xs text-muted-foreground italic">
                📌 Note: There's no "maximum difficulty cap" here. Instead, the system intelligently increases or decreases challenge based on {childName}'s performance.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
