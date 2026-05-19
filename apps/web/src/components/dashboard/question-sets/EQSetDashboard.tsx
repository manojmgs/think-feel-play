/**
 * EQ Question Set Manager — Full Dashboard Page
 *
 * End-to-end management for Admin / Parent / Teacher.
 * Tabs: My Sets → Create/Edit → AI Assistant → Preview → Approval Queue (admin/teacher)
 *
 * UX Personas considered:
 *   👩‍🏫 Teacher: batch creation, curriculum alignment, fast workflow
 *   👨‍👩‍👧 Parent: guided wizard, simple language, emotional safety cues
 *   🛡️ Admin: approval queue, system coverage dashboard
 *   🧒 Child Psychologist lens: every question safe, no competition, consequence-based
 *
 * @module dashboard/question-sets
 */

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { QuestionSetUploadForm } from './QuestionSetUploadForm';
import { QuestionSetList } from './QuestionSetList';
import { QuestionSetPreview } from './QuestionSetPreview';
import { AIPromptAssistant } from './AIPromptAssistant';

// ── Types ────────────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'teacher' | 'parent';
export type DashboardTab = 'my-sets' | 'create' | 'ai-assist' | 'approval';

interface EQSetDashboardProps {
  /** Current user role — determines features shown */
  readonly userRole: UserRole;
  /** User ID for API calls */
  readonly userId: number;
  /** Firebase auth token */
  readonly authToken?: string;
}

interface CustomSetSummary {
  id: string | number;
  set_id: string;
  sub_skill_id: string;
  age_band: string;
  set_index: number;
  theme: string;
  cognitive_objective: string;
  creator_type: 'teacher' | 'parent' | 'admin';
  status: 'draft' | 'active' | 'archived';
  is_approved: boolean;
  priority: number;
  overrides_set_id: string | null;
  questions_data: Record<string, unknown>[];
  created_at: string;
}

// ── API Service ──────────────────────────────────────────────────────────────

const API_BASE = '/api/question-sets';

