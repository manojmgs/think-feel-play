/**
 * TeacherPathSelect — Sprint 4 Teacher FTUE.
 *
 * First screen for teacher onboarding: "Are you setting up independently
 * or at a school?" Two tappable cards. No more than these 2 choices
 * (Brain Trainer rule: cyclomatic ≤10, max 2 choices for disambiguation).
 *
 * @module components/ftue/TeacherPathSelect
 */

import { motion } from 'framer-motion';
import { type TeacherPath } from './ftueFlow.types';

interface TeacherPathSelectProps {
  onSelect: (path: TeacherPath) => void;
  onBack?: () => void;
}

interface PathCard {
  path: TeacherPath;
  emoji: string;
  title: string;
  subtitle: string;
  detail: string;
}

const PATH_CARDS: PathCard[] = [
  {
    path: 'independent',
    emoji: '🧑‍💻',
    title: 'Just me — personal workspace',
    subtitle: 'Home tutor, private tutor, or individual classroom',
    detail:
      'We\'ll create a personal workspace for you. No school setup required. Everything stays under your account.',
  },
  {
    path: 'school',
    emoji: '🏫',
    title: 'Part of a school',
    subtitle: 'Our school already uses pequeMente',
    detail:
      'Your SchoolAdmin will give you a 6-character join code. You\'ll link your account to the school\'s subscription.',
  },
];

/** 2-choice path selection card for teacher onboarding. */
export function TeacherPathSelect({ onSelect, onBack }: TeacherPathSelectProps) {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-start p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col gap-6"
      >
        {/* Header */}
        <div className="text-center pt-6">
          <motion.span className="text-5xl inline-block mb-3">👩‍🏫</motion.span>
          <h1 className="text-2xl font-black text-foreground">How are you using pequeMente?</h1>
          <p className="text-sm text-muted-foreground mt-2">
            This helps us set up the right workspace for you.
          </p>
        </div>

        {/* Path cards */}
        <div className="flex flex-col gap-4">
          {PATH_CARDS.map((card, i) => (
            <motion.button
              key={card.path}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => onSelect(card.path)}
              className="text-left rounded-2xl border-2 border-border bg-card p-5 hover:border-primary hover:bg-primary/5 active:scale-[0.98] transition-all shadow-sm"
              aria-label={card.title}
            >
              <div className="flex items-start gap-4">
                <span className="text-3xl flex-shrink-0">{card.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-foreground text-base leading-tight">{card.title}</p>
                  <p className="text-xs text-primary font-semibold mt-0.5">{card.subtitle}</p>
                  <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{card.detail}</p>
                </div>
                <span className="text-muted-foreground mt-1">›</span>
              </div>
            </motion.button>
          ))}
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className="text-sm text-muted-foreground hover:text-foreground text-center mt-2"
          >
            ← Back
          </button>
        )}
      </motion.div>
    </div>
  );
}

