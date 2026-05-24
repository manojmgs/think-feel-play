/**
 * ChildFirstSessionFlow
 *
 * Orchestrates the clinically-sequenced first session for a child:
 *   regulation → q2 (stranger + REMEMBER) → q3 → complete
 *
 * Clinical rules enforced:
 *   - Q1 (regulation) ALWAYS runs first — no exceptions
 *   - Q2 ALWAYS uses emotionalProximity: 'stranger' + lowest eligible Bloom
 *   - Q3 is the reflection moment
 *   - NEVER skips any phase
 *   - Session answers written offline-first
 *
 * Sprint K1 — Task 3
 */

import { useState, useCallback, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { RegulationAnchor } from './regulation/RegulationAnchor';
import { submitAnswer } from '@/services/sessionAnswerService';
import { getLowestEligibleBloom } from '@/services/scoring/bloomGatingService';
import { ApiClient } from '@/services/api/ApiClient';
import { useSessionWindow } from '@/hooks/useSessionWindow';
import { SessionPauseScreen } from './SessionPauseScreen';

// ── Types ─────────────────────────────────────────────────────────────────────

type SessionPhase = 'regulation' | 'q2' | 'q3' | 'complete';

export interface SessionSummary {
  sessionId: string;
  childProfileId: string;
  ageBand: string;
  regulationScore: number;
  phasesCompleted: number;
  completedAt: string;
}

/**
 * Minimal child profile shape required by ChildFirstSessionFlow.
 * Compatible with both ChildProfile (shared) and PlayerProfile (local hook).
 */
export interface ChildSessionProfile {
  id: string;
  name: string;
  nickname?: string;
  age?: number;
  /** Age band — e.g. '3-5', '5-7', '8-10', '11-13', '14-17' */
  ageGroup: string;
  preferredLanguage?: string;
  /** Number of completed sessions — used for isFirstSession check */
  sessionCount?: number;
}

export interface ChildFirstSessionFlowProps {
  childProfile: ChildSessionProfile;
  onSessionComplete: (summary: SessionSummary) => void;
}

/** Wrapper that pauses the child flow when the session window ends. */
export function ChildFirstSessionFlow({
  childProfile,
  onSessionComplete,
}: ChildFirstSessionFlowProps) {
  const navigate = useNavigate();
  const [sessionPaused, setSessionPaused] = useState(false);

  const handleLimitReached = useCallback(() => {
    setSessionPaused(true);
  }, []);

  useSessionWindow(handleLimitReached);

  if (sessionPaused) {
    return (
      <SessionPauseScreen
        childName={childProfile.nickname ?? childProfile.name}
        onUpgrade={() => navigate('/billing')}
      />
    );
  }

  return (
    <ChildFirstSessionFlowContent
      childProfile={childProfile}
      onSessionComplete={onSessionComplete}
    />
  );
}

// ── Helper: generate a deterministic-ish session ID (no Math.random for questions) ──

function generateSessionId(): string {
  return `session_first_${Date.now()}_${String(Math.random()).slice(2, 8)}`;
}

// ── Q2 prompt by age band (stranger + emotional concept, not multiple-choice) ──

interface Q2Prompt {
  questionId: string;
  text: string;
  subSkill: string;
}

function getQ2Prompt(ageBand: string): Q2Prompt {
  // Stranger scenario — lowest empathy distance, REMEMBER level
  switch (ageBand) {
    case '3-5':
      return {
        questionId: 'q2_stranger_3_5',
        text: 'Imagine a child you have never met looks sad. What do you notice about their face?',
        subSkill: 'emotion_recognition_stranger',
      };
    case '5-7':
      return {
        questionId: 'q2_stranger_5_7',
        text: 'A child you never saw before is sitting alone at lunch. What might they be feeling?',
        subSkill: 'emotion_recognition_stranger',
      };
    case '8-10':
      return {
        questionId: 'q2_stranger_8_10',
        text: 'You see a student you don\'t know drop all their books in the hallway. What feelings might they be experiencing?',
        subSkill: 'empathy_projection_stranger',
      };
    case '11-13':
      return {
        questionId: 'q2_stranger_11_13',
        text: 'A student you\'ve never spoken to seems left out during group work. What might that feel like from their perspective?',
        subSkill: 'perspective_taking_stranger',
      };
    case '14-17':
      return {
        questionId: 'q2_stranger_14_17',
        text: 'Someone you don\'t know is being publicly criticised. What range of emotions might they be navigating internally?',
        subSkill: 'perspective_taking_complex',
      };
    default:
      return {
        questionId: 'q2_stranger_default',
        text: 'Imagine someone you have never met looks upset. What might they be feeling?',
        subSkill: 'emotion_recognition_stranger',
      };
  }
}

// ── Q3 reflection prompt ───────────────────────────────────────────────────────

function getQ3Prompt(ageBand: string): Q2Prompt {
  switch (ageBand) {
    case '3-5':
      return {
        questionId: 'q3_reflection_3_5',
        text: 'How are you feeling right now?',
        subSkill: 'self_reflection',
      };
    case '5-7':
      return {
        questionId: 'q3_reflection_5_7',
        text: 'What was it like thinking about someone you don\'t know?',
        subSkill: 'self_reflection',
      };
    case '8-10':
      return {
        questionId: 'q3_reflection_8_10',
        text: 'What did you notice about yourself during this session?',
        subSkill: 'metacognition_reflection',
      };
    case '11-13':
      return {
        questionId: 'q3_reflection_11_13',
        text: 'What did this bring up for you? There\'s no right answer — just your honest observation.',
        subSkill: 'honest_reflection',
      };
    case '14-17':
      return {
        questionId: 'q3_reflection_14_17',
        text: 'Reflect on what shifted for you during this session. What do you notice now that you didn\'t notice at the start?',
        subSkill: 'reflective_integration',
      };
    default:
      return {
        questionId: 'q3_reflection_default',
        text: 'How are you feeling now? What did you notice during this session?',
        subSkill: 'self_reflection',
      };
  }
}

// ── Answer input by age band (no A/B/C/D labels — shows consequences) ─────────

interface AnswerOption {
  id: string;
  text: string;
  helpfulnessScore: number;
}

function getAnswerOptions(questionId: string, ageBand: string): AnswerOption[] {
  // Use questionId as salt but options are age-appropriate open-ended
  void questionId;
  if (['3-5', '5-7'].includes(ageBand)) {
    return [
      { id: 'opt_a', text: '😢 Sad', helpfulnessScore: 4 },
      { id: 'opt_b', text: '😠 Upset', helpfulnessScore: 4 },
      { id: 'opt_c', text: '😐 Okay', helpfulnessScore: 3 },
    ];
  }
  if (ageBand === '8-10') {
    return [
      { id: 'opt_a', text: 'Embarrassed or frustrated', helpfulnessScore: 4 },
      { id: 'opt_b', text: 'Sad and wanting help', helpfulnessScore: 4 },
      { id: 'opt_c', text: 'Doesn\'t bother them', helpfulnessScore: 2 },
    ];
  }
  // 11-13, 14-17: open text reflection (score defaulted to 3)
  return [
    { id: 'opt_a', text: 'I noticed something important about them', helpfulnessScore: 4 },
    { id: 'opt_b', text: 'I\'m not sure — I\'d need more context', helpfulnessScore: 3 },
    { id: 'opt_c', text: 'I didn\'t really connect with it', helpfulnessScore: 2 },
  ];
}

// ── Main component ────────────────────────────────────────────────────────────

function ChildFirstSessionFlowContent({
  childProfile,
  onSessionComplete,
}: ChildFirstSessionFlowProps) {
  const [phase, setPhase] = useState<SessionPhase>('regulation');
  const [regulationScore, setRegulationScore] = useState(3);
  const [answeredPhases, setAnsweredPhases] = useState(0);

  // Session ID is stable for the lifecycle of this component
  const sessionId = useRef(generateSessionId()).current;

  const ageBand   = childProfile.ageGroup ?? '8-10';
  const childName = childProfile.nickname ?? childProfile.name;
  const language  = childProfile.preferredLanguage ?? 'en';

  // Q2 config — enforced here: stranger + lowest Bloom (stable reference)
  const q2Config = useMemo(() => ({
    emotionalProximity: 'stranger' as const,
    bloomLevel: getLowestEligibleBloom(ageBand),
    regulationRequired: 1,
  }), [ageBand]);

  const q2Prompt = getQ2Prompt(ageBand);
  const q3Prompt = getQ3Prompt(ageBand);

  // ── Phase handlers ─────────────────────────────────────────────────────

  const handleRegulationComplete = useCallback(
    (score: number) => {
      setRegulationScore(score);
      // Write a regulation phase session answer (counts as phase 1 answer)
      void submitAnswer({
        childProfileId: childProfile.id,
        sessionId,
        questionId: 'regulation_anchor',
        skill: 'emotional_regulation',
        subSkill: 'regulation_anchor',
        competencyId: null,
        bloomLevel: 'REMEMBER',
        emotionalProximity: 'self',
        perspective: 'actor',
        regulationRequired: null,
        choiceId: `regulation_score_${score}`,
        helpfulnessScore: score,
        timeSpentMs: null,
        reflectionGateFired: false,
        reflectionExit: null,
        context: 'free_play',
        source: 'platform',
        classId: null,
        ageBandAtTime: ageBand,
      });
      setAnsweredPhases((p) => p + 1);
      setPhase('q2');
    },
    [childProfile.id, sessionId, ageBand],
  );

  const handleQ2Answer = useCallback(
    (option: AnswerOption) => {
      void submitAnswer({
        childProfileId: childProfile.id,
        sessionId,
        questionId: q2Prompt.questionId,
        skill: 'empathy',
        subSkill: q2Prompt.subSkill,
        competencyId: null,
        bloomLevel: q2Config.bloomLevel,
        emotionalProximity: q2Config.emotionalProximity,
        perspective: 'observer',
        regulationRequired: q2Config.regulationRequired,
        choiceId: option.id,
        helpfulnessScore: option.helpfulnessScore,
        timeSpentMs: null,
        reflectionGateFired: false,
        reflectionExit: null,
        context: 'free_play',
        source: 'platform',
        classId: null,
        ageBandAtTime: ageBand,
      });
      setAnsweredPhases((p) => p + 1);
      setPhase('q3');
    },
    [childProfile.id, sessionId, ageBand, q2Prompt, q2Config],
  );

  const handleQ3Answer = useCallback(
    (option: AnswerOption) => {
      void submitAnswer({
        childProfileId: childProfile.id,
        sessionId,
        questionId: q3Prompt.questionId,
        skill: 'self_awareness',
        subSkill: q3Prompt.subSkill,
        competencyId: null,
        bloomLevel: 'UNDERSTAND',
        emotionalProximity: 'self',
        perspective: 'actor',
        regulationRequired: null,
        choiceId: option.id,
        helpfulnessScore: option.helpfulnessScore,
        timeSpentMs: null,
        reflectionGateFired: true,
        reflectionExit: null,
        context: 'free_play',
        source: 'platform',
        classId: null,
        ageBandAtTime: ageBand,
      });
      setAnsweredPhases((p) => p + 1);

      // Fire session-end asynchronously via ApiClient (includes auth token + proper routing).
      // Child experience continues immediately — this is non-blocking.
      void ApiClient.sessions.end({ sessionId, childProfileId: childProfile.id })
        .catch(() => {/* non-blocking: child experience continues regardless */});

      setPhase('complete');

      const summary: SessionSummary = {
        sessionId,
        childProfileId: childProfile.id,
        ageBand,
        regulationScore,
        phasesCompleted: answeredPhases + 1,
        completedAt: new Date().toISOString(),
      };
      onSessionComplete(summary);
    },
    [childProfile.id, sessionId, ageBand, q3Prompt, regulationScore, answeredPhases, onSessionComplete],
  );

  // ── Render ─────────────────────────────────────────────────────────────

  if (phase === 'regulation') {
    return (
      <RegulationAnchor
        ageBand={ageBand}
        childName={childName}
        language={language}
        onComplete={handleRegulationComplete}
      />
    );
  }

  if (phase === 'q2') {
    const options = getAnswerOptions(q2Prompt.questionId, ageBand);
    return (
      <QuestionScreen
        key="q2"
        questionText={q2Prompt.text}
        options={options}
        ageBand={ageBand}
        language={language}
        onAnswer={handleQ2Answer}
      />
    );
  }

  if (phase === 'q3') {
    const options = getAnswerOptions(q3Prompt.questionId, ageBand);
    return (
      <QuestionScreen
        key="q3"
        questionText={q3Prompt.text}
        options={options}
        ageBand={ageBand}
        language={language}
        onAnswer={handleQ3Answer}
        isReflection
      />
    );
  }

  // 'complete' — caller (ThinkFeelGame) handles transition
  return null;
}

// ── QuestionScreen sub-component ──────────────────────────────────────────────

interface QuestionScreenProps {
  questionText: string;
  options: AnswerOption[];
  ageBand: string;
  language: string;
  onAnswer: (option: AnswerOption) => void;
  isReflection?: boolean;
}

function QuestionScreen({
  questionText,
  options,
  ageBand,
  language,
  onAnswer,
  isReflection = false,
}: QuestionScreenProps) {
  void language; // TTS handled in parent via dedicated hook if needed
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (option: AnswerOption) => {
    if (selected) return; // prevent double-submission
    setSelected(option.id);
    setTimeout(() => onAnswer(option), 300);
  };

  // Minimum tap target: 80x80px for ages 3-7, 56x56px for 8+
  const minSize = ['3-5', '5-7'].includes(ageBand) ? 80 : 56;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-indigo-50 to-white px-6 py-10"
      role="main"
    >
      {isReflection && (
        <p className="text-xs uppercase tracking-widest text-indigo-400 mb-4 font-semibold">
          Reflection moment
        </p>
      )}
      <p className="text-xl md:text-2xl font-semibold text-gray-800 text-center max-w-lg leading-relaxed mb-10">
        {questionText}
      </p>

      {/* Options — no A/B/C/D labels, only consequence descriptions */}
      <div className="flex flex-col gap-4 w-full max-w-md">
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handleSelect(opt)}
            aria-pressed={selected === opt.id}
            aria-label={opt.text}
            className={`text-left px-6 py-4 rounded-2xl border-2 transition-all text-gray-700 font-medium
              ${selected === opt.id
                ? 'border-indigo-500 bg-indigo-100 scale-[1.02]'
                : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow-sm'}
              focus:outline-none focus:ring-4 focus:ring-indigo-200`}
            style={{ minHeight: minSize }}
          >
            {opt.text}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ChildFirstSessionFlow;

