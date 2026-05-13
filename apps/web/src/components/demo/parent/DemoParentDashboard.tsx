/**
 * DemoParentDashboard — Three-layer parent demo experience.
 *
 * Layer 1 — Real: DemoKid session data (if run first)
 * Layer 2 — Synthetic: "This is what you'll see after 2 weeks ✨" (clearly labelled)
 * Layer 3 — Locked: Blurred premium features
 *
 * GDPR rule: Synthetic data MUST be clearly labelled. Never present as real.
 *
 * @see doc/ftue/01_demo_experience.md §DemoParent Dashboard
 * @module components/demo/parent/DemoParentDashboard
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, TrendingUp, Brain, Heart } from 'lucide-react';
import { demoKidStore, type DemoKidSession } from '@/services/storage/demoKidStore';
import { generateDemoInsight } from '@/services/demo/demoInsightEngine';

// ─── Synthetic fixture data ───────────────────────────────────────────────────

const SYNTHETIC_SESSIONS = [
  { day: 'Monday', pattern: 'Connector 🔗', duration: '8 min', skill: 'Empathy' },
  { day: 'Tuesday', pattern: 'Deep Thinker 🧠', duration: '12 min', skill: 'Self-Reflection' },
  { day: 'Wednesday', pattern: 'Peacemaker ☮️', duration: '10 min', skill: 'Conflict Resolution' },
  { day: 'Thursday', pattern: 'Helper 🤝', duration: '9 min', skill: 'Prosocial Skills' },
  { day: 'Friday', pattern: 'Bridge Builder 🌉', duration: '11 min', skill: 'Communication' },
];

const SYNTHETIC_SKILLS = [
  { name: 'Emotional Awareness', value: 78, trend: 'up' as const, emoji: '❤️' },
  { name: 'Problem Solving', value: 65, trend: 'up' as const, emoji: '🔧' },
  { name: 'Self-Regulation', value: 82, trend: 'stable' as const, emoji: '🧘' },
];

const SYNTHETIC_CONVERSATION_STARTERS = [
  '"Tell me about a time today when someone needed help — what did you do?"',
  '"When you felt worried this week, what did you notice in your body?"',
  '"I noticed you chose to help the stranger in the game — what made you do that?"',
];

// ─── Layer 1: Real DemoKid data ───────────────────────────────────────────────

function RealDataLayer({ demoKidData }: { demoKidData: DemoKidSession }) {
  const allAnswers = demoKidData.sessions.flatMap((s) => s.questions);
  const pattern = allAnswers.length > 0
    ? generateDemoInsight(allAnswers, demoKidData.ageGroup)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-2xl p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <span className="text-green-600 text-xs font-bold uppercase tracking-wide">
          ✅ Live — {demoKidData.childName} just showed us this…
        </span>
      </div>

      {pattern ? (
        <div className="flex items-center gap-4">
          <div className="text-4xl">{pattern.emoji}</div>
          <div>
            <p className="font-black text-foreground text-lg">{pattern.name}</p>
            <p className="text-sm text-muted-foreground">{pattern.observation}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {demoKidData.childName} started a session. Data will appear as they play.
        </p>
      )}

      <div className="mt-3 flex gap-2 flex-wrap">
        {allAnswers.map((a, i) => (
          <span
            key={i}
            className="text-xs bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 rounded-full px-3 py-1 font-medium"
          >
            {a.thinkingPattern?.split('+')[0]?.trim() ?? 'Thinking'}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Layer 1 absent CTA ───────────────────────────────────────────────────────

function RealDataAbsent() {
  return (
    <div className="border-2 border-dashed border-border rounded-2xl p-5 flex items-center gap-4">
      <div className="text-3xl">👶</div>
      <div>
        <p className="font-semibold text-foreground text-sm mb-1">
          Try the child experience first to see real data here
        </p>
        <a
          href="/ftue?demo=kid"
          className="text-xs text-primary font-bold flex items-center gap-1 hover:underline"
        >
          Start the child demo <ArrowRight className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

// ─── Layer 2: Synthetic ───────────────────────────────────────────────────────

function SyntheticLayer() {
  return (
    <div className="flex flex-col gap-4">
      {/* Badge */}
      <div className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-xl px-4 py-2">
        <span className="text-amber-600 text-xs font-bold uppercase tracking-wide">
          ✨ This is what you'll see after 2 weeks
        </span>
      </div>

      {/* Skill trends */}
      <div className="flex flex-col gap-3">
        {SYNTHETIC_SKILLS.map((skill) => (
          <div
            key={skill.name}
            className="flex items-center gap-3 bg-background border border-border rounded-xl px-4 py-3"
          >
            <span className="text-2xl">{skill.emoji}</span>
            <div className="flex-1">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-semibold text-foreground">{skill.name}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" /> {skill.value}%
                </span>
              </div>
              <div className="h-2 bg-muted rounded-full">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${skill.value}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Session history */}
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2">
          This week's sessions
        </p>
        <div className="flex flex-col gap-2">
          {SYNTHETIC_SESSIONS.map((session) => (
            <div
              key={session.day}
              className="flex items-center justify-between bg-background border border-border rounded-xl px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold text-foreground">{session.day}</p>
                <p className="text-xs text-muted-foreground">{session.skill}</p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-foreground">{session.pattern}</p>
                <p className="text-xs text-muted-foreground">{session.duration}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Conversation starters */}
      <div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wide mb-2 flex items-center gap-1">
          <Heart className="w-3 h-3" /> Conversation starters
        </p>
        <div className="flex flex-col gap-2">
          {SYNTHETIC_CONVERSATION_STARTERS.map((starter, i) => (
            <p
              key={i}
              className="bg-muted/50 rounded-xl px-4 py-3 text-sm text-foreground italic"
            >
              {starter}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Layer 3: Locked premium ──────────────────────────────────────────────────

function LockedPremiumLayer() {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-border">
      {/* Blurred preview */}
      <div className="filter blur-sm pointer-events-none select-none p-5 flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-primary" />
          <p className="font-black">AI Thinking Insights</p>
        </div>
        <div className="h-20 bg-gradient-to-r from-primary/20 to-purple-500/20 rounded-xl" />
        <p className="text-sm text-muted-foreground">
          Comprehensive 30-day analysis of thinking patterns, emotional regulation trends,
          skill progression, and personalised learning recommendations…
        </p>
      </div>

      {/* Lock overlay */}
      <div className="absolute inset-0 bg-background/70 flex flex-col items-center justify-center gap-3 backdrop-blur-sm">
        <Lock className="w-8 h-8 text-muted-foreground" />
        <p className="font-bold text-foreground text-sm">Unlock with Premium</p>
        <p className="text-xs text-muted-foreground text-center max-w-48">
          AI insights, PDF export, and full 30-day history
        </p>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface DemoParentDashboardProps {
  onConvert: () => void;
}

/** Three-layer parent demo dashboard. */
export function DemoParentDashboard({ onConvert }: DemoParentDashboardProps) {
  const [demoKidData, setDemoKidData] = useState<DemoKidSession | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    demoKidStore.load().then((data) => {
      setDemoKidData(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="animate-spin text-2xl">🔄</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 py-6 px-4 max-w-lg mx-auto">
      {/* Header */}
      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
          Parent Preview
        </p>
        <h1 className="text-2xl font-black text-foreground">
          Your child's thinking dashboard 🧠
        </h1>
      </div>

      {/* Layer 1: Real data (or CTA to try kid demo) */}
      {demoKidData ? (
        <RealDataLayer demoKidData={demoKidData} />
      ) : (
        <RealDataAbsent />
      )}

      {/* Layer 2: Synthetic */}
      <SyntheticLayer />

      {/* Layer 3: Locked */}
      <LockedPremiumLayer />

      {/* Conversion CTA */}
      <button
        onClick={onConvert}
        className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-lg"
      >
        Start your family's thinking journey →
      </button>
      <p className="text-xs text-muted-foreground text-center">
        Free plan available. No credit card needed.
      </p>
    </div>
  );
}

