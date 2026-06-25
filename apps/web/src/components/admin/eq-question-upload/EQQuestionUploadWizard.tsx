/**
 * EQQuestionUploadWizard — 5-step guided form for creating EQ ConsequenceQuestions.
 *
 * Steps:
 *  1. Metadata  — subSkill, ageBand, bloomLevel, difficulty, competencyId
 *  2. Scenario  — setup, character, emotion + AI Prompt Helper
 *  3. Challenge + Choices — challenge text, 2–5 consequence choices
 *  4. Reflection — prompt + insightToReveal (required for 8+)
 *  5. Preview + Submit — pre-ship checklist, save as draft or submit
 *
 * Schema validated by packages/shared/src/schemas/eqUploadSchema.ts
 * Child progress tables (question_history, game_sessions, band_progress) are NEVER written.
 *
 * @module admin/eq-question-upload
 */

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/contexts/useAuth';
import { toast } from 'sonner';
import { ChevronLeft, ChevronRight, Save, Send, AlertCircle } from 'lucide-react';
import { SubSkillSelector } from './SubSkillSelector';
import { BloomLevelSelector } from './BloomLevelSelector';
import { LocalizedStringField } from './LocalizedStringField';
import { ConsequenceChoiceBuilder, type ChoiceDraft } from './ConsequenceChoiceBuilder';
import { ReflectionFieldGroup, type ReflectionDraft } from './ReflectionFieldGroup';
import { AIPromptHelper } from './AIPromptHelper';
import { EQQuestionPreview } from './EQQuestionPreview';
import type { BloomLevel } from '@pequemente/shared/types/bloom';
import type { AgeBand, EQSubSkill, DifficultyLevel } from '@pequemente/shared/schemas/eqUploadSchema';
import { validateEQUpload, REFLECTION_REQUIRED_BANDS } from '@pequemente/shared/schemas/eqUploadSchema';
import type { EmotionType } from '@pequemente/shared/types/consequence';
import type { LocalizedString } from '@pequemente/shared/types/localizedString';

// ─── Type definitions ─────────────────────────────────────────────────────────

export interface WizardState {
  metadata: {
    subSkill: EQSubSkill | '';
    ageBand: AgeBand | '';
    bloomLevel: BloomLevel | '';
    difficulty: DifficultyLevel | '';
    competencyId: string;
  };
  scenario: {
    setup: Partial<LocalizedString>;
    character: string;
    emotion: EmotionType | '';
    otherCharacters: string;
  };
  challenge: Partial<LocalizedString>;
  choices: ChoiceDraft[];
  reflection: ReflectionDraft;
}

const EMOTION_OPTIONS: EmotionType[] = [
  'happy', 'sad', 'angry', 'surprised', 'calm', 'frustrated',
  'relieved', 'worried', 'proud', 'confused',
];

const STEPS = ['Metadata', 'Scenario', 'Choices', 'Reflection', 'Preview & Submit'] as const;

function initialState(): WizardState {
  return {
    metadata: { subSkill: '', ageBand: '', bloomLevel: '', difficulty: '', competencyId: '' },
    scenario: { setup: {}, character: '', emotion: '', otherCharacters: '' },
    challenge: {},
    choices: [
      { id: 'a', action: {}, consequence: { immediate: {}, characterReaction: '', situationChange: '' }, thinkingPattern: '', helpfulness: null, qualityRank: null, emoji: '' },
      { id: 'b', action: {}, consequence: { immediate: {}, characterReaction: '', situationChange: '' }, thinkingPattern: '', helpfulness: null, qualityRank: null, emoji: '' },
    ],
    reflection: { prompt: {}, insightToReveal: {} },
  };
}

