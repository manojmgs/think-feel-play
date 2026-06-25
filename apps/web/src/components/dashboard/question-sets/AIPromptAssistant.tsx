/**
 * AI Prompt Assistant — Generates ready-to-paste AI prompts for EQ question creation.
 *
 * UX Goals:
 *   - Teacher: copy-paste to ChatGPT/Claude and get validated output back
 *   - Parent: guided mode with simpler language
 *   - Never shows raw technical jargon to parents
 *   - Includes child psychology guardrails in every prompt
 *
 * @module dashboard/question-sets
 */

import React, { useState, useCallback, useMemo } from 'react';
import type { UserRole } from './EQSetDashboard';

// ── Types ────────────────────────────────────────────────────────────────────

const EQ_SUB_SKILLS_META = [
  { id: 'EQ_EMOTION_AWARENESS', label: 'Emotion Awareness', description: 'Recognising and naming feelings in self and others', competencies: ['feeling-naming', 'body-signal-reading', 'emotion-vocabulary'] },
  { id: 'EQ_SELF_AWARENESS', label: 'Self Awareness', description: 'Understanding your own emotions, strengths, and areas of growth', competencies: ['self-reflection', 'strength-recognition', 'growth-mindset'] },
  { id: 'EQ_EMOTION_UNDERSTANDING', label: 'Emotion Understanding', description: 'Understanding why feelings happen and what causes them', competencies: ['cause-effect', 'perspective-analysis', 'emotional-prediction'] },
  { id: 'EQ_SELF_REGULATION', label: 'Self Regulation', description: 'Managing strong feelings constructively', competencies: ['calming-strategies', 'impulse-control', 'delayed-gratification'] },
  { id: 'EQ_EMPATHY', label: 'Empathy', description: 'Recognising and sharing others\' feelings — stepping into their shoes', competencies: ['emotion-recognition', 'perspective-taking', 'compassionate-response'] },
  { id: 'EQ_SOCIAL_SKILLS', label: 'Social Skills', description: 'Working well with others — sharing, cooperating, communicating', competencies: ['turn-taking', 'cooperation', 'assertiveness'] },
  { id: 'EQ_CONFLICT_RESOLUTION', label: 'Conflict Resolution', description: 'Resolving disagreements constructively', competencies: ['mediation', 'compromise', 'repair'] },
  { id: 'EQ_RELATIONSHIPS', label: 'Relationships', description: 'Building and maintaining healthy connections', competencies: ['trust-building', 'friendship-skills', 'boundary-setting'] },
  { id: 'EQ_ETHICS', label: 'Ethics', description: 'Understanding fairness, honesty, and doing what\'s right', competencies: ['fairness', 'honesty', 'responsibility'] },
  { id: 'EQ_RESILIENCE', label: 'Resilience', description: 'Bouncing back from setbacks with a growth mindset', competencies: ['perseverance', 'help-seeking', 'adaptive-thinking'] },
] as const;

const AGE_BANDS = ['3-5', '6-7', '8-10', '11-13', '14-18'] as const;

const BLOOM_BY_BAND: Record<string, string[]> = {
  '3-5': ['REMEMBER', 'UNDERSTAND'],
  '6-7': ['REMEMBER', 'UNDERSTAND', 'APPLY'],
  '8-10': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE'],
  '11-13': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE'],
  '14-18': ['REMEMBER', 'UNDERSTAND', 'APPLY', 'ANALYZE', 'EVALUATE', 'CREATE'],
};

const CHARACTER_RULES: Record<string, string> = {
  '3-5': 'Use animal characters: Benny Bear, Sofia Squirrel, Milo Mouse, Priya Parrot, Omar Otter. Spread ≥3 species across 5 questions.',
  '6-7': 'Named human children: Ravi, Ananya, Sofia, Mateo, Liam, Emma, Mei, Amara, Kofi, Noor, Layla. Use ≥3 cultural pools per set.',
  '8-10': 'Same diversity pools as 5-7 but older contexts (tweens, not young children). Maya, Aarav, Sofia, Liam, Priya.',
  '11-13': 'Gender-neutral names welcome: Taylor, Jordan, Alex, Riley, Morgan. Peer and digital scenarios.',
  '14-18': 'Mature characters: Kai, Noor, Sage, Rohan, Ivy. Complex dilemmas, philosophical depth.',
};

