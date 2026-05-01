/**
 * EQSessionReportModal — "Wow moment" parent report for a Think-Feel/EQ session.
 *
 * Shows: skills practised, quality of choices, reflection gate moments,
 * and personalised conversation starters tailored to the child's actual choices.
 *
 * Design rules:
 *  - Identity language: "YOU ARE raising a careful thinker" — no scores shown to parent
 *    as praise for the child; quality is CONTEXT, not ranking.
 *  - Warm, proud tone. Parents are the audience.
 *  - Never show raw numbers to child (modal is parent-only, behind PIN gate).
 */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, MessageCircle, Sparkles, ChevronRight, BookOpen, RotateCcw, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { ParentSessionReport } from '@/services/dashboard/SessionReportService';

// ── Sub-components ────────────────────────────────────────────────────────

function QualityBar({ breakdown }: { breakdown: ParentSessionReport['qualityBreakdown'] }) {
  const total = breakdown.optimal + breakdown.good + breakdown.suboptimal + breakdown.risky || 1;
  const segments = [
    { count: breakdown.optimal,   color: 'bg-emerald-400', label: 'Brilliant' },
    { count: breakdown.good,      color: 'bg-teal-400',    label: 'Thoughtful' },
    { count: breakdown.suboptimal, color: 'bg-amber-400',  label: 'Learning' },
    { count: breakdown.risky,     color: 'bg-rose-300',    label: 'Exploring' },
  ].filter(s => s.count > 0);

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Choices this session</p>
      <div className="flex rounded-full overflow-hidden h-3 gap-0.5">
        {segments.map((s, i) => (
          <motion.div
            key={i}
            initial={{ flex: 0 }}
            animate={{ flex: s.count / total }}
            transition={{ duration: 0.6, delay: i * 0.1 }}
            className={cn(s.color, 'rounded-full')}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {segments.map((s, i) => (
          <span key={i} className="text-[10px] text-slate-500 flex items-center gap-1">
            <span className={cn('w-2 h-2 rounded-full inline-block', s.color)} />
            {s.label}: {s.count}
          </span>
        ))}
      </div>
    </div>
  );
}

function SkillPill({ emoji, label, positiveChoices }: { emoji: string; label: string; positiveChoices: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-2 bg-purple-50 border border-purple-100 rounded-full px-3 py-1.5"
    >
      <span className="text-base">{emoji}</span>
      <div>
        <p className="text-xs font-semibold text-purple-800 leading-tight">{label}</p>
        <p className="text-[10px] text-purple-500">{positiveChoices} great choice{positiveChoices !== 1 ? 's' : ''}</p>
      </div>
    </motion.div>
  );
}

function ReflectionCard({ moment }: { moment: ParentSessionReport['reflectionMoments'][0] }) {
  const ExitIcon = moment.exitChosen === 'retry' ? RotateCcw
    : moment.exitChosen === 'micro' ? BookOpen
    : Compass;

  return (
    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 space-y-1">
      <div className="flex items-center gap-1.5">
        <span className="text-sm">{moment.subSkillEmoji}</span>
        <span className="text-xs font-semibold text-amber-800">{moment.subSkillLabel}</span>
      </div>
      <p className="text-[11px] text-slate-600 italic">
        Chose: "{moment.chosenActionText}"
      </p>
      <div className="flex items-center gap-1 text-[10px] text-amber-700 font-medium">
        <ExitIcon className="w-3 h-3" />
        Then {moment.exitLabel}
      </div>
    </div>
  );
}

function StarterPill({ text, index }: { text: string; index: number }) {
  const [asked, setAsked] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.12 }}
      className={cn(
        'rounded-xl border p-3 relative transition-all',
        asked
          ? 'bg-green-50 border-green-200'
          : 'bg-indigo-50 border-indigo-100',
      )}
    >
      <div className="pr-20">
        <MessageCircle className={cn('w-3.5 h-3.5 mb-1', asked ? 'text-green-500' : 'text-indigo-400')} />
        <p className={cn('text-xs italic leading-relaxed', asked ? 'text-green-700' : 'text-indigo-900')}>
          "{text}"
        </p>
      </div>
      <button
        onClick={() => setAsked(true)}
        disabled={asked}
        className={cn(
          'absolute right-2 top-2 bottom-2 text-[10px] font-bold px-3 rounded-lg border transition-all',
          asked
            ? 'bg-green-100 text-green-700 border-green-200 cursor-default'
            : 'bg-white text-indigo-600 border-indigo-100 hover:bg-indigo-50 shadow-sm',
        )}
      >
        {asked ? '✓ Asked!' : 'Ask Now'}
      </button>
    </motion.div>
  );
}

// ── Main modal ────────────────────────────────────────────────────────────

