/**
 * Question Set Upload Form — Parent & Teacher Interface
 *
 * A warm, clean form for creating or editing EQ question sets.
 * Follows the exact QuestionSetDefinition structure.
 * Validates per age-band choice limits. NEVER shows "wrong" language.
 *
 * @module dashboard/question-sets
 */

import React, { useState, useCallback } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────

const EQ_SUB_SKILLS = [
  { id: 'EQ_EMOTION_AWARENESS', label: 'Emotion Awareness' },
  { id: 'EQ_SELF_AWARENESS', label: 'Self Awareness' },
  { id: 'EQ_EMOTION_UNDERSTANDING', label: 'Emotion Understanding' },
  { id: 'EQ_SELF_REGULATION', label: 'Self Regulation' },
  { id: 'EQ_EMPATHY', label: 'Empathy' },
  { id: 'EQ_SOCIAL_SKILLS', label: 'Social Skills' },
  { id: 'EQ_CONFLICT_RESOLUTION', label: 'Conflict Resolution' },
  { id: 'EQ_RELATIONSHIPS', label: 'Relationships' },
  { id: 'EQ_ETHICS', label: 'Ethics' },
  { id: 'EQ_RESILIENCE', label: 'Resilience' },
] as const;

const AGE_BANDS = ['3-5', '5-7', '8-10', '11-13', '14-17'] as const;
const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'] as const;

