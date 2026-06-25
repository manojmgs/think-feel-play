import { useState, useRef, useCallback, useEffect } from 'react';
import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';
import { tUI } from '../i18n/i18n';
import { tField } from '@pequemente/shared/types/localizedString';
import { getExecChallenges } from '../data/index';
import type { ExecChallenge } from '../types/core';

/* ── Helpers ──────────────────────────────────────────────────────────── */

function ageBand(age?: number): string {
  if (!age || age < 6) return '3-5';
  if (age < 8) return '6-7';
  if (age < 11) return '8-10';
  if (age < 14) return '11-13';
  return '14-18';
}

function canType(age?: number): boolean {
  return (age ?? 4) >= 8;
}

function pickChallenges(age?: number): ExecChallenge[] {
  const band = ageBand(age);
  let pool = getExecChallenges({ subSkill: 'EXEC_INITIATION', ageBand: band });
  if (pool.length === 0) pool = getExecChallenges({ subSkill: 'EXEC_INITIATION', ageBand: '3-5' });
  return [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
}

type FbKey = 'feedbackQuick' | 'feedbackGood' | 'feedbackTried' | 'feedbackSkip';
function feedbackKey(latencyMs: number, skipped: boolean): FbKey {
  if (skipped) return 'feedbackSkip';
  if (latencyMs < 5_000) return 'feedbackQuick';
  if (latencyMs < 20_000) return 'feedbackGood';
  return 'feedbackTried';
}

type Phase = 'intro' | 'challenge' | 'reasoning' | 'feedback' | 'done';

/** Captured decision: what they chose + reasoning. */
interface Decision {
  label: string;
  emoji: string;
  reasoning: string; // text (8+) or 'spoken' (3-7)
  decisionMs: number;
  reasoningMs: number;
}

/* ── Sub-components ───────────────────────────────────────────────────── */

/** Ages 3-7: Tell a grown-up WHY you picked that step. */
function SpeakWhyStep({ choice, onDone }: { choice: string; onDone: () => void }) {
  const [seconds, setSeconds] = useState(8);
  const [canFinish, setCanFinish] = useState(false);

  useEffect(() => {
    if (seconds <= 0) { setCanFinish(true); return; }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="text-5xl">🗣️</div>
      <p className="pm-heading text-lg font-bold max-w-xs">
        Why did you pick <strong>&ldquo;{choice}&rdquo;</strong> first?
      </p>
      <p className="pm-text-secondary text-sm">{tUI('whyGoodChoice', 'en')}</p>
      <div className="relative flex h-16 w-16 items-center justify-center">
        <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle cx="18" cy="18" r="16" fill="none" stroke="#3b82f6" strokeWidth="3"
            strokeDasharray="100" strokeDashoffset={100 - (seconds / 8) * 100}
            strokeLinecap="round" className="transition-all duration-1000" />
        </svg>
        <span className="text-xl font-black pm-heading">{seconds}</span>
      </div>
      <button
        disabled={!canFinish}
        onClick={onDone}
        className={`rounded-2xl px-8 py-3.5 text-base font-bold transition-all ${
          canFinish
            ? 'bg-green-500 text-white shadow-md hover:bg-green-600 active:scale-95'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        {tUI('iExplainedWhy', 'en')} ✅
      </button>
    </div>
  );
}

/** Ages 8+: Type WHY that step is a good first step. */
function TypeWhyStep({ choice, onDone }: { choice: string; onDone: (text: string) => void }) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const valid = text.trim().length >= 5;
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-sm">
      <div className="text-4xl">🤔</div>
      <p className="pm-heading text-lg font-bold max-w-xs">
        Why is <strong>&ldquo;{choice}&rdquo;</strong> a good first step?
      </p>
      <textarea
        ref={ref} value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={tUI('typeWhy', 'en')}
        rows={2}
        className="w-full rounded-xl border-2 border-blue-200 p-3 text-base pm-text focus:border-blue-400 focus:outline-none resize-none"
      />
      <p className="pm-text-secondary text-xs">
        {valid ? '✅ Great thinking!' : `${Math.max(0, 5 - text.trim().length)} more characters...`}
      </p>
      <button
        disabled={!valid} onClick={() => onDone(text.trim())}
        className={`w-full rounded-2xl px-6 py-3.5 text-base font-bold transition-all ${
          valid ? 'bg-green-500 text-white shadow-md hover:bg-green-600 active:scale-95'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        {tUI('iExplainedWhy', 'en')} ✅
      </button>
    </div>
  );
}

function StepCard({ emoji, label, onTap }: { emoji: string; label: string; onTap: () => void }) {
  return (
    <button onClick={onTap}
      className="flex items-center gap-3 w-full rounded-2xl border-2 border-blue-200 bg-white px-5 py-4 text-left shadow-sm transition-all duration-200 hover:border-blue-400 hover:shadow-lg hover:-translate-y-1 active:scale-95 active:shadow-none"
    >
      <span className="text-3xl">{emoji}</span>
      <span className="text-base font-semibold pm-text">{label}</span>
    </button>
  );
}

/* ── Main Shell ───────────────────────────────────────────────────────── */

/**
 * Focus Arena Shell — pick a first step, then explain WHY.
 *
 * Flow: challenge (pick) → reasoning (explain why) → feedback → next
 *
 * VALUE FOR CHILD: Learns to think about sequencing / prioritization.
 * VALUE FOR PARENT: Sees which step chosen + reasoning + speed.
 */
export default function FocusArenaShell({ playerName, playerAge, onQuit, onComplete }: GameModuleProps): JSX.Element {
  const lang = 'en';
  const typed = canType(playerAge);
  const [phase, setPhase] = useState<Phase>('intro');
  const [challenges] = useState<ExecChallenge[]>(() => pickChallenges(playerAge));
  const [idx, setIdx] = useState(0);
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [pendingChoice, setPendingChoice] = useState<{ emoji: string; label: string } | null>(null);
  const [skipped, setSkipped] = useState(false);
  const challengeStartRef = useRef(0);
  const reasonStartRef = useRef(0);

  const current = challenges[idx];
  const total = challenges.length;

  const handleStart = useCallback(() => {
    challengeStartRef.current = Date.now();
    setPhase('challenge');
  }, []);

  const handlePickStep = useCallback((step: { emoji: string; label: string }) => {
    setPendingChoice(step);
    reasonStartRef.current = Date.now();
    setPhase('reasoning');
  }, []);

  const handleReasonDone = useCallback((reasoning: string) => {
    if (!pendingChoice) return;
    const decisionMs = reasonStartRef.current - challengeStartRef.current;
    const reasoningMs = Date.now() - reasonStartRef.current;
    setDecisions((prev) => [...prev, {
      label: pendingChoice.label,
      emoji: pendingChoice.emoji,
      reasoning,
      decisionMs,
      reasoningMs,
    }]);
    setPendingChoice(null);
    setSkipped(false);
    setPhase('feedback');
  }, [pendingChoice]);

  const handleSkip = useCallback(() => {
    setPendingChoice(null);
    setSkipped(true);
    setPhase('feedback');
  }, []);

  const handleNext = useCallback(() => {
    const nextIdx = idx + 1;
    if (nextIdx >= total) { setPhase('done'); return; }
    setIdx(nextIdx);
    setPendingChoice(null);
    setSkipped(false);
    challengeStartRef.current = Date.now();
    setPhase('challenge');
  }, [idx, total]);

  /* ── Intro ──────────────────────────────────────────────────────────── */
  if (phase === 'intro') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="text-7xl animate-bounce">🎯</div>
        <h1 className="pm-heading text-3xl font-bold">{tUI('title', lang)}</h1>
        {playerName && <p className="pm-text text-lg font-medium">Hi {playerName}! 👋</p>}
        <p className="pm-text-secondary text-base max-w-xs">{tUI('tagline', lang)}</p>
        <p className="pm-text-secondary text-sm opacity-70">{tUI('challengeNum', lang)} 1–{total}</p>
        <button className="theme-button mt-4 rounded-2xl px-8 py-4 text-lg font-bold" onClick={handleStart}>
          {tUI('startButton', lang)}
        </button>
        <button className="pm-text-secondary mt-2 text-sm underline opacity-60" onClick={onQuit}>← Back</button>
      </div>
    );
  }

  /* ── Challenge (pick a step) ────────────────────────────────────────── */
  if (phase === 'challenge' && current) {
    const steps = current.stepChoices ?? [];
    return (
      <div className="flex h-full flex-col items-center gap-5 overflow-y-auto p-5 text-center">
        <p className="pm-text-secondary text-xs uppercase tracking-widest">
          {tUI('challengeNum', lang)} {idx + 1} {tUI('of', lang)} {total}
        </p>
        <div className="pm-surface-story rounded-2xl p-5 shadow-md max-w-sm w-full">
          <p className="pm-heading text-lg font-semibold leading-snug">{tField(current.prompt, lang)}</p>
        </div>
        <p className="pm-text-secondary text-sm font-medium">{tUI('tapFirstStep', lang)}</p>
        <div className="flex w-full max-w-sm flex-col gap-3">
          {steps.map((step) => (
            <StepCard key={step.label} emoji={step.emoji} label={step.label} onTap={() => handlePickStep(step)} />
          ))}
        </div>
        {steps.length === 0 && (
          <button className="theme-button mt-2 rounded-2xl px-8 py-4 text-lg font-bold"
            onClick={() => handlePickStep({ emoji: '✅', label: 'I decided' })}
          >{tUI('iStartedBtn', lang)}</button>
        )}
        <button className="pm-text-secondary mt-1 text-xs underline opacity-50 hover:opacity-80" onClick={handleSkip}>
          {tUI('skipBtn', lang)} →
        </button>
      </div>
    );
  }

  /* ── Reasoning (explain WHY — the real learning) ────────────────────── */
  if (phase === 'reasoning' && pendingChoice) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="pm-text-secondary text-xs uppercase tracking-widest">You picked:</p>
        <div className="rounded-2xl bg-blue-50 border-2 border-blue-200 px-6 py-3 shadow-sm">
          <span className="text-3xl mr-2">{pendingChoice.emoji}</span>
          <span className="text-lg font-bold pm-heading">{pendingChoice.label}</span>
        </div>
        {typed ? (
          <TypeWhyStep choice={pendingChoice.label} onDone={(text) => handleReasonDone(text)} />
        ) : (
          <SpeakWhyStep choice={pendingChoice.label} onDone={() => handleReasonDone('spoken')} />
        )}
      </div>
    );
  }

  /* ── Feedback ───────────────────────────────────────────────────────── */
  if (phase === 'feedback') {
    const lastDecision = decisions[decisions.length - 1];
    const fbKey = feedbackKey(lastDecision?.decisionMs ?? 99999, skipped);
    const isLast = idx + 1 >= total;
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
        <div className="text-6xl">{skipped ? '🌱' : '⭐'}</div>
        {lastDecision && (
          <div className="rounded-xl bg-blue-50 px-4 py-2 max-w-xs">
            <p className="pm-text text-sm">
              {lastDecision.emoji} <strong>{lastDecision.label}</strong>
              {lastDecision.reasoning !== 'spoken' && (
                <span className="text-xs text-gray-500 block mt-1">&ldquo;{lastDecision.reasoning.slice(0, 60)}&rdquo;</span>
              )}
            </p>
          </div>
        )}
        <p className="pm-heading text-xl font-bold max-w-sm">{tUI(fbKey, lang)}</p>
        {lastDecision && (
          <p className="pm-text-secondary text-xs max-w-xs opacity-70">{tUI('parentNote', lang)}</p>
        )}
        <button className="theme-button mt-2 rounded-2xl px-8 py-4 text-lg font-bold" onClick={handleNext}>
          {isLast ? tUI('allDoneTitle', lang) + ' →' : tUI('nextChallenge', lang) + ' →'}
        </button>
      </div>
    );
  }

  /* ── Done ────────────────────────────────────────────────────────────── */
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
      <div className="text-7xl">🏆</div>
      <h2 className="pm-heading text-2xl font-bold">{tUI('allDoneTitle', lang)}</h2>
      <p className="pm-text text-base max-w-sm">{tUI('allDoneBody', lang)}</p>
      {/* Parent summary */}
      {decisions.length > 0 && (
        <div className="rounded-xl bg-gray-50 border p-3 max-w-xs w-full text-left">
          <p className="text-xs font-bold pm-text-secondary mb-1.5">{tUI('parentNote', lang)}</p>
          {decisions.map((d, i) => (
            <p key={i} className="text-xs pm-text mb-1">
              {i + 1}. {d.emoji} <strong>{d.label}</strong>
              {d.reasoning !== 'spoken' && <span className="text-gray-500"> — &ldquo;{d.reasoning.slice(0, 50)}&rdquo;</span>}
              <span className="text-gray-400 ml-1">({Math.round(d.decisionMs / 1000)}s)</span>
            </p>
          ))}
        </div>
      )}
      <button className="theme-button mt-4 rounded-2xl px-8 py-4 text-lg font-bold" onClick={() => onComplete(1)}>
        {tUI('doneButton', lang)}
      </button>
    </div>
  );
}
