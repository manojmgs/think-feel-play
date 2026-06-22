import { useState, useCallback, useRef, useEffect } from 'react';
import type { GameModuleProps } from '../../_platform/registry/ModuleManifest';
import { tUI } from '../i18n/i18n';
import { tField } from '@pequemente/shared/types/localizedString';
import { getCreativeQuestions } from '../data/index';
import type { CreativePrompt } from '../types/core';

/* ── Helpers ──────────────────────────────────────────────────────────── */

function ageBand(age?: number): string {
  if (!age || age < 6) return '3-5';
  if (age < 8) return '5-7';
  if (age < 11) return '8-10';
  if (age < 14) return '11-13';
  return '14-17';
}

/** Can the child type? MODULE_BIBLE: NEVER text input for ages < 8. */
function canType(age?: number): boolean {
  return (age ?? 4) >= 8;
}

function pickPrompts(age?: number): CreativePrompt[] {
  const band = ageBand(age);
  let pool = getCreativeQuestions({ subSkill: 'CREATE_DIVERGENT', ageBand: band });
  if (pool.length === 0) pool = getCreativeQuestions({ subSkill: 'CREATE_DIVERGENT', ageBand: '3-5' });
  return [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
}

const DEFAULT_CHIPS = [
  { emoji: '💡', label: 'Idea 1' },
  { emoji: '🌟', label: 'Idea 2' },
  { emoji: '🎨', label: 'Idea 3' },
  { emoji: '🔮', label: 'Idea 4' },
  { emoji: '🧠', label: 'Idea 5' },
];

/** One captured idea: what they picked + how they explained it. */
interface CapturedIdea {
  source: 'chip' | 'own';
  label: string;
  emoji: string;
  explanation: string; // text for 8+; 'spoken' for < 8
  thinkTimeMs: number;
}

type FbKey = 'feedbackFluent' | 'feedbackGood' | 'feedbackStarted' | 'feedbackSkip';
function feedbackKey(ideas: CapturedIdea[], min: number, skipped: boolean): FbKey {
  if (skipped && ideas.length === 0) return 'feedbackSkip';
  if (ideas.length >= min + 2) return 'feedbackFluent';
  if (ideas.length >= min) return 'feedbackGood';
  return 'feedbackStarted';
}

type Phase = 'intro' | 'picking' | 'explaining' | 'feedback' | 'done';

/* ── Explain step — the REAL cognitive exercise ─────────────────────── */

/** Ages 3-7: "Tell a grown-up!" with a think-timer countdown. */
function SpeakExplainStep({ onDone }: { onDone: () => void }) {
  const [seconds, setSeconds] = useState(10);
  const [canFinish, setCanFinish] = useState(false);

  useEffect(() => {
    if (seconds <= 0) { setCanFinish(true); return; }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  return (
    <div className="flex flex-col items-center gap-4 animate-fade-in">
      <div className="text-5xl">🗣️</div>
      <p className="pm-heading text-lg font-bold max-w-xs">{tUI('tellGrwnUp', 'en')}</p>
      <p className="pm-text-secondary text-sm">{tUI('tellWhy', 'en')}</p>

      {/* Countdown ring */}
      <div className="relative flex h-20 w-20 items-center justify-center">
        <svg className="absolute h-full w-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" fill="none" stroke="#e5e7eb" strokeWidth="3" />
          <circle
            cx="18" cy="18" r="16" fill="none" stroke="#f59e0b" strokeWidth="3"
            strokeDasharray="100" strokeDashoffset={100 - (seconds / 10) * 100}
            strokeLinecap="round" className="transition-all duration-1000"
          />
        </svg>
        <span className="text-2xl font-black pm-heading">{seconds}</span>
      </div>
      <p className="pm-text-secondary text-xs">{tUI('thinkTimer', 'en')}</p>

      <button
        disabled={!canFinish}
        onClick={onDone}
        className={`rounded-2xl px-8 py-3.5 text-base font-bold transition-all ${
          canFinish
            ? 'bg-green-500 text-white shadow-md hover:bg-green-600 active:scale-95'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        {tUI('iExplained', 'en')} ✅
      </button>
    </div>
  );
}

/** Ages 8+: Text input to actually write their explanation. */
function TypeExplainStep({ onDone }: { onDone: (text: string) => void }) {
  const [text, setText] = useState('');
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const valid = text.trim().length >= 5;
  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-sm animate-fade-in">
      <div className="text-4xl">✍️</div>
      <p className="pm-heading text-lg font-bold">{tUI('tellWhy', 'en')}</p>
      <textarea
        ref={ref}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={tUI('typeIdea', 'en')}
        rows={3}
        className="w-full rounded-xl border-2 border-amber-200 p-3 text-base pm-text focus:border-amber-400 focus:outline-none resize-none"
      />
      <p className="pm-text-secondary text-xs">
        {valid ? '✅ Great!' : `${Math.max(0, 5 - text.trim().length)} more characters...`}
      </p>
      <button
        disabled={!valid}
        onClick={() => onDone(text.trim())}
        className={`w-full rounded-2xl px-6 py-3.5 text-base font-bold transition-all ${
          valid
            ? 'bg-green-500 text-white shadow-md hover:bg-green-600 active:scale-95'
            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
        }`}
      >
        {tUI('iExplained', 'en')} ✅
      </button>
    </div>
  );
}

/* ── Main Shell ───────────────────────────────────────────────────────── */

/**
 * Creative Lab Shell — pick an idea, then EXPLAIN it.
 *
 * Flow per prompt: picking → explaining → (repeat until done) → feedback
 *
 * VALUE FOR CHILD: The thinking happens in the explain step.
 * VALUE FOR PARENT: See which ideas + explanations at the end.
 */
export default function CreativeLabShell({ playerName, playerAge, onQuit, onComplete }: GameModuleProps): JSX.Element {
  const lang = 'en';
  const typed = canType(playerAge);
  const [phase, setPhase] = useState<Phase>('intro');
  const [prompts] = useState<CreativePrompt[]>(() => pickPrompts(playerAge));
  const [idx, setIdx] = useState(0);
  const [ideas, setIdeas] = useState<CapturedIdea[]>([]);
  const [tappedIds, setTappedIds] = useState<Set<number>>(new Set());
  const [pendingChip, setPendingChip] = useState<{ emoji: string; label: string; source: 'chip' | 'own' } | null>(null);
  const [skipped, setSkipped] = useState(false);
  const explainStartRef = useRef(0);

  const current = prompts[idx];
  const total = prompts.length;
  const minIdeas = current?.minIdeas ?? 3;
  const chips = current?.ideaChips ?? DEFAULT_CHIPS;

  const handleStart = useCallback(() => setPhase('picking'), []);

  // Child taps a chip → go to explain phase
  const handlePickChip = useCallback((chipIdx: number, chip: { emoji: string; label: string }) => {
    setTappedIds((prev) => new Set(prev).add(chipIdx));
    setPendingChip({ ...chip, source: 'chip' });
    explainStartRef.current = Date.now();
    setPhase('explaining');
  }, []);

  // Child taps "My own idea!"
  const handleOwnIdea = useCallback(() => {
    setPendingChip({ emoji: '✨', label: 'My own idea', source: 'own' });
    explainStartRef.current = Date.now();
    setPhase('explaining');
  }, []);

  // After explaining
  const handleExplainDone = useCallback((explanation: string) => {
    if (!pendingChip) return;
    const thinkTimeMs = Date.now() - explainStartRef.current;
    setIdeas((prev) => [...prev, {
      source: pendingChip.source,
      label: pendingChip.label,
      emoji: pendingChip.emoji,
      explanation,
      thinkTimeMs,
    }]);
    setPendingChip(null);
    setPhase('picking');
  }, [pendingChip]);

  const handleSkip = useCallback(() => {
    setSkipped(true);
    setPhase('feedback');
  }, []);

  const handleDone = useCallback(() => {
    setSkipped(false);
    setPhase('feedback');
  }, []);

  const advancePrompt = useCallback(() => {
    const nextIdx = idx + 1;
    if (nextIdx >= total) { setPhase('done'); return; }
    setIdx(nextIdx);
    setIdeas([]);
    setTappedIds(new Set());
    setPendingChip(null);
    setSkipped(false);
    setPhase('picking');
  }, [idx, total]);

  /* ── Intro ──────────────────────────────────────────────────────────── */
  if (phase === 'intro') {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="text-7xl animate-bounce">💡</div>
        <h1 className="pm-heading text-3xl font-bold">{tUI('title', lang)}</h1>
        {playerName && <p className="pm-text text-lg font-medium">Hi {playerName}! 👋</p>}
        <p className="pm-text-secondary text-base max-w-xs">{tUI('tagline', lang)}</p>
        <p className="pm-text-secondary text-sm opacity-70">{tUI('pickOrOwn', lang)}</p>
        <button className="theme-button mt-4 rounded-2xl px-8 py-4 text-lg font-bold" onClick={handleStart}>
          {tUI('startButton', lang)}
        </button>
        <button className="pm-text-secondary mt-2 text-sm underline opacity-60" onClick={onQuit}>
          ← {tUI('backBtn', lang)}
        </button>
      </div>
    );
  }

  /* ── Picking ────────────────────────────────────────────────────────── */
  if (phase === 'picking' && current) {
    return (
      <div className="flex h-full flex-col items-center gap-4 overflow-y-auto p-5 text-center">
        <p className="pm-text-secondary text-xs uppercase tracking-widest">
          {tUI('challenge', lang)} {idx + 1} {tUI('challengeOf', lang)} {total}
        </p>
        <div className="pm-surface-story rounded-2xl p-5 shadow-md max-w-sm w-full">
          <p className="pm-heading text-lg font-semibold leading-snug">
            {tField(current.prompt, lang)}
          </p>
        </div>

        {/* Already shared ideas */}
        {ideas.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 max-w-xs">
            {ideas.map((idea, i) => (
              <span key={i} className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-800">
                {idea.emoji} {idea.label} ✓
              </span>
            ))}
          </div>
        )}
        <p className="pm-text-secondary text-xs">{ideas.length} {tUI('ideasSoFar', lang)} {ideas.length < minIdeas ? `• ${tUI('keepGoing', lang)}` : ''}</p>

        <p className="pm-text-secondary text-sm font-medium">{tUI('pickOrOwn', lang)}</p>

        {/* Chips grid */}
        <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
          {chips.map((chip, i) => (
            <button
              key={i}
              disabled={tappedIds.has(i)}
              onClick={() => handlePickChip(i, chip)}
              className={`flex items-center gap-2 rounded-2xl border-2 px-4 py-3 text-left transition-all duration-200 ${
                tappedIds.has(i)
                  ? 'border-green-300 bg-green-50 opacity-50'
                  : 'border-amber-200 bg-white hover:border-amber-400 hover:shadow-md hover:-translate-y-1 active:scale-95'
              }`}
            >
              <span className="text-2xl">{chip.emoji}</span>
              <span className={`text-sm font-medium ${tappedIds.has(i) ? 'line-through text-green-700' : 'pm-text'}`}>{chip.label}</span>
            </button>
          ))}
        </div>

        {/* My own idea button */}
        <button
          onClick={handleOwnIdea}
          className="w-full max-w-sm rounded-2xl border-2 border-dashed border-purple-300 bg-purple-50 px-4 py-3 text-center font-semibold text-purple-700 hover:border-purple-500 hover:bg-purple-100 active:scale-95 transition-all"
        >
          ✨ {tUI('myOwnIdea', lang)}
        </button>

        {/* Actions */}
        <div className="flex flex-col items-center gap-2 mt-1 w-full max-w-sm">
          {ideas.length >= minIdeas && (
            <button
              className="w-full rounded-2xl bg-green-500 px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-green-600 active:scale-95 transition-all"
              onClick={handleDone}
            >
              {tUI('doneBtn', lang)} 🎉
            </button>
          )}
          <button className="pm-text-secondary text-xs underline opacity-50 hover:opacity-80" onClick={handleSkip}>
            {tUI('skipBtn', lang)} →
          </button>
        </div>
      </div>
    );
  }

  /* ── Explaining (the REAL thinking step) ────────────────────────────── */
  if (phase === 'explaining' && pendingChip) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="pm-text-secondary text-xs uppercase tracking-widest">You picked:</p>
        <div className="rounded-2xl bg-amber-50 border-2 border-amber-200 px-6 py-3 shadow-sm">
          <span className="text-3xl mr-2">{pendingChip.emoji}</span>
          <span className="text-lg font-bold pm-heading">{pendingChip.label}</span>
        </div>

        {typed ? (
          <TypeExplainStep onDone={(text) => handleExplainDone(text)} />
        ) : (
          <SpeakExplainStep onDone={() => handleExplainDone('spoken')} />
        )}
      </div>
    );
  }

  /* ── Feedback ───────────────────────────────────────────────────────── */
  if (phase === 'feedback') {
    const fbKey = feedbackKey(ideas, minIdeas, skipped);
    const isLast = idx + 1 >= total;
    return (
      <div className="flex h-full flex-col items-center justify-center gap-5 p-8 text-center">
        <div className="text-6xl">{skipped && ideas.length === 0 ? '🌱' : '⭐'}</div>
        {ideas.length > 0 && (
          <div className="flex flex-col gap-1.5 items-center max-w-xs">
            {ideas.map((idea, i) => (
              <span key={i} className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-sm">
                {idea.emoji} <strong>{idea.label}</strong>
                {idea.explanation !== 'spoken' && <span className="text-xs text-gray-500 ml-1">— {idea.explanation.slice(0, 40)}</span>}
              </span>
            ))}
          </div>
        )}
        <p className="pm-heading text-xl font-bold max-w-sm">{tUI(fbKey, lang)}</p>
        {ideas.length > 0 && (
          <p className="pm-text-secondary text-xs max-w-xs opacity-70">{tUI('parentNote', lang)}</p>
        )}
        <button className="theme-button mt-2 rounded-2xl px-8 py-4 text-lg font-bold" onClick={advancePrompt}>
          {isLast ? tUI('allDoneTitle', lang) + ' →' : tUI('next', lang) + ' →'}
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
      <button className="theme-button mt-4 rounded-2xl px-8 py-4 text-lg font-bold" onClick={() => onComplete(1)}>
        {tUI('doneBtn', lang)}
      </button>
    </div>
  );
}
