/**
 * DemoKidFlow — Full 7-step DemoKid experience.
 *
 * Flow (from doc/ftue/01_demo_experience.md):
 *   Step 0: Personalise (name + age — zero friction, zero auth)
 *   Step 1: Character Introduction (Bear for <11, human avatar for 11+)
 *   Step 2: Regulation Anchor (mandatory — no questions until done)
 *   Step 3: 3-Question Session (real engine questions, answers saved immediately)
 *   Step 4: Personalised Insight (rule-based, offline)
 *   Step 5: Conversion Moment (profile card + CTA)
 *   Step 6: Local-only continuation (if they choose "Continue exploring")
 *
 * Design rules:
 * - NEVER set ftue_completed flag (demos do NOT complete FTUE)
 * - All answers written to demoKidStore **immediately** on selection
 * - IndexedDB write on every answer — survives browser close
 * - TTS: auto-play for ages 3-7 (TODO Sprint 3: wire ITTSPort)
 *
 * @module components/demo/kid/DemoKidFlow
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RegulationAnchor } from './RegulationAnchor';
import {
  demoKidStore,
  type AgeGroup,
  type DemoQuestionAnswer,
} from '@/services/storage/demoKidStore';
import { FTUE_STORAGE_KEYS } from '@/components/ftue/ftue.constants';
import { browserStorageAdapter } from '@pequemente/shared/infra/BrowserStorageAdapter';
import type { QuestionDelivery } from '@pequemente/pedagogy';
import { buildDemoQuestionAnswer, createDemoKidSessionEngine, getDemoSessionQuestions, readDemoQuestionMetadata } from '@/services/demo/demoSessionEngine';
import { generateDemoInsight, formatInsightForCard } from '@/services/demo/demoInsightEngine';

// ─── Types ────────────────────────────────────────────────────────────────────

type FlowStep =
  | 'personalise'
  | 'character-intro'
  | 'regulation'
  | 'questions'
  | 'insight'
  | 'conversion';

interface DemoKidFlowProps {
  /** Called when the child clicks "Save my progress" (create real account) */
  onConvert: (childName: string, ageGroup: AgeGroup) => void;
  /** Called when the child clicks "Continue exploring" (stay local-only) */
  onContinueLocal: (childName: string, ageGroup: AgeGroup) => void;
}

// ─── Step 0: Personalise ─────────────────────────────────────────────────────

interface PersonaliseStepProps {
  onComplete: (name: string, age: number, ageGroup: AgeGroup) => void;
}

const AGE_TO_GROUP: Record<number, AgeGroup> = {
  3: '3-5', 4: '3-5', 5: '3-5',
  6: '6-7', 7: '6-7',
  8: '8-10', 9: '8-10', 10: '8-10',
  11: '11-13', 12: '11-13', 13: '11-13',
  14: '14-18', 15: '14-18', 16: '14-18', 17: '14-18',
};

function PersonaliseStep({ onComplete }: PersonaliseStepProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState(7);

  const ageGroup = AGE_TO_GROUP[age] ?? '6-7';

  const handleSubmit = () => {
    if (!name.trim()) return;
    onComplete(name.trim(), age, ageGroup);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6 py-8 px-6 max-w-sm mx-auto"
    >
      <div className="text-center">
        <div className="text-5xl mb-3">🌟</div>
        <h1 className="text-2xl font-black text-foreground mb-2">
          Let's start your thinking adventure!
        </h1>
        <p className="text-muted-foreground text-sm">
          No account needed. Everything stays on your device.
        </p>
      </div>

      <div className="w-full flex flex-col gap-4">
        <div>
          <label htmlFor="demo-name" className="block text-sm font-semibold text-foreground mb-1">
            What's your name?
          </label>
          <input
            id="demo-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            placeholder="Your first name"
            maxLength={30}
            className="w-full rounded-xl border-2 border-border bg-background px-4 py-3 text-lg font-medium focus:border-primary focus:outline-none"
            autoFocus
            autoComplete="off"
          />
        </div>

        <div>
          <label htmlFor="demo-age" className="block text-sm font-semibold text-foreground mb-1">
            How old are you? <span className="text-primary font-black">{age}</span>
          </label>
          <input
            id="demo-age"
            type="range"
            min={3}
            max={17}
            value={age}
            onChange={(e) => setAge(Number(e.target.value))}
            className="w-full accent-primary"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>3</span>
            <span>10</span>
            <span>17</span>
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!name.trim()}
        className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-lg disabled:opacity-40 transition-opacity"
      >
        Start thinking! 🚀
      </button>

      <p className="text-xs text-muted-foreground text-center">
        Your data stays on this device for 7 days. No account, no tracking.
      </p>
    </motion.div>
  );
}