interface AIPromptAssistantProps {
  readonly userRole: UserRole;
  readonly onImport?: (data: unknown) => void;
}

// ── Component ────────────────────────────────────────────────────────────────

export const AIPromptAssistant: React.FC<AIPromptAssistantProps> = ({
  userRole,
}) => {
  const [selectedSkill, setSelectedSkill] = useState('EQ_EMPATHY');
  const [selectedBand, setSelectedBand] = useState('6-7');
  const [setIndex, setSetIndex] = useState(0);
  const [theme, setTheme] = useState('');
  const [copied, setCopied] = useState(false);

  const skill = useMemo(
    () => EQ_SUB_SKILLS_META.find(s => s.id === selectedSkill),
    [selectedSkill],
  );

  const maxChoices = selectedBand === '3-5' ? 3 : 4;
  const bloomLevels = BLOOM_BY_BAND[selectedBand] || [];
  const characters = CHARACTER_RULES[selectedBand] || '';

  // ── Generate the prompt ─────────────────────���───────────────────────
  const generatedPrompt = useMemo(() => {
    const themeStr = theme.trim() || `${skill?.label} Moments`;

    return `You are an expert child psychologist and EQ content author creating questions for a children's thinking OS called pequeMente.

STRICT RULES — MUST FOLLOW:
• Every question is a real-life social-emotional scenario with 3-4 choices.
• NEVER use words: "wrong", "incorrect", "game over", "you lose", "bad choice".
• NEVER show scores, points, XP, or competition.
• Use consequence-based feedback: "This choice led to..." not "That was wrong."
• qualityRank 0 = most empathic/helpful, 3 = least empathic. NEVER isCorrect boolean.
• Reflection-first: embed a growth question at the end of each scenario outcome.
• Identity language: "You ARE a careful thinker" not "You EARNED 10 points."

TARGET:
- Sub-skill: ${selectedSkill} (${skill?.description})
- Core competencies: ${skill?.competencies.join(', ')}
- Age band: ${selectedBand}
- Difficulty: ${selectedBand === '3-5' || selectedBand === '6-7' ? 'easy' : selectedBand === '8-10' ? 'medium' : 'hard'}
- Set index: ${setIndex}
- Theme: "${themeStr}"

BLOOM REQUIREMENT:
Each question must declare: bloomLevel: ${bloomLevels.map(b => `'${b}'`).join(' | ')}
- First question = easiest Bloom level (warm-up)
- Last question = highest Bloom level for this band
- Spread Bloom levels across 5 questions

CHARACTER RULES:
${characters}

CHOICE RULES:
- Exactly ${maxChoices} choices per question (age band ${selectedBand})
- Must include qualityRank 0 (most helpful) AND qualityRank 3 (needs growth)
- Spread ranks: 0, 1, 2, 3 — never all same rank
- Each choice needs an outcome that's warm, consequence-based

REFLECTION REQUIREMENT:
Each question MUST include a reflection object:
\`\`\`typescript
reflection: {
  prompt: { en: "...", hi: "...", es: "..." },   // Open question for the child
  insightToReveal: { en: "...", hi: "...", es: "..." }  // Growth insight shown after
}
\`\`\`
For ages 3-7: reflection must be interactive (simple yes/no or 2-choice)
For ages 8+: open-ended reflection prompt

OUTPUT FORMAT (TypeScript):
Generate exactly 5 questions. Each question object:
\`\`\`typescript
{
  id: '${selectedSkill.toLowerCase().replace(/^eq_/, 'eq-')}-${selectedBand}-s${setIndex}-{N}',
  subSkill: '${selectedSkill}',
  ageBand: '${selectedBand}',
  bloomLevel: '...', // from allowed levels
  competencyId: '...', // from: ${skill?.competencies.join(', ')}
  context: 'playground' | 'classroom' | 'home' | 'new-place'${selectedBand !== '3-5' && selectedBand !== '6-7' ? " | 'online'" : ''},
  perspective: 'actor' | 'observer' | 'recipient' | 'bystander',
  emotionalProximity: 'stranger' | 'friend' | 'family'${selectedBand !== '3-5' ? " | 'self'" : ''},
  regulationRequired: 1 | 2, // never 3 for first question
  track: 'EQ',
  scenario: {
    text: { en: "...", hi: "...", es: "..." }
  },
  choices: [
    {
      id: 'c1',
      action: { en: "...", hi: "...", es: "..." },
      qualityRank: 0, // most helpful
      outcome: { text: { en: "...", hi: "...", es: "..." } }
    },
    // ... ${maxChoices} choices total, ranks 0-3
  ],
  reflection: {
    prompt: { en: "...", hi: "...", es: "..." },
    insightToReveal: { en: "...", hi: "...", es: "..." }
  }
}
\`\`\`

SAFETY CHECK (child psychologist lens):
✅ No fear-based consequences
✅ No shaming language
✅ All outcomes show natural consequences, not punishment
✅ Gender-inclusive language
✅ Culturally diverse characters (≥3 cultural pools per set)
✅ No reference to violence, abuse, or trauma triggers
✅ Reflection prompts are curiosity-based, never judgmental

Now generate 5 complete questions for Set ${setIndex + 1}: "${themeStr}"
Sub-skill: ${skill?.label} | Ages: ${selectedBand} | Bloom: ${bloomLevels.join(' → ')}`;
  }, [selectedSkill, selectedBand, setIndex, theme, skill, maxChoices, bloomLevels, characters]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [generatedPrompt]);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{ color: '#2d6a4f', marginBottom: 4 }}>🤖 AI Question Generator</h2>
      <p style={{ color: '#666', marginBottom: 16, fontSize: 14 }}>
        Configure your target, then copy the prompt to ChatGPT / Claude / Gemini.
        Paste the output back into the Create tab.
      </p>

      {/* Workflow Steps */}
      <div style={workflowStyle}>
        <div style={stepStyle}>
          <span style={stepNumStyle}>1</span>
          <span>Configure below</span>
        </div>
        <span style={{ color: '#ccc' }}>→</span>
        <div style={stepStyle}>
          <span style={stepNumStyle}>2</span>
          <span>Copy prompt</span>
        </div>
        <span style={{ color: '#ccc' }}>→</span>
        <div style={stepStyle}>
          <span style={stepNumStyle}>3</span>
          <span>Paste to AI</span>
        </div>
        <span style={{ color: '#ccc' }}>→</span>
        <div style={stepStyle}>
          <span style={stepNumStyle}>4</span>
          <span>Paste output in Create tab</span>
        </div>
      </div>

      {/* Config */}
      <fieldset style={fieldsetStyle}>
        <legend style={{ fontWeight: 600 }}>⚙️ Target Configuration</legend>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
          <label>
            EQ Skill
            <select value={selectedSkill} onChange={e => setSelectedSkill(e.target.value)} style={selStyle}>
              {EQ_SUB_SKILLS_META.map(s => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </label>
          <label>
            Age Band
            <select value={selectedBand} onChange={e => setSelectedBand(e.target.value)} style={selStyle}>
              {AGE_BANDS.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </label>
          <label>
            Set Number
            <select value={setIndex} onChange={e => setSetIndex(parseInt(e.target.value))} style={selStyle}>
              {[0,1,2,3,4,5].map(i => (
                <option key={i} value={i}>Set {i + 1}{i === 5 ? ' 🎯 Climax' : ''}</option>
              ))}
            </select>
          </label>
        </div>
        <label style={{ display: 'block', marginTop: 12 }}>
          Theme (optional)
          <input
            type="text"
            value={theme}
            onChange={e => setTheme(e.target.value)}
            placeholder={`e.g., "Playground Feelings", "Friendship Moments"...`}
            style={{ ...selStyle, width: '100%' }}
          />
        </label>
      </fieldset>

      {/* Info Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <div style={infoCardStyle}>
          <strong>🎯 Bloom Levels Allowed</strong>
          <div style={{ marginTop: 4 }}>
            {bloomLevels.map(b => (
              <span key={b} style={bloomBadgeStyle}>{b}</span>
            ))}
          </div>
        </div>
        <div style={infoCardStyle}>
          <strong>📏 Constraints</strong>
          <p style={{ margin: '4px 0 0', fontSize: 13 }}>
            {maxChoices} choices per question • {selectedBand === '3-5' ? 'No self-proximity' : 'All proximities'} •
            {selectedBand === '3-5' || selectedBand === '6-7' ? ' No online context' : ' Online allowed'}
          </p>
        </div>
      </div>

      {/* Generated Prompt */}
      <div style={{ position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
          <strong style={{ color: '#2d6a4f' }}>📋 Generated Prompt</strong>
          <button onClick={handleCopy} style={copyBtnStyle}>
            {copied ? '✅ Copied!' : '📋 Copy to Clipboard'}
          </button>
        </div>
        <textarea
          readOnly
          value={generatedPrompt}
          rows={20}
          style={promptTextareaStyle}
        />
      </div>

      {/* Tips */}
      <div style={{ ...infoCardStyle, marginTop: 16, background: '#e8f5e9' }}>
        <strong>💡 Tips for best results:</strong>
        <ul style={{ margin: '8px 0 0 16px', fontSize: 13, color: '#333' }}>
          <li>Use GPT-4, Claude 3, or Gemini 1.5 for best quality</li>
          <li>If output gets cut off, say "continue from where you stopped"</li>
          <li>Review each question for emotional safety before uploading</li>
          <li>The AI may produce "wrong" language — review and fix before pasting</li>
          {userRole === 'parent' && (
            <li>Your sets will need teacher/admin approval before children can see them</li>
          )}
        </ul>
      </div>
    </div>
  );
};

// ── Styles ───────────────────────────────────────────────────────────────────

const workflowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  marginBottom: 20,
  padding: '12px 16px',
  background: '#f0faf0',
  borderRadius: 8,
};

const stepStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 13,
};

const stepNumStyle: React.CSSProperties = {
  background: '#2d6a4f',
  color: '#fff',
  width: 24,
  height: 24,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 12,
  fontWeight: 700,
};

const fieldsetStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  borderRadius: 8,
  padding: 16,
  marginBottom: 16,
};

const selStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  marginTop: 4,
  padding: '8px 12px',
  borderRadius: 6,
  border: '1px solid #ccc',
  fontSize: 14,
  fontFamily: 'inherit',
};

const infoCardStyle: React.CSSProperties = {
  background: '#f5f5f5',
  borderRadius: 8,
  padding: 12,
  fontSize: 13,
};

const bloomBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 10,
  background: '#c8e6c9',
  color: '#1b5e20',
  fontSize: 11,
  marginRight: 4,
  fontWeight: 600,
};

const copyBtnStyle: React.CSSProperties = {
  padding: '6px 16px',
  borderRadius: 6,
  border: '1px solid #2d6a4f',
  background: '#2d6a4f',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 600,
};

const promptTextareaStyle: React.CSSProperties = {
  width: '100%',
  padding: 12,
  borderRadius: 8,
  border: '1px solid #ccc',
  fontFamily: 'monospace',
  fontSize: 12,
  lineHeight: 1.5,
  background: '#fafafa',
  resize: 'vertical',
};

export default AIPromptAssistant;