function buildPayload(
  state: WizardState,
  creatorId: string,
  isDraft: boolean,
  creatorType: 'teacher' | 'parent' | 'admin' = 'teacher',
) {
  const { metadata, scenario, challenge, choices, reflection } = state;
  const questionId = `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  return {
    ageBand: metadata.ageBand,
    subSkill: metadata.subSkill,
    bloomLevel: metadata.bloomLevel,
    competencyId: metadata.competencyId || `${metadata.subSkill}.DEFAULT`,
    difficulty: metadata.difficulty,
    saveAsDraft: isDraft,
    questionData: {
      id: questionId,
      scenario: {
        setup: scenario.setup,
        character: scenario.character,
        emotion: scenario.emotion || 'calm',
        otherCharacters: scenario.otherCharacters
          ? scenario.otherCharacters.split(',').map(s => s.trim()).filter(Boolean)
          : [],
      },
      challenge,
      choices: choices.map(c => ({
        id: c.id,
        action: c.action,
        consequence: {
          immediate: c.consequence.immediate,
          characterReaction: c.consequence.characterReaction || 'calm',
          situationChange: c.consequence.situationChange || 'stays-same',
          ...(c.consequence.longTermHint?.en ? { longTermHint: c.consequence.longTermHint } : {}),
        },
        thinkingPattern: c.thinkingPattern,
        helpfulness: c.helpfulness ?? 3,
        qualityRank: c.qualityRank ?? 1,
        ...(c.emoji ? { emoji: c.emoji } : {}),
      })),
      ...(reflection.prompt.en ? {
        reflection: {
          prompt: reflection.prompt,
          insightToReveal: reflection.insightToReveal,
        },
      } : {}),
      skill: metadata.subSkill?.toLowerCase().replace('eq_', '') || 'empathy',
      ageGroup: metadata.ageBand,
      difficulty: metadata.difficulty,
      mainSkill: 'EQ' as const,
      subSkill: metadata.subSkill,
      source: creatorType,
      creatorId,
    },
  };
}

// ─── Step 1: Metadata ─────────────────────────────────────────────────────────

function StepMetadata({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState['metadata']>) => void;
}) {
  const { metadata } = state;

  const suggestCompetencyId = useCallback(() => {
    if (metadata.subSkill && !metadata.competencyId) {
      onChange({ competencyId: `${metadata.subSkill}.CORE` });
    }
  }, [metadata.subSkill, metadata.competencyId, onChange]);

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-700 space-y-1">
        <p className="font-semibold">👩‍🏫 Step 1 of 5: Question Metadata</p>
        <p>Choose what EQ skill this question targets and at what cognitive depth. These fields control how the adaptive engine serves this question.</p>
      </div>

      <SubSkillSelector
        value={metadata.subSkill}
        onChange={(v) => { onChange({ subSkill: v }); suggestCompetencyId(); }}
      />

      <div>
        <Label className="text-sm font-semibold">
          Age Band <span className="text-destructive">*</span>
        </Label>
        <Select
          value={metadata.ageBand}
          onValueChange={(v) => onChange({ ageBand: v as AgeBand, bloomLevel: '' })}
        >
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select age band…" />
          </SelectTrigger>
          <SelectContent>
            {(['3-5', '6-7', '8-10', '11-13', '14-18'] as AgeBand[]).map(band => (
              <SelectItem key={band} value={band}>Ages {band}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground mt-1">
          This determines the max choices, allowed Bloom levels, and whether reflection is required.
        </p>
      </div>

      <BloomLevelSelector
        ageBand={metadata.ageBand}
        value={metadata.bloomLevel}
        onChange={(v) => onChange({ bloomLevel: v })}
      />

      <div>
        <Label className="text-sm font-semibold">
          Difficulty <span className="text-destructive">*</span>
        </Label>
        <Select
          value={metadata.difficulty}
          onValueChange={(v) => onChange({ difficulty: v as DifficultyLevel })}
        >
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select difficulty…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="easy">🟢 Easy — familiar situations</SelectItem>
            <SelectItem value="medium">🟡 Medium — some nuance</SelectItem>
            <SelectItem value="hard">🔴 Hard — complex social dynamics</SelectItem>
            <SelectItem value="expert">⚡ Expert — multi-variable dilemmas (14+)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label className="text-sm font-semibold">
          Competency ID
        </Label>
        <Input
          value={metadata.competencyId}
          onChange={(e) => onChange({ competencyId: e.target.value })}
          placeholder={metadata.subSkill ? `${metadata.subSkill}.EMOTION_RECOGNITION` : 'EQ_EMPATHY.EMOTION_RECOGNITION'}
          className="mt-1.5 font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Format: <code className="bg-muted px-1 rounded">{'{'}SUBSKILL_ID{'}'}.{'{'}COMPETENCY_NAME_UPPER_SNAKE{'}'}</code>.
          Must start with the selected sub-skill prefix.
        </p>
      </div>
    </div>
  );
}

// ─── Step 2: Scenario ─────────────────────────────────────────────────────────

function StepScenario({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (patch: Partial<WizardState['scenario']>) => void;
  onChallengeChange: (v: Partial<LocalizedString>) => void;
}) {
  const { scenario, metadata } = state;

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-700 space-y-1">
        <p className="font-semibold">📖 Step 2 of 5: Scenario</p>
        <p>Set the stage with a relatable everyday situation. Avoid fantasy or impossible scenarios. The character must face a real emotional challenge.</p>
      </div>

      <AIPromptHelper
        ageBand={metadata.ageBand}
        subSkill={metadata.subSkill}
        bloomLevel={metadata.bloomLevel}
        difficulty={metadata.difficulty}
      />

      <LocalizedStringField
        label="Scenario Setup"
        value={scenario.setup}
        onChange={(v) => onChange({ setup: v })}
        rows={4}
        required
        hint='Describe the situation in 2-3 sentences. Present tense. e.g. "Max is playing with his toy car…"'
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label className="text-sm font-semibold">
            Main Character Name <span className="text-destructive">*</span>
          </Label>
          <Input
            value={scenario.character}
            onChange={(e) => onChange({ character: e.target.value })}
            placeholder="e.g. Maya, Alex, Priya"
            className="mt-1.5"
          />
          <p className="text-xs text-muted-foreground mt-1">Use gender-neutral names when possible.</p>
        </div>

        <div>
          <Label className="text-sm font-semibold">
            Initial Emotion <span className="text-destructive">*</span>
          </Label>
          <Select
            value={scenario.emotion}
            onValueChange={(v) => onChange({ emotion: v as EmotionType })}
          >
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="How does character feel?" />
            </SelectTrigger>
            <SelectContent>
              {EMOTION_OPTIONS.map(e => (
                <SelectItem key={e} value={e}>{e}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label className="text-sm font-semibold">Other Characters (optional)</Label>
        <Input
          value={scenario.otherCharacters}
          onChange={(e) => onChange({ otherCharacters: e.target.value })}
          placeholder="e.g. Leo, Teacher Maria (comma-separated)"
          className="mt-1.5"
        />
      </div>
    </div>
  );
}

// ─── Step 3: Challenge + Choices ─────────────────────────────────────────────

function StepChoices({
  state,
  onChallengeChange,
  onChoicesChange,
}: {
  state: WizardState;
  onChallengeChange: (v: Partial<LocalizedString>) => void;
  onChoicesChange: (choices: ChoiceDraft[]) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700 space-y-1">
        <p className="font-semibold">🤔 Step 3 of 5: Challenge & Choices</p>
        <p>Write the decision point and 2–{state.metadata.ageBand ? 4 : 5} consequence choices. Each choice shows what happens, not what's "right".</p>
      </div>

      <LocalizedStringField
        label="Challenge / Decision Point"
        value={state.challenge}
        onChange={onChallengeChange}
        rows={2}
        required
        hint='End with "What does [character] do?" to frame it as a decision.'
      />

      <ConsequenceChoiceBuilder
        ageBand={state.metadata.ageBand}
        choices={state.choices}
        onChange={onChoicesChange}
      />
    </div>
  );
}

// ─── Step 4: Reflection ───────────────────────────────────────────────────────

function StepReflection({
  state,
  onChange,
}: {
  state: WizardState;
  onChange: (v: ReflectionDraft) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-sm text-indigo-700">
        <p className="font-semibold">🪞 Step 4 of 5: Reflection</p>
        <p>The reflection guides metacognition — it never evaluates the child's choice. It surfaces the universal principle behind the consequences.</p>
      </div>
      <ReflectionFieldGroup
        ageBand={state.metadata.ageBand}
        value={state.reflection}
        onChange={onChange}
      />
    </div>
  );
}

// ─── Main Wizard ──────────────────────────────────────────────────────────────

interface EQQuestionUploadWizardProps {
  /** Called after successful submission */
  onSuccess?: (questionId: string) => void;
  /** Override default creator role */
  creatorType?: 'teacher' | 'parent' | 'admin';
  /** If set, the ageBand is locked to this value (parent persona) */
  lockedAgeBand?: AgeBand;
}

export function EQQuestionUploadWizard({
  onSuccess,
  creatorType,
  lockedAgeBand,
}: EQQuestionUploadWizardProps) {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<WizardState>(() => {
    const s = initialState();
    if (lockedAgeBand) s.metadata.ageBand = lockedAgeBand;
    return s;
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [previewLang, setPreviewLang] = useState<'en' | 'hi' | 'es'>('en');
  const { user } = useAuth();

  const patchMetadata = useCallback(
    (patch: Partial<WizardState['metadata']>) =>
      setState(s => ({ ...s, metadata: { ...s.metadata, ...patch } })),
    [],
  );

  const patchScenario = useCallback(
    (patch: Partial<WizardState['scenario']>) =>
      setState(s => ({ ...s, scenario: { ...s.scenario, ...patch } })),
    [],
  );

  const patchChallenge = useCallback(
    (v: Partial<LocalizedString>) => setState(s => ({ ...s, challenge: v })),
    [],
  );

  const patchChoices = useCallback(
    (choices: ChoiceDraft[]) => setState(s => ({ ...s, choices })),
    [],
  );

  const patchReflection = useCallback(
    (v: ReflectionDraft) => setState(s => ({ ...s, reflection: v })),
    [],
  );

  const validateMetadataStep = (): string[] => {
    const errs: string[] = [];
    const { metadata } = state;
    if (!metadata.subSkill) errs.push('Select an EQ sub-skill.');
    if (!metadata.ageBand) errs.push('Select an age band.');
    if (!metadata.bloomLevel) errs.push('Select a Bloom level.');
    if (!metadata.difficulty) errs.push('Select a difficulty.');
    return errs;
  };

  const validateScenarioStep = (): string[] => {
    const errs: string[] = [];
    const { scenario } = state;
    if (!scenario.setup.en?.trim()) errs.push('Scenario setup (English) is required.');
    if (!scenario.setup.hi?.trim()) errs.push('Scenario setup (Hindi) is required.');
    if (!scenario.setup.es?.trim()) errs.push('Scenario setup (Spanish) is required.');
    if (!scenario.character.trim()) errs.push('Character name is required.');
    if (!scenario.emotion) errs.push('Initial emotion is required.');
    return errs;
  };

  const validateChoiceEntry = (c: ChoiceDraft, i: number): string[] => {
    const errs: string[] = [];
    if (!c.action.en?.trim()) errs.push(`Choice ${i + 1}: action (English) required.`);
    if (!c.action.hi?.trim()) errs.push(`Choice ${i + 1}: action (Hindi) required.`);
    if (!c.action.es?.trim()) errs.push(`Choice ${i + 1}: action (Spanish) required.`);
    if (!c.consequence.immediate.en?.trim()) errs.push(`Choice ${i + 1}: immediate consequence (English) required.`);
    if (!c.consequence.immediate.hi?.trim()) errs.push(`Choice ${i + 1}: immediate consequence (Hindi) required.`);
    if (!c.consequence.immediate.es?.trim()) errs.push(`Choice ${i + 1}: immediate consequence (Spanish) required.`);
    if (!c.consequence.characterReaction) errs.push(`Choice ${i + 1}: character reaction required.`);
    if (!c.consequence.situationChange) errs.push(`Choice ${i + 1}: situation change required.`);
    if (!c.thinkingPattern.trim()) errs.push(`Choice ${i + 1}: thinking pattern required.`);
    if (c.helpfulness === null) errs.push(`Choice ${i + 1}: helpfulness (1-5) required.`);
    if (c.qualityRank === null) errs.push(`Choice ${i + 1}: quality rank (0-3) required.`);
    return errs;
  };

  const validateChoicesStep = (): string[] => {
    const errs: string[] = [];
    const { challenge, choices } = state;
    if (!challenge.en?.trim()) errs.push('Challenge text (English) is required.');
    if (!challenge.hi?.trim()) errs.push('Challenge text (Hindi) is required.');
    if (!challenge.es?.trim()) errs.push('Challenge text (Spanish) is required.');
    if (choices.length < 2) errs.push('At least 2 choices required.');
    choices.forEach((c, i) => errs.push(...validateChoiceEntry(c, i)));
    return errs;
  };

  const validateReflectionStep = (): string[] => {
    const errs: string[] = [];
    const { metadata, reflection } = state;
    const needsReflection = metadata.ageBand && REFLECTION_REQUIRED_BANDS.includes(metadata.ageBand as AgeBand);
    if (!needsReflection) return errs;
    if (!reflection.prompt.en?.trim()) errs.push('Reflection prompt (English) required for age 8+.');
    if (!reflection.prompt.hi?.trim()) errs.push('Reflection prompt (Hindi) required for age 8+.');
    if (!reflection.prompt.es?.trim()) errs.push('Reflection prompt (Spanish) required for age 8+.');
    if (!reflection.insightToReveal.en?.trim()) errs.push('Insight to reveal (English) required for age 8+.');
    if (!reflection.insightToReveal.hi?.trim()) errs.push('Insight to reveal (Hindi) required for age 8+.');
    if (!reflection.insightToReveal.es?.trim()) errs.push('Insight to reveal (Spanish) required for age 8+.');
    return errs;
  };

  const validateStep = (): string[] => {
    if (step === 0) return validateMetadataStep();
    if (step === 1) return validateScenarioStep();
    if (step === 2) return validateChoicesStep();
    if (step === 3) return validateReflectionStep();
    return [];
  };

  const handleNext = () => {
    const errs = validateStep();
    if (errs.length > 0) {
      setErrors(errs);
      return;
    }
    setErrors([]);
    setStep(s => Math.min(s + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setErrors([]);
    setStep(s => Math.max(s - 1, 0));
  };

  const handleSubmit = async (isDraft: boolean) => {
    const effectiveCreatorType = creatorType ?? 'teacher';
    const payload = buildPayload(state, user.id, isDraft, effectiveCreatorType);

    // Client-side schema validation
    const validation = validateEQUpload(payload);
    if (!validation.success) {
      const result = validation as { success: false; errors: { errors: { path: (string | number)[]; message: string }[] } };
      const zodErrors = result.errors.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      setErrors(zodErrors);
      return;
    }

    setSubmitting(true);
    try {
      /* eslint-disable @typescript-eslint/no-unsafe-member-access */
      const authClient = (window as Window & { __authClient?: { currentUser?: { getIdToken: () => Promise<string> } } }).__authClient;
      const token = await authClient?.currentUser?.getIdToken();
      /* eslint-enable @typescript-eslint/no-unsafe-member-access */
      const res = await fetch('/api/eq-questions?route=create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({ message: 'Unknown error' })) as { message?: string };
        throw new Error(errBody.message ?? `HTTP ${res.status}`);
      }

      const created = await res.json() as { id?: string | number; autoReview?: { approved?: boolean } };

      if (isDraft) {
        toast.success('💾 Saved as draft — you can continue editing before submitting.');
      } else if (created.autoReview?.approved) {
        toast.success('✅ Auto-approved and live! Your question will appear in the next session.', {
          description: 'Smart Engine validated all fields — no admin review needed.',
          duration: 5000,
        });
      } else {
        toast.info('⏳ Submitted for admin review', {
          description: 'Your question will be live once an admin approves it.',
          duration: 5000,
        });
      }

      onSuccess?.(created.id?.toString() ?? '');

      // Reset wizard
      setState(initialState());
      setStep(0);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      toast.error(`Failed to save: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Stepper header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          {STEPS.map((s, i) => (
            <div
              key={s}
              className={`flex items-center gap-1 cursor-pointer ${i === step ? 'text-primary font-semibold' : i < step ? 'text-emerald-600' : ''}`}
              onClick={() => i < step && setStep(i)}
            >
              <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center font-bold
                ${i === step ? 'bg-primary text-primary-foreground' : i < step ? 'bg-emerald-500 text-white' : 'bg-muted text-muted-foreground'}`}>
                {i < step ? '✓' : i + 1}
              </span>
              <span className="hidden sm:inline">{s}</span>
            </div>
          ))}
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Validation errors */}
      {errors.length > 0 && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 space-y-1">
          <div className="flex items-center gap-2 text-destructive font-semibold text-sm">
            <AlertCircle className="w-4 h-4" />
            Please fix the following before continuing:
          </div>
          <ul className="list-disc list-inside text-xs text-destructive space-y-0.5">
            {errors.map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        </div>
      )}

      {/* Step content */}
      <div className="game-card p-6">
        {step === 0 && <StepMetadata state={state} onChange={patchMetadata} />}
        {step === 1 && <StepScenario state={state} onChange={patchScenario} onChallengeChange={patchChallenge} />}
        {step === 2 && <StepChoices state={state} onChallengeChange={patchChallenge} onChoicesChange={patchChoices} />}
        {step === 3 && <StepReflection state={state} onChange={patchReflection} />}
        {step === 4 && (
          <div className="space-y-4">
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-700">
              <p className="font-semibold">✅ Step 5 of 5: Preview & Submit</p>
              <p>Review how your question will appear in the game. Check all three languages before submitting.</p>
            </div>
            <div className="flex gap-2">
              {(['en', 'hi', 'es'] as const).map(l => (
                <Button
                  key={l}
                  type="button"
                  size="sm"
                  variant={previewLang === l ? 'default' : 'outline'}
                  onClick={() => setPreviewLang(l)}
                  className="uppercase"
                >
                  {l}
                </Button>
              ))}
            </div>
            <EQQuestionPreview state={state} lang={previewLang} />
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
          disabled={step === 0 || submitting}
          className="gap-1 w-full sm:w-auto"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>

        <div className="flex flex-col gap-2 sm:flex-row">
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={handleNext} disabled={submitting} className="gap-1 w-full sm:w-auto">
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSubmit(true)}
                disabled={submitting}
                className="gap-1 w-full sm:w-auto"
              >
                <Save className="w-4 h-4" /> Save as Draft
              </Button>
              <Button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={submitting}
                className="gap-1 w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <Send className="w-4 h-4" />
                {creatorType === 'admin' ? 'Publish Now' : 'Submit for Review'}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