const BLOOM_BY_BAND: Record<string, string[]> = {
  '3-5': ['REMEMBER', 'UNDERSTAND'],
  '5-7': ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-17': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

/** Words that must NEVER appear in any child-facing text. */
const BANNED_WORDS = ['wrong', 'incorrect', 'game over', 'you lose', 'bad choice', 'stupid', 'dumb', 'loser'];

interface ChoiceInput {
  id: string;
  actionEn: string;
  actionHi: string;
  actionEs: string;
  qualityRank: 0 | 1 | 2 | 3;
  outcomeEn: string;
  outcomeHi: string;
  outcomeEs: string;
}

interface ReflectionInput {
  promptEn: string;
  promptHi: string;
  promptEs: string;
  insightEn: string;
  insightHi: string;
  insightEs: string;
}

interface QuestionInput {
  scenarioEn: string;
  scenarioHi: string;
  scenarioEs: string;
  bloomLevel: string;
  competencyId: string;
  choices: ChoiceInput[];
  reflection: ReflectionInput;
}

interface FormData {
  subSkillId: string;
  ageBand: string;
  difficulty: string;
  setIndex: number;
  theme: string;
  cognitiveObjective: string;
  questions: QuestionInput[];
}

interface QuestionSetUploadFormProps {
  readonly onSubmit: (data: FormData) => Promise<void>;
  readonly initialData?: Partial<FormData>;
  readonly isEditing?: boolean;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getMaxChoices(ageBand: string): number {
  return ageBand === '3-5' ? 3 : 4;
}

function createEmptyChoice(index: number): ChoiceInput {
  return {
    id: `c${index + 1}`,
    actionEn: '',
    actionHi: '',
    actionEs: '',
    qualityRank: index as 0 | 1 | 2 | 3,
    outcomeEn: '',
    outcomeHi: '',
    outcomeEs: '',
  };
}

function createEmptyQuestion(ageBand: string): QuestionInput {
  const max = getMaxChoices(ageBand);
  const blooms = BLOOM_BY_BAND[ageBand] || ['REMEMBER'];
  return {
    scenarioEn: '',
    scenarioHi: '',
    scenarioEs: '',
    bloomLevel: blooms[0],
    competencyId: '',
    choices: Array.from({ length: max }, (_, i) => createEmptyChoice(i)),
    reflection: {
      promptEn: '',
      promptHi: '',
      promptEs: '',
      insightEn: '',
      insightHi: '',
      insightEs: '',
    },
  };
}

/** Check all text fields for banned words. */
function findBannedWords(text: string): string[] {
  const lower = text.toLowerCase();
  return BANNED_WORDS.filter(w => lower.includes(w));
}

// ── Component ────────────────────────────────────────────────────────────────

export const QuestionSetUploadForm: React.FC<QuestionSetUploadFormProps> = ({
  onSubmit,
  initialData,
  isEditing = false,
}) => {
  const [formData, setFormData] = useState<FormData>({
    subSkillId: initialData?.subSkillId ?? 'EQ_EMPATHY',
    ageBand: initialData?.ageBand ?? '5-7',
    difficulty: initialData?.difficulty ?? 'easy',
    setIndex: initialData?.setIndex ?? 0,
    theme: initialData?.theme ?? '',
    cognitiveObjective: initialData?.cognitiveObjective ?? '',
    questions: initialData?.questions ?? Array.from({ length: 5 }, () => createEmptyQuestion('5-7')),
  });

  const [submitting, setSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState('');

  const updateField = useCallback(<K extends keyof FormData>(key: K, value: FormData[K]) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setValidationErrors([]);
    setSuccessMessage('');
  }, []);

  const handleAgeBandChange = useCallback((newBand: string) => {
    const max = getMaxChoices(newBand);
    setFormData(prev => ({
      ...prev,
      ageBand: newBand,
      questions: prev.questions.map(q => ({
        ...q,
        choices: Array.from({ length: max }, (_, i) =>
          i < q.choices.length ? q.choices[i] : createEmptyChoice(i),
        ),
      })),
    }));
  }, []);

  const updateQuestion = useCallback((qIndex: number, field: keyof QuestionInput, value: string) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIndex ? { ...q, [field]: value } : q,
      ),
    }));
  }, []);

  const updateChoice = useCallback((qIndex: number, cIndex: number, field: keyof ChoiceInput, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.map((q, qi) =>
        qi === qIndex
          ? {
              ...q,
              choices: q.choices.map((c, ci) =>
                ci === cIndex ? { ...c, [field]: value } : c,
              ),
            }
          : q,
      ),
    }));
  }, []);

  const updateReflection = useCallback((qIndex: number, field: keyof ReflectionInput, value: string) => {
    setFormData(prev => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === qIndex ? { ...q, reflection: { ...q.reflection, [field]: value } } : q,
      ),
    }));
  }, []);

  const validate = useCallback((): string[] => {
    const errors: string[] = [];

    if (!formData.theme.trim()) errors.push('Please give your set a warm, descriptive theme name');
    if (!formData.cognitiveObjective.trim()) errors.push('Please describe what children will learn');

    const allowedBlooms = BLOOM_BY_BAND[formData.ageBand] || [];

    for (let qi = 0; qi < 5; qi++) {
      const q = formData.questions[qi];
      if (!q) {
        errors.push(`Question ${qi + 1} is missing`);
        continue;
      }
      if (!q.scenarioEn.trim()) errors.push(`Question ${qi + 1}: Please write a scenario in English`);

      // Bloom level check
      if (q.bloomLevel && !allowedBlooms.includes(q.bloomLevel)) {
        errors.push(`Question ${qi + 1}: Bloom level '${q.bloomLevel}' is not allowed for age band ${formData.ageBand}`);
      }

      const ranks = q.choices.map(c => c.qualityRank);
      const hasGoodChoice = ranks.includes(0);
      const hasLeastHelpful = ranks.some(r => r >= 2);

      if (!hasGoodChoice) {
        errors.push(`Question ${qi + 1}: Include at least one most-helpful choice (rank 0)`);
      }
      if (!hasLeastHelpful) {
        errors.push(`Question ${qi + 1}: Include different quality levels for learning`);
      }

      for (let ci = 0; ci < q.choices.length; ci++) {
        const c = q.choices[ci];
        if (!c.actionEn.trim()) {
          errors.push(`Question ${qi + 1}, Choice ${ci + 1}: Please write the action in English`);
        }
        // Banned word check on all English text
        const allText = [c.actionEn, c.outcomeEn].join(' ');
        const banned = findBannedWords(allText);
        if (banned.length > 0) {
          errors.push(`Question ${qi + 1}, Choice ${ci + 1}: Contains language not safe for children: "${banned.join(', ')}". Use consequence-based words instead.`);
        }
      }

      // Banned words in scenario
      const scenarioBanned = findBannedWords(q.scenarioEn);
      if (scenarioBanned.length > 0) {
        errors.push(`Question ${qi + 1} scenario: Contains words not safe for children: "${scenarioBanned.join(', ')}"`);
      }

      // Reflection check — required for ages 8+
      const needsReflection = !['3-5'].includes(formData.ageBand);
      if (needsReflection && !q.reflection.promptEn.trim()) {
        errors.push(`Question ${qi + 1}: Reflection prompt is recommended for age band ${formData.ageBand}`);
      }
    }

    return errors;
  }, [formData]);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validate();
    if (errors.length > 0) {
      setValidationErrors(errors);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(formData);
      setSuccessMessage('Your question set was saved! Children will benefit from your care. 🌟');
    } catch (err) {
      setValidationErrors([err instanceof Error ? err.message : 'Something went awry. Please try again.']);
    } finally {
      setSubmitting(false);
    }
  }, [formData, onSubmit, validate]);

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h2 style={{ color: '#2d6a4f', marginBottom: 8 }}>
        {isEditing ? '✏️ Edit Question Set' : '🌱 Create a New Question Set'}
      </h2>
      <p style={{ color: '#555', marginBottom: 24 }}>
        Every set helps children grow their emotional understanding. Thank you for contributing!
      </p>

      {/* ── Success Message ─────────────────────────────────── */}
      {successMessage && (
        <div style={{ background: '#d4edda', padding: 12, borderRadius: 8, marginBottom: 16 }}>
          {successMessage}
        </div>
      )}

      {/* ── Validation Errors ──────────────────────────────── */}
      {validationErrors.length > 0 && (
        <div style={{ background: '#fff3cd', padding: 12, borderRadius: 8, marginBottom: 16 }}>
          <strong>A few things to check:</strong>
          <ul style={{ margin: '8px 0 0 16px' }}>
            {validationErrors.map((err, i) => <li key={i}>{err}</li>)}
          </ul>
        </div>
      )}

      {/* ── Set Metadata ───────────────────────────────────── */}
      <fieldset style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, marginBottom: 16 }}>
        <legend style={{ fontWeight: 600 }}>📋 Set Details</legend>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <label>
            EQ Skill
            <select
              value={formData.subSkillId}
              onChange={e => updateField('subSkillId', e.target.value)}
              style={selectStyle}
            >
              {EQ_SUB_SKILLS.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>

          <label>
            Age Band
            <select value={formData.ageBand} onChange={e => handleAgeBandChange(e.target.value)} style={selectStyle}>
              {AGE_BANDS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>

          <label>
            Difficulty
            <select
              value={formData.difficulty}
              onChange={e => updateField('difficulty', e.target.value)}
              style={selectStyle}
            >
              {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </label>

          <label>
            Set Number (0-5)
            <input
              type="number"
              min={0}
              max={5}
              value={formData.setIndex}
              onChange={e => updateField('setIndex', parseInt(e.target.value) || 0)}
              style={inputStyle}
            />
          </label>
        </div>

        <label>
          Theme (e.g., "Playground Feelings", "Friendship Moments")
          <input
            type="text"
            value={formData.theme}
            onChange={e => updateField('theme', e.target.value)}
            placeholder="Give your set a warm, descriptive name"
            style={{ ...inputStyle, width: '100%' }}
          />
        </label>

        <label style={{ display: 'block', marginTop: 12 }}>
          What will children learn? (Cognitive Objective)
          <textarea
            value={formData.cognitiveObjective}
            onChange={e => updateField('cognitiveObjective', e.target.value)}
            placeholder="e.g., Children will practice recognising emotions in friends and responding with kindness"
            rows={2}
            style={{ ...inputStyle, width: '100%', resize: 'vertical' }}
          />
        </label>
      </fieldset>

      {/* ── 5 Questions ────────────────────────────────────── */}
      {formData.questions.map((q, qi) => (
        <fieldset
          key={qi}
          style={{ border: '1px solid #b8d8be', borderRadius: 8, padding: 16, marginBottom: 16 }}
        >
          <legend style={{ fontWeight: 600, color: '#2d6a4f' }}>
            🌸 Question {qi + 1} of 5
          </legend>

          {/* Bloom + Competency row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
            <label>
              Bloom Level
              <select
                value={q.bloomLevel}
                onChange={e => updateQuestion(qi, 'bloomLevel', e.target.value)}
                style={selectStyle}
              >
                {(BLOOM_BY_BAND[formData.ageBand] || []).map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              Competency Focus (optional)
              <input
                type="text"
                value={q.competencyId}
                onChange={e => updateQuestion(qi, 'competencyId', e.target.value)}
                placeholder="e.g., perspective-taking, emotion-recognition"
                style={inputStyle}
              />
            </label>
          </div>

          <label>
            Scenario (English) *
            <textarea
              value={q.scenarioEn}
              onChange={e => updateQuestion(qi, 'scenarioEn', e.target.value)}
              placeholder="Describe a real-life situation a child might face..."
              rows={3}
              style={{ ...inputStyle, width: '100%' }}
            />
          </label>

          <label style={{ display: 'block', marginTop: 8 }}>
            Scenario (Hindi)
            <textarea
              value={q.scenarioHi}
              onChange={e => updateQuestion(qi, 'scenarioHi', e.target.value)}
              rows={2}
              style={{ ...inputStyle, width: '100%' }}
            />
          </label>

          <label style={{ display: 'block', marginTop: 8 }}>
            Scenario (Spanish)
            <textarea
              value={q.scenarioEs}
              onChange={e => updateQuestion(qi, 'scenarioEs', e.target.value)}
              rows={2}
              style={{ ...inputStyle, width: '100%' }}
            />
          </label>

          {/* ── Choices ─────────────────────────────────────── */}
          <div style={{ marginTop: 12 }}>
            <strong>Choices ({q.choices.length} — each with a different helpfulness level)</strong>
            {q.choices.map((c, ci) => (
              <div
                key={ci}
                style={{
                  background: ci % 2 === 0 ? '#f9fdf9' : '#fff',
                  padding: 12,
                  borderRadius: 6,
                  marginTop: 8,
                  border: '1px solid #e0e0e0',
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600 }}>Choice {ci + 1}</span>
                  <select
                    value={c.qualityRank}
                    onChange={e => updateChoice(qi, ci, 'qualityRank', parseInt(e.target.value))}
                    style={{ ...selectStyle, width: 'auto' }}
                  >
                    <option value={0}>🌟 Most helpful (0)</option>
                    <option value={1}>👍 Helpful (1)</option>
                    <option value={2}>🤔 Less helpful (2)</option>
                    <option value={3}>💭 Needs growth (3)</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={c.actionEn}
                  onChange={e => updateChoice(qi, ci, 'actionEn', e.target.value)}
                  placeholder="What the child does (English) *"
                  style={{ ...inputStyle, width: '100%', marginBottom: 4 }}
                />
                <input
                  type="text"
                  value={c.actionHi}
                  onChange={e => updateChoice(qi, ci, 'actionHi', e.target.value)}
                  placeholder="Hindi translation"
                  style={{ ...inputStyle, width: '100%', marginBottom: 4 }}
                />
                <input
                  type="text"
                  value={c.outcomeEn}
                  onChange={e => updateChoice(qi, ci, 'outcomeEn', e.target.value)}
                  placeholder="What happens next — use consequence language (English)"
                  style={{ ...inputStyle, width: '100%', marginBottom: 4 }}
                />
              </div>
            ))}
          </div>

          {/* ── Reflection Gate ─────────────────────────────── */}
          <div style={{ marginTop: 16, padding: 12, background: '#f3e5f5', borderRadius: 8, border: '1px dashed #ce93d8' }}>
            <strong style={{ color: '#6a1b9a' }}>🪞 Reflection (Growth Moment)</strong>
            <p style={{ fontSize: 12, color: '#666', margin: '4px 0 8px' }}>
              After the child sees the outcome, we ask a gentle question that helps them think deeper.
              {formData.ageBand === '3-5' && ' For ages 3-5, keep it very simple (yes/no or 2-choice).'}
              {formData.ageBand === '5-7' && ' For ages 5-7, use simple language with one warm question.'}
            </p>
            <label>
              Reflection Prompt (English) — "What did you notice about...?"
              <input
                type="text"
                value={q.reflection.promptEn}
                onChange={e => updateReflection(qi, 'promptEn', e.target.value)}
                placeholder="e.g., What did you notice about how your friend felt?"
                style={{ ...inputStyle, width: '100%', marginBottom: 4 }}
              />
            </label>
            <label>
              Reflection Prompt (Hindi)
              <input
                type="text"
                value={q.reflection.promptHi}
                onChange={e => updateReflection(qi, 'promptHi', e.target.value)}
                style={{ ...inputStyle, width: '100%', marginBottom: 4 }}
              />
            </label>
            <label>
              Growth Insight (English) — revealed after reflection
              <input
                type="text"
                value={q.reflection.insightEn}
                onChange={e => updateReflection(qi, 'insightEn', e.target.value)}
                placeholder="e.g., When we listen first, others feel safe to share"
                style={{ ...inputStyle, width: '100%', marginBottom: 4 }}
              />
            </label>
            <label>
              Growth Insight (Hindi)
              <input
                type="text"
                value={q.reflection.insightHi}
                onChange={e => updateReflection(qi, 'insightHi', e.target.value)}
                style={{ ...inputStyle, width: '100%' }}
              />
            </label>
          </div>
        </fieldset>
      ))}

      {/* ── Submit ──────────────────────────────────────────── */}
      <button
        type="submit"
        disabled={submitting}
        style={{
          background: submitting ? '#aaa' : '#2d6a4f',
          color: '#fff',
          border: 'none',
          padding: '12px 32px',
          borderRadius: 8,
          fontSize: 16,
          cursor: submitting ? 'not-allowed' : 'pointer',
          width: '100%',
        }}
      >
        {submitting ? 'Saving your questions...' : isEditing ? '💾 Save Changes' : '🌱 Create Question Set'}
      </button>
    </form>
  );
};

// ── Shared styles ────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: 6,
  border: '1px solid #ccc',
  fontSize: 14,
  fontFamily: 'inherit',
};

const selectStyle: React.CSSProperties = {
  ...inputStyle,
  display: 'block',
  width: '100%',
  marginTop: 4,
};

export default QuestionSetUploadForm;

