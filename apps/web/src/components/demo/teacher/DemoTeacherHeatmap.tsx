/**
 * DemoTeacherHeatmap — Simulated live class heatmap for teacher demo.
 *
 * Shows a synthetic class of 6–8 students with animating EQ metrics,
 * one IEP evidence highlight, and a "This is a preview" label always visible.
 *
 * Target: heatmap visible within 3 minutes of demo start.
 * Simulated "live" by revealing students one-by-one every 2 seconds.
 *
 * @see doc/ftue/01_demo_experience.md §DemoTeacher Dashboard
 * @module components/demo/teacher/DemoTeacherHeatmap
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye } from 'lucide-react';

// ─── Synthetic student data ───────────────────────────────────────────────────

interface SyntheticStudent {
  id: string;
  name: string;
  avatar: string;
  eqScore: number;
  emotionAwareness: number;
  regulation: number;
  empathy: number;
  trend: 'improving' | 'stable' | 'needs-attention';
  /** This student has an IEP evidence flag */
  iepEvidence?: string;
}

const SYNTHETIC_STUDENTS: SyntheticStudent[] = [
  {
    id: 's1', name: 'Alex', avatar: '🧒',
    eqScore: 84, emotionAwareness: 88, regulation: 80, empathy: 85,
    trend: 'improving',
  },
  {
    id: 's2', name: 'Maya', avatar: '👧',
    eqScore: 72, emotionAwareness: 70, regulation: 68, empathy: 78,
    trend: 'stable',
  },
  {
    id: 's3', name: 'Oliver', avatar: '👦',
    eqScore: 45, emotionAwareness: 42, regulation: 38, empathy: 55,
    trend: 'needs-attention',
    iepEvidence: 'Oliver consistently chose avoidance strategies in 4 of 5 sessions this week. Consider a 1:1 check-in.',
  },
  {
    id: 's4', name: 'Sofia', avatar: '👧',
    eqScore: 91, emotionAwareness: 95, regulation: 88, empathy: 90,
    trend: 'improving',
  },
  {
    id: 's5', name: 'Noah', avatar: '🧒',
    eqScore: 63, emotionAwareness: 60, regulation: 72, empathy: 57,
    trend: 'stable',
  },
  {
    id: 's6', name: 'Emma', avatar: '👧',
    eqScore: 78, emotionAwareness: 82, regulation: 75, empathy: 77,
    trend: 'improving',
  },
  {
    id: 's7', name: 'Lucas', avatar: '👦',
    eqScore: 55, emotionAwareness: 50, regulation: 48, empathy: 67,
    trend: 'needs-attention',
  },
  {
    id: 's8', name: 'Aisha', avatar: '👧',
    eqScore: 87, emotionAwareness: 85, regulation: 90, empathy: 86,
    trend: 'improving',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function scoreToColor(score: number): string {
  if (score >= 80) return 'bg-green-400/80 text-white';
  if (score >= 65) return 'bg-amber-300/80 text-amber-900';
  return 'bg-red-400/80 text-white';
}

function scoreToLabel(score: number): string {
  if (score >= 80) return 'Strong';
  if (score >= 65) return 'Growing';
  return 'Watch';
}

function trendIcon(trend: SyntheticStudent['trend']): string {
  if (trend === 'improving') return '↗️';
  if (trend === 'needs-attention') return '⚠️';
  return '→';
}

// ─── Student cell ─────────────────────────────────────────────────────────────

function StudentCell({
  student,
  isSelected,
  onClick,
}: {
  student: SyntheticStudent;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`relative rounded-2xl p-3 border-2 text-left transition-all ${
        isSelected
          ? 'border-primary shadow-md'
          : student.iepEvidence
            ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/20'
            : 'border-border bg-background hover:border-primary/40'
      }`}
    >
      {student.iepEvidence && (
        <span className="absolute -top-2 -right-2 text-xs bg-amber-400 text-amber-900 rounded-full px-2 py-0.5 font-bold shadow">
          IEP
        </span>
      )}

      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{student.avatar}</span>
        <div>
          <p className="text-sm font-bold text-foreground">{student.name}</p>
          <p className="text-xs text-muted-foreground">{trendIcon(student.trend)}</p>
        </div>
      </div>

      <div className={`rounded-lg px-2 py-1 text-center text-xs font-bold ${scoreToColor(student.eqScore)}`}>
        {student.eqScore}% — {scoreToLabel(student.eqScore)}
      </div>
    </motion.button>
  );
}

// ─── Detail panel ─────────────────────────────────────────────────────────────

function StudentDetail({ student }: { student: SyntheticStudent }) {
  const metrics = [
    { label: 'Emotion Awareness', value: student.emotionAwareness, emoji: '🎭' },
    { label: 'Self-Regulation', value: student.regulation, emoji: '🧘' },
    { label: 'Empathy', value: student.empathy, emoji: '❤️' },
  ];

  return (
    <motion.div
      key={student.id}
      initial={{ opacity: 0, x: 8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-3">
        <span className="text-3xl">{student.avatar}</span>
        <div>
          <p className="font-black text-foreground text-lg">{student.name}</p>
          <p className={`text-xs font-bold ${
            student.trend === 'improving' ? 'text-green-600' :
            student.trend === 'needs-attention' ? 'text-amber-600' : 'text-muted-foreground'
          }`}>
            {trendIcon(student.trend)} {student.trend.replace('-', ' ')}
          </p>
        </div>
      </div>

      {metrics.map((m) => (
        <div key={m.label}>
          <div className="flex justify-between mb-1">
            <span className="text-sm text-muted-foreground">{m.emoji} {m.label}</span>
            <span className="text-sm font-bold text-foreground">{m.value}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${m.value}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                m.value >= 80 ? 'bg-green-400' : m.value >= 65 ? 'bg-amber-400' : 'bg-red-400'
              }`}
            />
          </div>
        </div>
      ))}

      {student.iepEvidence && (
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-300 rounded-xl p-3">
          <p className="text-xs font-bold text-amber-700 dark:text-amber-400 mb-1">
            📋 IEP Evidence Note
          </p>
          <p className="text-xs text-amber-800 dark:text-amber-300">
            {student.iepEvidence}
          </p>
        </div>
      )}
    </motion.div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface DemoTeacherHeatmapProps {
  onConvert: () => void;
}

/** Animated teacher demo heatmap — reveals students one-by-one for live feel. */
export function DemoTeacherHeatmap({ onConvert }: DemoTeacherHeatmapProps) {
  const [visibleCount, setVisibleCount] = useState(0);
  const [selectedStudent, setSelectedStudent] = useState<SyntheticStudent | null>(null);
  const [sessionTimer, setSessionTimer] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reveal students one-by-one every 1.5 seconds (live simulation)
  useEffect(() => {
    if (visibleCount >= SYNTHETIC_STUDENTS.length) return;
    const timeout = setTimeout(() => {
      setVisibleCount((n) => n + 1);
    }, 1500);
    return () => clearTimeout(timeout);
  }, [visibleCount]);

  // Session timer (shows how long since demo started)
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSessionTimer((t) => t + 1);
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current!); };
  }, []);

  const visibleStudents = SYNTHETIC_STUDENTS.slice(0, visibleCount);
  const classPulse = {
    strong: visibleStudents.filter((s) => s.eqScore >= 80).length,
    watching: visibleStudents.filter((s) => s.eqScore < 65).length,
    avgEq: visibleStudents.length > 0
      ? Math.round(visibleStudents.reduce((sum, s) => sum + s.eqScore, 0) / visibleStudents.length)
      : 0,
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="flex flex-col gap-6 py-6 px-4 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
            Teacher Preview
          </p>
          <h1 className="text-xl font-black text-foreground">Class EQ Heatmap 🔥</h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Eye className="w-3 h-3" />
          <span>Preview — {formatTimer(sessionTimer)}</span>
        </div>
      </div>

      {/* Preview label — always visible per spec */}
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-2 flex items-center gap-2">
        <span className="text-blue-600 text-xs font-bold">
          🔍 This is a preview. Real data appears when your class connects.
        </span>
      </div>

      {/* Class pulse summary */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Students active', value: visibleCount, emoji: '👥' },
          { label: 'Needs attention', value: classPulse.watching, emoji: '⚠️' },
          { label: 'Class avg EQ', value: visibleStudents.length > 0 ? `${classPulse.avgEq}%` : '—', emoji: '📊' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-background border border-border rounded-2xl p-3 text-center"
          >
            <p className="text-2xl mb-1">{stat.emoji}</p>
            <p className="text-xl font-black text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Heatmap grid + detail panel */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <AnimatePresence>
            {visibleStudents.map((student) => (
              <StudentCell
                key={student.id}
                student={student}
                isSelected={selectedStudent?.id === student.id}
                onClick={() => setSelectedStudent(
                  selectedStudent?.id === student.id ? null : student,
                )}
              />
            ))}
          </AnimatePresence>

          {/* Placeholder cells while loading */}
          {visibleCount < SYNTHETIC_STUDENTS.length && (
            <div className="rounded-2xl border-2 border-dashed border-border p-3 flex items-center justify-center">
              <motion.div
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-muted-foreground text-xs"
              >
                Joining…
              </motion.div>
            </div>
          )}
        </div>

        {/* Student detail panel */}
        <AnimatePresence>
          {selectedStudent && (
            <motion.div
              key={selectedStudent.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="border border-border rounded-2xl p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-3">
                  Student Detail
                </p>
                <StudentDetail student={selectedStudent} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Conversion CTA */}
      <button
        onClick={onConvert}
        className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-lg"
      >
        Set up your real class →
      </button>
      <p className="text-xs text-muted-foreground text-center">
        Free for up to 30 students. No credit card needed.
      </p>
    </div>
  );
}