// ─── Step 1: Character Introduction ──────────────────────────────────────────

function CharacterIntroStep({
  childName,
  ageGroup,
  onNext,
}: {
  childName: string;
  ageGroup: AgeGroup;
  onNext: () => void;
}) {
  const isYoung = ageGroup === '3-5' || ageGroup === '6-7' || ageGroup === '8-10';
  const character = isYoung ? '🐻' : '🧑';
  const characterName = isYoung ? 'Bear' : 'Alex';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-6 py-8 px-6 max-w-sm mx-auto text-center"
    >
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="text-7xl"
      >
        {character}
      </motion.div>

      <div>
        <p className="text-xl font-black text-foreground mb-2">
          Hi {childName}! I'm {characterName}.
        </p>
        <p className="text-muted-foreground text-base">
          Let's think together! I'll show you some interesting situations, and you'll help decide what to do.
        </p>
        <p className="text-muted-foreground text-sm mt-2">
          There are no wrong answers — only honest ones. ✨
        </p>
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-lg"
      >
        Let's go! 🌟
      </button>
    </motion.div>
  );
}

// ─── Step 3: Question Card ────────────────────────────────────────────────────

function QuestionCard({
  question,
  ageGroup,
  questionNumber,
  totalQuestions,
  onAnswer,
}: {
  question: QuestionDelivery;
  ageGroup: AgeGroup;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: DemoQuestionAnswer) => void;
}) {
  const questionMetadata = readDemoQuestionMetadata(question.content);
  const [selected, setSelected] = useState<string | null>(null);
  const [showReflection, setShowReflection] = useState(false);
  const startTime = useState(() => Date.now())[0];

  const choices = questionMetadata?.choices ?? [];
  const maxChoices = questionMetadata?.maxChoices ?? choices.length;
  const scenario = question.content.scenario as Record<string, unknown>;

  const handleSelect = (choiceId: string) => {
    if (selected) return; // prevent double-tap
    setSelected(choiceId);

    const choice = choices.find((c) => c.id === choiceId);
    if (!choice || !questionMetadata) return;

    const answer = buildDemoQuestionAnswer(
      question.questionId,
      choice,
      questionMetadata.bloomLevel,
      questionMetadata.emotionalProximity,
      Date.now() - startTime,
    );

    // Reflection gate for low-helpfulness choices (child sees consequence)
    if (choice.helpfulness <= 2) {
      setShowReflection(true);
      // Auto-advance after 2s with the answer recorded
      setTimeout(() => {
        onAnswer(answer);
      }, 2500);
    } else {
      setShowReflection(true);
      setTimeout(() => {
        onAnswer(answer);
      }, 1800);
    }
  };

  const selectedChoice = selected ? choices.find((c) => c.id === selected) : null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex flex-col gap-5 py-6 px-4 max-w-sm mx-auto"
    >
      {/* Progress */}
      <div className="flex items-center gap-2">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div
            key={i}
            className={`h-2 rounded-full flex-1 transition-colors ${
              i < questionNumber - 1 ? 'bg-primary' : i === questionNumber - 1 ? 'bg-primary/50' : 'bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Scenario */}
      <div className="bg-muted/50 rounded-2xl p-4">
        <p className="text-sm text-muted-foreground mb-2 font-medium">
          {questionMetadata?.purpose === 'regulation' ? '🧘 Getting ready' :
           questionMetadata?.purpose === 'eq-stranger' ? '💭 Thinking moment' : '🪞 Reflection'}
        </p>
        <p className="text-base text-foreground leading-relaxed">
          {String(scenario.description ?? '')}
        </p>
      </div>

      {/* Prompt */}
      <p className="text-lg font-black text-foreground text-center">
        {questionMetadata?.prompt}
      </p>

      {/* Choices */}
      <AnimatePresence mode="wait">
        {!showReflection ? (
          <motion.div key="choices" className="flex flex-col gap-3">
            {choices.slice(0, maxChoices).map((choice) => (
              <motion.button
                key={choice.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleSelect(choice.id)}
                disabled={!!selected}
                className={`w-full text-left rounded-2xl border-2 px-4 py-3 text-base font-medium transition-all ${
                  selected === choice.id
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-background hover:border-primary/50'
                }`}
              >
                {choice.emoji} {choice.label}
              </motion.button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="reflection"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-primary/10 border border-primary/20 rounded-2xl p-4 text-center"
          >
            <p className="text-sm font-semibold text-foreground mb-1">
              {selectedChoice?.emoji} {selectedChoice?.label}
            </p>
            {selectedChoice && selectedChoice.helpfulness <= 2 && (
              <p className="text-xs text-amber-600 mb-2">
                ⚡ This choice made things more difficult…
              </p>
            )}
            <p className="text-sm text-muted-foreground italic">
              "{questionMetadata?.reflection}"
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Step 4: Insight ─────────────────────────────────────────────────────────

function InsightStep({
  childName,
  ageGroup,
  answers,
  onNext,
}: {
  childName: string;
  ageGroup: AgeGroup;
  answers: DemoQuestionAnswer[];
  onNext: () => void;
}) {
  const pattern = generateDemoInsight(answers, ageGroup);
  const message = formatInsightForCard(childName, pattern, answers);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-6 py-8 px-6 max-w-sm mx-auto text-center"
    >
      <motion.div
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="text-6xl"
      >
        {pattern.emoji}
      </motion.div>

      <div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-2">
          {childName}'s thinking pattern
        </p>
        <h2 className="text-3xl font-black text-primary mb-3">
          {pattern.name}
        </h2>
        <p className="text-base text-foreground leading-relaxed">
          {message}
        </p>
      </div>

      <div className="w-full bg-muted/50 rounded-2xl p-4 text-left">
        <p className="text-xs text-muted-foreground font-medium mb-2">What this means →</p>
        <p className="text-sm text-foreground">{pattern.observation}</p>
      </div>

      <button
        onClick={onNext}
        className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-lg"
      >
        See {childName}'s profile card 🌟
      </button>
    </motion.div>
  );
}

// ─── Step 5: Conversion ───────────────────────────────────────────────────────

function ConversionStep({
  childName,
  ageGroup,
  answers,
  onConvert,
  onContinueLocal,
}: {
  childName: string;
  ageGroup: AgeGroup;
  answers: DemoQuestionAnswer[];
  onConvert: () => void;
  onContinueLocal: () => void;
}) {
  const pattern = generateDemoInsight(answers, ageGroup);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-6 py-8 px-6 max-w-sm mx-auto"
    >
      {/* Profile card */}
      <div className="w-full bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 rounded-3xl p-6 text-center shadow-lg">
        <div className="text-5xl mb-3">{pattern.emoji}</div>
        <p className="text-xs uppercase tracking-widest text-muted-foreground mb-1">
          Thinking Profile
        </p>
        <h2 className="text-2xl font-black text-foreground mb-1">{childName}</h2>
        <p className="text-primary font-bold text-lg mb-3">{pattern.name}</p>
        <div className="flex gap-2 justify-center flex-wrap">
          {answers.map((a, i) => (
            <span
              key={i}
              className="text-xs bg-background/80 rounded-full px-3 py-1 font-medium text-foreground"
            >
              {a.thinkingPattern?.split('+')[0]?.trim() ?? 'Thinker'}
            </span>
          ))}
        </div>
      </div>

      {/* CTAs */}
      <div className="w-full flex flex-col gap-3">
        <button
          onClick={onConvert}
          className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-lg shadow-lg"
        >
          Save {childName}'s thinking history →
        </button>
        <button
          onClick={onContinueLocal}
          className="w-full py-3 rounded-2xl border-2 border-border bg-background font-semibold text-foreground text-base"
        >
          Continue exploring (saved on this device)
        </button>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Saved locally for 7 days. Create an account any time to keep it forever.
      </p>
    </motion.div>
  );
}

// ─── Main DemoKidFlow ─────────────────────────────────────────────────────────

export function DemoKidFlow({ onConvert, onContinueLocal }: DemoKidFlowProps) {
  const [step, setStep] = useState<FlowStep>('personalise');
  const [childName, setChildName] = useState('');
  const [age, setAge] = useState(7);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('6-7');
  const [collectedAnswers, setCollectedAnswers] = useState<DemoQuestionAnswer[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuestionDelivery | null>(null);
  const [demoProfileId, setDemoProfileId] = useState('');
  const engineRef = useRef<ReturnType<typeof createDemoKidSessionEngine> | null>(null);

  // Kick off the demo SessionEngine when we reach the questions step.
  useEffect(() => {
    if (step !== 'questions' || !demoProfileId || engineRef.current) return;

    const engine = createDemoKidSessionEngine(demoProfileId, ageGroup);
    engineRef.current = engine;

    let cancelled = false;

    void (async () => {
      await engine.startSession({
        moduleId: 'demo-kid',
        profileId: demoProfileId,
        age,
        ageGroup,
        language: 'en',
        maxQuestions: getDemoSessionQuestions(ageGroup).length,
      });

      const nextQuestion = await engine.nextQuestion();
      if (!cancelled) {
        setCurrentQuestion(nextQuestion);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [age, ageGroup, demoProfileId, step]);

  const handlePersonalise = useCallback(
    async (name: string, age: number, group: AgeGroup) => {
      setChildName(name);
      setAge(age);
      setAgeGroup(group);

      // Create IndexedDB session immediately — survives browser close
      const session = await demoKidStore.create(name, group);
      setDemoProfileId(session.id);
      await demoKidStore.advanceStep(1);

      // Write name to localStorage as fast-path (Tier 1) — uses port, not direct localStorage
      try {
        const existing = browserStorageAdapter.getItem(FTUE_STORAGE_KEYS.demoMetadata);
        const prev = existing ? (JSON.parse(existing) as Record<string, unknown>) : {};
        browserStorageAdapter.setItem(FTUE_STORAGE_KEYS.demoMetadata,
          JSON.stringify({ ...prev, demoDisplayName: name, ageGroup: group }),
        );
      } catch { /* ignore */ }

      setStep('character-intro');
    },
    [],
  );

  const handleCharacterIntro = useCallback(async () => {
    await demoKidStore.advanceStep(2);
    setStep('regulation');
  }, []);

  const handleRegulationComplete = useCallback(async () => {
    await demoKidStore.advanceStep(3);
    setStep('questions');
  }, []);

  const handleAnswer = useCallback(
    async (answer: DemoQuestionAnswer) => {
      const engine = engineRef.current;
      const question = currentQuestion;
      if (!engine || !question) return;

      const metadata = readDemoQuestionMetadata(question.content);
      if (!metadata) return;

      await engine.submitAnswer({
        questionId: answer.questionId,
        choiceId: answer.choiceId,
        responseTimeMs: answer.timeSpentMs,
        hintsUsed: 0,
        optionsExamined: metadata.choices.length,
        interactionEvents: [],
        answerChanges: 0,
      });

      const updatedAnswers = [...collectedAnswers, answer];
      setCollectedAnswers(updatedAnswers);

      // Write answer to IndexedDB + localStorage immediately on selection
      await demoKidStore.recordAnswer(answer);

      const nextQuestion = await engine.nextQuestion();
      if (nextQuestion) {
        setCurrentQuestion(nextQuestion);
        return;
      }

      // All questions answered
      await demoKidStore.advanceStep(4);
      setStep('insight');
    },
    [collectedAnswers, currentQuestion],
  );

  const handleInsightNext = useCallback(async () => {
    const pattern = generateDemoInsight(collectedAnswers, ageGroup);
    await demoKidStore.setInsight(`${pattern.name} ${pattern.emoji}`);
    await demoKidStore.advanceStep(5);
    setStep('conversion');
  }, [collectedAnswers, ageGroup]);

  const handleConvert = useCallback(async () => {
    await demoKidStore.incrementConversionAttempts();
    onConvert(childName, ageGroup);
  }, [childName, ageGroup, onConvert]);

  const handleContinueLocal = useCallback(async () => {
    await demoKidStore.advanceStep(6);
    onContinueLocal(childName, ageGroup);
  }, [childName, ageGroup, onContinueLocal]);

  return (
    <div className="min-h-screen bg-background">
      <AnimatePresence mode="wait">
        {step === 'personalise' && (
          <motion.div key="personalise">
            <PersonaliseStep onComplete={handlePersonalise} />
          </motion.div>
        )}

        {step === 'character-intro' && (
          <motion.div key="character-intro">
            <CharacterIntroStep
              childName={childName}
              ageGroup={ageGroup}
              onNext={handleCharacterIntro}
            />
          </motion.div>
        )}

        {step === 'regulation' && (
          <motion.div key="regulation">
            <RegulationAnchor
              ageGroup={ageGroup}
              childName={childName}
              onComplete={handleRegulationComplete}
            />
          </motion.div>
        )}

        {step === 'questions' && currentQuestion && (
          <motion.div key={currentQuestion?.questionId ?? 'question'}>
            <QuestionCard
              question={currentQuestion!}
              ageGroup={ageGroup}
              questionNumber={collectedAnswers.length + 1}
              totalQuestions={getDemoSessionQuestions(ageGroup).length}
              onAnswer={handleAnswer}
            />
          </motion.div>
        )}

        {step === 'insight' && (
          <motion.div key="insight">
            <InsightStep
              childName={childName}
              ageGroup={ageGroup}
              answers={collectedAnswers}
              onNext={handleInsightNext}
            />
          </motion.div>
        )}

        {step === 'conversion' && (
          <motion.div key="conversion">
            <ConversionStep
              childName={childName}
              ageGroup={ageGroup}
              answers={collectedAnswers}
              onConvert={handleConvert}
              onContinueLocal={handleContinueLocal}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

