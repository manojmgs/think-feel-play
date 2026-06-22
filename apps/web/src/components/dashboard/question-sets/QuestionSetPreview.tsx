/**
 * Question Set Preview — Kid-facing read-only preview of a question set.
 * Shows how the set will look during gameplay. Warm, joyful, emotionally safe.
 *
 * @module dashboard/question-sets
 */

import React from 'react';

// ── Types ────────────────────────────────────────────────────────────────────

interface PreviewChoice {
  id: string;
  actionEn: string;
  qualityRank: 0 | 1 | 2 | 3;
  outcomeEn: string;
}

interface PreviewQuestion {
  scenarioEn: string;
  choices: PreviewChoice[];
}

interface QuestionSetPreviewProps {
  readonly theme: string;
  readonly subSkillLabel: string;
  readonly ageBand: string;
  readonly questions: PreviewQuestion[];
  readonly onClose?: () => void;
}

// ── Quality rank emoji ───────────────────────────────────────────────────────

const RANK_INDICATORS: Record<number, { emoji: string; label: string; bg: string }> = {
  0: { emoji: '🌟', label: 'Wonderful choice', bg: '#d4edda' },
  1: { emoji: '👍', label: 'Good thinking', bg: '#d1ecf1' },
  2: { emoji: '🤔', label: 'Think about this', bg: '#fff3cd' },
  3: { emoji: '💭', label: 'Room to grow', bg: '#f8d7da' },
};

// ── Component ────────────────────────────────────────────────────────────────

export const QuestionSetPreview: React.FC<QuestionSetPreviewProps> = ({
  theme,
  subSkillLabel,
  ageBand,
  questions,
  onClose,
}) => {
  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: 24 }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 24 }}>
        <h2 style={{ color: '#2d6a4f', marginBottom: 4 }}>🌈 Preview: {theme}</h2>
        <p style={{ color: '#666', margin: 0 }}>
          {subSkillLabel} • Ages {ageBand} • {questions.length} questions
        </p>
      </div>

      {/* Questions */}
      {questions.map((q, qi) => (
        <div
          key={qi}
          style={{
            background: '#fafff8',
            borderRadius: 12,
            padding: 20,
            marginBottom: 16,
            border: '2px solid #b8d8be',
          }}
        >
          <div style={{ marginBottom: 8 }}>
            <span style={{
              background: '#2d6a4f',
              color: '#fff',
              padding: '2px 10px',
              borderRadius: 12,
              fontSize: 12,
              fontWeight: 600,
            }}>
              Question {qi + 1}
            </span>
          </div>

          <p style={{ fontSize: 16, lineHeight: 1.6, color: '#333', margin: '12px 0' }}>
            {q.scenarioEn || '(No scenario written yet)'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {q.choices.map((c, ci) => {
              const indicator = RANK_INDICATORS[c.qualityRank] ?? RANK_INDICATORS[1];
              return (
                <div
                  key={ci}
                  style={{
                    background: indicator.bg,
                    padding: '10px 14px',
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 20 }}>{indicator.emoji}</span>
                  <div>
                    <p style={{ margin: 0, fontWeight: 500, color: '#333' }}>
                      {c.actionEn || '(Empty choice)'}
                    </p>
                    {c.outcomeEn && (
                      <p style={{ margin: '4px 0 0', fontSize: 13, color: '#555', fontStyle: 'italic' }}>
                        → {c.outcomeEn}
                      </p>
                    )}
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#888' }}>
                      {indicator.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* Close button */}
      {onClose && (
        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <button
            onClick={onClose}
            style={{
              padding: '10px 24px',
              borderRadius: 8,
              border: '1px solid #2d6a4f',
              background: '#fff',
              color: '#2d6a4f',
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            Close Preview
          </button>
        </div>
      )}
    </div>
  );
};

export default QuestionSetPreview;