async function fetchWithAuth(url: string, token?: string, options?: RequestInit) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed: ${res.status}`);
  }
  return res.json();
}

// ── Main Dashboard ───────────────────────────────────────────────────────────

export const EQSetDashboard: React.FC<EQSetDashboardProps> = ({
  userRole,
  userId: _userId,
  authToken,
}) => {
  const [tab, setTab] = useState<DashboardTab>('my-sets');
  const [sets, setSets] = useState<CustomSetSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingSet, setEditingSet] = useState<CustomSetSummary | null>(null);
  const [previewSet, setPreviewSet] = useState<CustomSetSummary | null>(null);
  const [pendingApproval, setPendingApproval] = useState<CustomSetSummary[]>([]);

  // ── Fetch sets ────────────────────────────────────────────────────────
  const loadSets = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchWithAuth(`${API_BASE}?route=list&status=active`, authToken);
      setSets(data.sets || []);
    } catch {
      setSets([]);
    } finally {
      setLoading(false);
    }
  }, [authToken]);

  const loadPendingApproval = useCallback(async () => {
    if (userRole !== 'admin' && userRole !== 'teacher') return;
    try {
      const data = await fetchWithAuth(
          `${API_BASE}?route=list&status=active&pending_approval=true`,
        authToken,
      );
      setPendingApproval((data.sets || []).filter(
        (s: CustomSetSummary) => !s.is_approved,
      ));
    } catch {
      setPendingApproval([]);
    }
  }, [authToken, userRole]);

  useEffect(() => {
    loadSets();
    loadPendingApproval();
  }, [loadSets, loadPendingApproval]);

  // ── Handlers ──────────────────────────────────────────────────────────
  const handleCreate = useCallback(async (formData: {
    subSkillId: string; ageBand: string; difficulty: string; setIndex: number;
    theme: string; cognitiveObjective: string; questions: unknown[];
  }) => {
    await fetchWithAuth(`${API_BASE}?route=create`, authToken, {
      method: 'POST',
      body: JSON.stringify(formData),
    });
    setTab('my-sets');
    await loadSets();
  }, [authToken, loadSets]);

  const handleArchive = useCallback(async (setId: string | number) => {
    await fetchWithAuth(`${API_BASE}?route=archive&id=${encodeURIComponent(String(setId))}`, authToken, { method: 'DELETE' });
    await loadSets();
  }, [authToken, loadSets]);

  const handleApprove = useCallback(async (setId: string | number) => {
    await fetchWithAuth(`${API_BASE}?route=approve&id=${encodeURIComponent(String(setId))}`, authToken, { method: 'POST' });
    await loadPendingApproval();
    await loadSets();
  }, [authToken, loadPendingApproval, loadSets]);

  const handleEdit = useCallback((setId: string | number) => {
    const found = sets.find(s => s.id === setId);
    if (found) {
      setEditingSet(found);
      setTab('create');
    }
  }, [sets]);

  const handlePreview = useCallback((setId: string | number) => {
    const found = sets.find(s => s.id === setId);
    if (found) setPreviewSet(found);
  }, [sets]);

  // ── Tab Helpers ────────────────────────────────────────────────────────
  const tabs = useMemo(() => {
    const base: { id: DashboardTab; label: string; emoji: string }[] = [
      { id: 'my-sets', label: 'My Sets', emoji: '📚' },
      { id: 'create', label: editingSet ? 'Edit Set' : 'Create New', emoji: '🌱' },
      { id: 'ai-assist', label: 'AI Assistant', emoji: '🤖' },
    ];
    if (userRole === 'admin' || userRole === 'teacher') {
      base.push({
        id: 'approval',
        label: `Approval${pendingApproval.length > 0 ? ` (${pendingApproval.length})` : ''}`,
        emoji: '✅',
      });
    }
    return base;
  }, [userRole, editingSet, pendingApproval.length]);

  const roleLabel = useMemo(() => {
    if (userRole === 'admin') return '🛡️ Admin';
    if (userRole === 'teacher') return '👩‍🏫 Teacher';
    return '👨‍👩‍👧 Parent';
  }, [userRole]);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', padding: '16px 24px' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ color: '#2d6a4f', margin: 0, fontSize: 24 }}>
              🧠 EQ Question Set Manager
            </h1>
            <p style={{ color: '#666', margin: '4px 0 0', fontSize: 14 }}>
              Create meaningful questions that help children grow emotionally • {roleLabel}
            </p>
          </div>
          <div style={coverageBadgeStyle}>
            <span style={{ fontSize: 11 }}>Your sets: {sets.length}</span>
          </div>
        </div>

        {/* Safety Banner */}
        <div style={safetyBannerStyle}>
          💛 <strong>Child Safety First:</strong> Every question is validated for emotional safety.
          No competition, no scores shown to children, consequence-based feedback only.
        </div>
      </div>

      {/* Tab Bar */}
      <div style={tabBarStyle}>
        {tabs.map(t => (
          <button
            key={t.id}
            onClick={() => {
              setTab(t.id);
              if (t.id !== 'create') setEditingSet(null);
            }}
            style={{
              ...tabButtonStyle,
              ...(tab === t.id ? tabActiveStyle : {}),
            }}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'my-sets' && (
        <QuestionSetList
          sets={sets as never}
          onEdit={handleEdit as never}
          onArchive={handleArchive as never}
          onRefresh={loadSets}
          loading={loading}
        />
      )}

      {tab === 'create' && (
        <QuestionSetUploadForm
          onSubmit={handleCreate}
          isEditing={!!editingSet}
          initialData={editingSet ? {
            subSkillId: editingSet.sub_skill_id,
            ageBand: editingSet.age_band,
            difficulty: 'easy',
            setIndex: editingSet.set_index,
            theme: editingSet.theme,
            cognitiveObjective: editingSet.cognitive_objective,
          } : undefined}
        />
      )}

      {tab === 'ai-assist' && (
        <AIPromptAssistant
          userRole={userRole}
          onImport={(_data) => {
            setTab('create');
            // Pre-fill with AI data would happen here
          }}
        />
      )}

      {tab === 'approval' && (
        <ApprovalQueue
          sets={pendingApproval as never}
          onApprove={handleApprove as never}
          onPreview={handlePreview as never}
        />
      )}

      {/* Preview Modal */}
      {previewSet && (
        <div style={modalOverlayStyle}>
          <div style={modalContentStyle}>
            <QuestionSetPreview
              theme={previewSet.theme}
              subSkillLabel={previewSet.sub_skill_id}
              ageBand={previewSet.age_band}
              questions={(previewSet.questions_data || []).map((q: Record<string, unknown>) => ({
                scenarioEn: ((q.scenario as Record<string, unknown>)?.text as Record<string, string>)?.en || '',
                choices: ((q.choices as Record<string, unknown>[]) || []).map((c: Record<string, unknown>) => ({
                  id: c.id as string || '',
                  actionEn: (c.action as Record<string, string>)?.en || '',
                  qualityRank: (c.qualityRank ?? 1) as 0 | 1 | 2 | 3,
                  outcomeEn: ((c.outcome as Record<string, unknown>)?.text as Record<string, string>)?.en || '',
                })),
              }))}
              onClose={() => setPreviewSet(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ── Approval Queue Sub-component ─────────────────────────────────────────────

interface ApprovalQueueProps {
  readonly sets: CustomSetSummary[];
  readonly onApprove: (id: string | number) => Promise<void>;
  readonly onPreview: (id: string | number) => void;
}

const ApprovalQueue: React.FC<ApprovalQueueProps> = ({ sets, onApprove, onPreview }) => {
  const [approvingId, setApprovingId] = useState<string | number | null>(null);

  if (sets.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: 40, color: '#666' }}>
        <p style={{ fontSize: 48 }}>✅</p>
        <p>All sets are approved! No items pending.</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{ color: '#2d6a4f', marginBottom: 16 }}>
        ⏳ Awaiting Approval ({sets.length})
      </h2>
      <p style={{ color: '#666', marginBottom: 16, fontSize: 14 }}>
        Parent-created sets need teacher/admin review before children can see them.
        <br />
        <strong>Check:</strong> Emotional safety • Age-appropriate language • Correct quality rank spread
      </p>

      {sets.map(set => (
        <div key={String(set.id)} style={approvalCardStyle}>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0, color: '#2d6a4f' }}>{set.theme}</h3>
            <p style={{ margin: '4px 0', color: '#666', fontSize: 13 }}>
              {set.sub_skill_id} • Ages {set.age_band} • Set {set.set_index + 1} •
              Created by {set.creator_type}
            </p>
            <p style={{ margin: 0, color: '#888', fontSize: 12 }}>
              {set.cognitive_objective}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => onPreview(String(set.id) as never)}
              style={previewBtnStyle}
            >
              👁️ Preview
            </button>
            <button
              onClick={async () => {
                const setId = String(set.id);
                setApprovingId(setId);
                await onApprove(setId as never);
                setApprovingId(null);
              }}
              disabled={approvingId === String(set.id)}
              style={approveBtnStyle}
            >
              {approvingId === String(set.id) ? '...' : '✅ Approve'}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// ── Styles ───────────────────────────────────────────────────────────────────

const safetyBannerStyle: React.CSSProperties = {
  background: '#fff8e1',
  border: '1px solid #ffe082',
  borderRadius: 8,
  padding: '10px 16px',
  marginTop: 12,
  fontSize: 13,
  color: '#5d4037',
};

const coverageBadgeStyle: React.CSSProperties = {
  background: '#e8f5e9',
  padding: '6px 14px',
  borderRadius: 16,
  color: '#2d6a4f',
  fontWeight: 600,
};

const tabBarStyle: React.CSSProperties = {
  display: 'flex',
  gap: 4,
  marginBottom: 20,
  borderBottom: '2px solid #e0e0e0',
  paddingBottom: 0,
};

const tabButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  border: 'none',
  borderBottom: '3px solid transparent',
  background: 'none',
  cursor: 'pointer',
  fontSize: 14,
  color: '#666',
  borderRadius: '8px 8px 0 0',
  transition: 'all 0.2s',
};

const tabActiveStyle: React.CSSProperties = {
  color: '#2d6a4f',
  fontWeight: 600,
  borderBottomColor: '#2d6a4f',
  background: '#f0faf0',
};

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0, left: 0, right: 0, bottom: 0,
  background: 'rgba(0,0,0,0.5)',
  zIndex: 1000,
  overflow: 'auto',
  padding: 24,
};

const modalContentStyle: React.CSSProperties = {
  background: '#fff',
  borderRadius: 12,
  maxWidth: 800,
  margin: '40px auto',
  padding: 24,
};

const approvalCardStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  border: '1px solid #ffe082',
  borderRadius: 8,
  padding: 16,
  marginBottom: 12,
  background: '#fffde7',
};

const previewBtnStyle: React.CSSProperties = {
  padding: '8px 16px',
  borderRadius: 6,
  border: '1px solid #2d6a4f',
  background: '#fff',
  color: '#2d6a4f',
  cursor: 'pointer',
  fontSize: 13,
};

const approveBtnStyle: React.CSSProperties = {
  padding: '8px 16px',
  borderRadius: 6,
  border: '1px solid #28a745',
  background: '#28a745',
  color: '#fff',
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 600,
};

export default EQSetDashboard;

