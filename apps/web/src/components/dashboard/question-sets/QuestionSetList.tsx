/**
 * Question Set List — shows all custom sets created by a parent/teacher.
 * Displays active vs system content, with edit/archive actions.
 *
 * @module dashboard/question-sets
 */

import React, { useState, useCallback } from 'react';

// ── Types ────────────────────────────────────────────────────────────────────

interface CustomSetSummary {
  id: string | number;
  set_id: string;
  sub_skill_id: string;
  age_band: string;
  set_index: number;
  theme: string;
  creator_type: 'teacher' | 'parent' | 'admin';
  status: 'draft' | 'active' | 'archived';
  is_approved: boolean;
  priority: number;
  overrides_set_id: string | null;
  created_at: string;
}

interface QuestionSetListProps {
  readonly sets: CustomSetSummary[];
  readonly onEdit: (setId: string | number) => void;
  readonly onArchive: (setId: string | number) => Promise<void>;
  readonly onRefresh: () => void;
  readonly loading?: boolean;
}

// ── Label Helpers ────────────────────────────────────────────────────────────

const SKILL_LABELS: Record<string, string> = {
  EQ_EMOTION_AWARENESS: '🎭 Emotion Awareness',
  EQ_SELF_AWARENESS: '🪞 Self Awareness',
  EQ_EMOTION_UNDERSTANDING: '🧠 Emotion Understanding',
  EQ_SELF_REGULATION: '🧘 Self Regulation',
  EQ_EMPATHY: '💗 Empathy',
  EQ_SOCIAL_SKILLS: '🤝 Social Skills',
  EQ_CONFLICT_RESOLUTION: '🕊️ Conflict Resolution',
  EQ_RELATIONSHIPS: '👫 Relationships',
  EQ_ETHICS: '⚖️ Ethics',
  EQ_RESILIENCE: '💪 Resilience',
};

function getStatusBadge(status: string, isApproved: boolean): { text: string; color: string } {
  if (status === 'archived') return { text: '📦 Archived', color: '#6c757d' };
  if (status === 'draft') return { text: '📝 Draft', color: '#ffc107' };
  if (!isApproved) return { text: '⏳ Awaiting Approval', color: '#fd7e14' };
  return { text: '✅ Active', color: '#28a745' };
}

function getPriorityLabel(priority: number): string {
  if (priority >= 3) return '🥇 Teacher Priority';
  if (priority >= 2) return '🥈 Parent Priority';
  return '📚 System';
}

// ── Component ────────────────────────────────────────────────────────────────

export const QuestionSetList: React.FC<QuestionSetListProps> = ({
  sets,
  onEdit,
  onArchive,
  onRefresh,
  loading = false,
}) => {
  const [archivingId, setArchivingId] = useState<string | number | null>(null);

  const handleArchive = useCallback(async (id: string | number) => {
    if (!window.confirm('Archive this set? The system set will be used instead.')) return;
    setArchivingId(id);
    try {
      await onArchive(id);
      onRefresh();
    } finally {
      setArchivingId(null);
    }
  }, [onArchive, onRefresh]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
        🌿 Loading your question sets...
      </div>
    );
  }

  if (sets.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
        <p style={{ fontSize: 48, marginBottom: 8 }}>🌱</p>
        <p>You haven&apos;t created any question sets yet.</p>
        <p style={{ color: '#888', fontSize: 14 }}>
          When you create a set, it will appear here and can override system content for your children.
        </p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 style={{ color: '#2d6a4f' }}>📚 Your Question Sets ({sets.length})</h2>
        <button onClick={onRefresh} style={refreshBtnStyle}>🔄 Refresh</button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {sets.map(set => {
          const badge = getStatusBadge(set.status, set.is_approved);
          return (
            <div
              key={set.id}
              style={{
                border: '1px solid #e0e0e0',
                borderRadius: 8,
                padding: 16,
                background: set.status === 'archived' ? '#f8f9fa' : '#fff',
                opacity: set.status === 'archived' ? 0.7 : 1,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h3 style={{ margin: 0, color: '#2d6a4f' }}>{set.theme}</h3>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                    <span style={tagStyle}>{SKILL_LABELS[set.sub_skill_id] ?? set.sub_skill_id}</span>
                    <span style={tagStyle}>Ages {set.age_band}</span>
                    <span style={tagStyle}>Set {set.set_index + 1}</span>
                    <span style={{ ...tagStyle, color: badge.color }}>{badge.text}</span>
                    <span style={{ ...tagStyle, color: '#6c757d' }}>{getPriorityLabel(set.priority)}</span>
                  </div>
                  {set.overrides_set_id && (
                    <p style={{ fontSize: 12, color: '#888', margin: '6px 0 0' }}>
                      Overrides system set: {set.overrides_set_id}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  {set.status !== 'archived' && (
                    <>
                      <button onClick={() => onEdit(set.id)} style={editBtnStyle}>✏️ Edit</button>
                      <button
                        onClick={() => handleArchive(set.id)}
                        disabled={archivingId === set.id}
                        style={archiveBtnStyle}
                      >
                        {archivingId === set.id ? '...' : '📦 Archive'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <p style={{ fontSize: 12, color: '#999', margin: '8px 0 0' }}>
                Created {new Date(set.created_at).toLocaleDateString()} by {set.creator_type}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Styles ───────────────────────────────────────────────────────────────────

const tagStyle: React.CSSProperties = {
  fontSize: 12,
  padding: '2px 8px',
  borderRadius: 12,
  background: '#e8f5e9',
  color: '#2d6a4f',
};

const editBtnStyle: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: 6,
  border: '1px solid #2d6a4f',
  background: '#fff',
  color: '#2d6a4f',
  cursor: 'pointer',
  fontSize: 13,
};

const archiveBtnStyle: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: 6,
  border: '1px solid #dc3545',
  background: '#fff',
  color: '#dc3545',
  cursor: 'pointer',
  fontSize: 13,
};

const refreshBtnStyle: React.CSSProperties = {
  padding: '6px 16px',
  borderRadius: 6,
  border: '1px solid #ccc',
  background: '#f8f9fa',
  cursor: 'pointer',
  fontSize: 13,
};

export default QuestionSetList;

