/**
 * TeacherHeatmapWow — Sprint 4 Teacher FTUE WOW moment.
 *
 * Shown immediately after setup completes. Reuses DemoTeacherHeatmap
 * with a brief intro overlay so the teacher understands what they're seeing
 * before they exit FTUE.
 *
 * Rules:
 * - Must be visible within 3 minutes of starting FTUE (UAC-4.3)
 * - "This is a preview" label always visible (honest demo labelling)
 * - Never shows billing or parent dashboard content (UAC-4.4)
 * - Continue button available after 3 seconds (prevents accidental skips)
 *
 * @module components/ftue/TeacherHeatmapWow
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DemoTeacherHeatmap } from '@/components/demo/teacher/DemoTeacherHeatmap';

interface TeacherHeatmapWowProps {
  teacherName: string | null;
  onContinue: () => void;
}

const CONTINUE_UNLOCK_MS = 3_000;

/** WOW heatmap reveal for teacher FTUE — bridges setup → dashboard. */
export function TeacherHeatmapWow({ teacherName, onContinue }: TeacherHeatmapWowProps) {
  const [continueReady, setContinueReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setContinueReady(true), CONTINUE_UNLOCK_MS);
    return () => clearTimeout(timer);
  }, []);

  const firstName = teacherName?.split(' ')[0] ?? 'Teacher';

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      {/* Top banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-4 pt-6 pb-3 text-center"
      >
        <span className="text-4xl inline-block mb-2">🎉</span>
        <h1 className="text-xl font-black text-foreground">
          Welcome, {firstName}! Here's your class thinking space.
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          This preview shows you how your class dashboard will look once students start their
          thinking sessions.
        </p>
      </motion.div>

      {/* Heatmap (full preview) */}
      <div className="flex-1 overflow-y-auto px-2 pb-4">
        <DemoTeacherHeatmap onConvert={onContinue} />
      </div>

      {/* Continue CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="p-4 bg-background border-t border-border"
      >
        <button
          onClick={onContinue}
          disabled={!continueReady}
          className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-base shadow-lg disabled:opacity-40 transition-opacity"
        >
          {continueReady ? 'Go to my dashboard →' : '⏳ Loading…'}
        </button>
        <p className="text-xs text-muted-foreground text-center mt-2">
          Real data will appear as your students play their first session.
        </p>
      </motion.div>
    </div>
  );
}