function buildHeadline(score: number): { emoji: string; text: string } {
  if (score >= 80) return { emoji: '🌟', text: 'A brilliant thinking day!' };
  if (score >= 60) return { emoji: '💚', text: 'Real emotional effort today!' };
  if (score >= 40) return { emoji: '🌱', text: 'Growing one choice at a time!' };
  return { emoji: '🔍', text: 'Exploring how feelings work!' };
}

interface EQSessionReportModalProps {
  report: ParentSessionReport;
  childName: string;
  onClose: () => void;
}

export function EQSessionReportModal({ report, childName, onClose }: EQSessionReportModalProps) {
  const [tab, setTab] = useState<'skills' | 'reflections' | 'chat'>('skills');
  const headline = buildHeadline(report.overallQualityScore);

  const tabList = [
    { id: 'skills' as const,      label: 'Skills',      icon: Sparkles },
    { id: 'reflections' as const, label: 'Reflections', icon: Heart,    badge: report.reflectionMoments.length },
    { id: 'chat' as const,        label: 'Talk to them', icon: MessageCircle },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* ── Header ── */}
          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 pt-5 pb-4 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-2xl">
                {headline.emoji}
              </div>
              <div>
                <p className="text-xs text-white/70 font-medium uppercase tracking-wider">
                  {childName}'s Think &amp; Feel Report
                </p>
                <h2 className="text-lg font-bold leading-tight">{headline.text}</h2>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3 text-xs text-white/80">
              <span>⏱ {report.durationMinutes} min</span>
              <span>•</span>
              <span>🧠 {report.skillHighlights.length} skill{report.skillHighlights.length !== 1 ? 's' : ''} practised</span>
              {report.reflectionMoments.length > 0 && (
                <>
                  <span>•</span>
                  <span>💜 {report.reflectionMoments.length} reflection{report.reflectionMoments.length !== 1 ? 's' : ''}</span>
                </>
              )}
            </div>
          </div>

          {/* ── Quality bar (always visible) ── */}
          <div className="px-5 pt-4 pb-1">
            <QualityBar breakdown={report.qualityBreakdown} />
          </div>

          {/* ── Tabs ── */}
          <div className="flex border-b border-slate-100 px-5 mt-2">
            {tabList.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  'flex items-center gap-1.5 py-2.5 px-2 mr-3 text-xs font-semibold border-b-2 transition-colors',
                  tab === t.id
                    ? 'border-purple-500 text-purple-700'
                    : 'border-transparent text-slate-400 hover:text-slate-600',
                )}
              >
                <t.icon className="w-3.5 h-3.5" />
                {t.label}
                {t.badge ? (
                  <span className="ml-0.5 w-4 h-4 rounded-full bg-amber-100 text-amber-700 text-[9px] font-bold flex items-center justify-center">
                    {t.badge}
                  </span>
                ) : null}
              </button>
            ))}
          </div>

          {/* ── Tab content ── */}
          <div className="px-5 py-4 max-h-72 overflow-y-auto">

            {tab === 'skills' && (
              <motion.div key="skills" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                {report.skillHighlights.length > 0 ? (
                  <>
                    <p className="text-xs text-slate-500">
                      {childName} showed real strength in these skills today:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {report.skillHighlights.map(s => (
                        <SkillPill key={s.subSkillId} emoji={s.emoji} label={s.label} positiveChoices={s.positiveChoices} />
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    Every session plants seeds. {childName} is building the habit of thinking about feelings — that alone is the skill.
                  </p>
                )}
              </motion.div>
            )}

            {tab === 'reflections' && (
              <motion.div key="reflections" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                {report.reflectionMoments.length > 0 ? (
                  <>
                    <p className="text-xs text-slate-500">
                      {childName} paused at these moments — each one is a sign of growing self-awareness:
                    </p>
                    {report.reflectionMoments.map((m, i) => (
                      <ReflectionCard key={i} moment={m} />
                    ))}
                  </>
                ) : (
                  <p className="text-xs text-slate-500 italic">
                    {childName} sailed straight through today — all choices were in the thoughtful zone! No reflection gates fired. 🎉
                  </p>
                )}
              </motion.div>
            )}

            {tab === 'chat' && (
              <motion.div key="chat" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                <p className="text-xs text-slate-500">
                  Start a real conversation with {childName} about today's emotional thinking:
                </p>
                {report.conversationStarters.map((s, i) => (
                  <StarterPill key={i} text={s} index={i} />
                ))}
              </motion.div>
            )}

          </div>

          {/* ── Footer ── */}
          <div className="px-5 pb-5 pt-1 border-t border-slate-100">
            <Button
              onClick={onClose}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-xl h-10 text-sm font-semibold"
            >
              Done — great parenting! <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

