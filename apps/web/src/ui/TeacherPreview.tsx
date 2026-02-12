import React, { useEffect, useState } from 'react';
import { engine } from '../rules/RuleEngine';

// Simple mock student metric timelines for demo/trend visualization
import { mockStudentTimelines } from '../data/mock/sampleStudentMetrics';

type Props = {
  teacherId?: string;
};

function computeTrend(values: number[]): 'improving' | 'declining' | 'stable' {
  if (values.length < 2) return 'stable';
  const first = values[0];
  const last = values[values.length - 1];
  if (last >= first + 5) return 'improving';
  if (last <= first - 5) return 'declining';
  return 'stable';
}

export const TeacherPreview: React.FC<Props> = ({ teacherId }) => {
  const [ages, setAges] = useState<string[]>([]);
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [env, setEnv] = useState<'home' | 'classroom' | 'combined'>('classroom');

  useEffect(() => {
    const ranges = engine.getAgeRanges();
    setAges(ranges);
    if (!selectedAge && ranges.length) setSelectedAge(ranges[0]);
  }, []);

  const baseVerify = selectedAge ? engine.verifyAgainstProfile(selectedAge) : undefined;
  const teacherVerify = (selectedAge && teacherId) ? engine.verifyAgainstProfileForTeacher(selectedAge, teacherId) : undefined;

  // prepare student trend view from mock timelines
  const students = mockStudentTimelines;

  return (
    <div style={{ marginTop: 24, borderTop: '1px solid #eee', paddingTop: 16 }}>
      <h3>Teacher Preview - Environment Comparison</h3>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
        <label>Age range:</label>
        <select value={selectedAge || ''} onChange={e => setSelectedAge(e.target.value)}>
          {ages.map(a => <option key={a} value={a}>{a}</option>)}
        </select>

        <label style={{ marginLeft: 12 }}>Environment:</label>
        <select value={env} onChange={e => setEnv(e.target.value as any)}>
          <option value="home">Home</option>
          <option value="classroom">Classroom</option>
          <option value="combined">Combined</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: 20 }}>
        <div style={{ flex: 1 }}>
          <h4>Preset vs Teacher (aggregates %)</h4>
          <div style={{ background: '#fff', padding: 12, borderRadius: 6, boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
            <div><strong>Preset</strong>: {selectedAge && baseVerify ? `Cog ${baseVerify.aggregates.Cog}% • EQ ${baseVerify.aggregates.EQ}% • Beh ${baseVerify.aggregates.Beh}%` : '—'}</div>
            <div style={{ marginTop: 8 }}><strong>Teacher override</strong>: {selectedAge && teacherVerify ? `Cog ${teacherVerify.aggregates.Cog}% • EQ ${teacherVerify.aggregates.EQ}% • Beh ${teacherVerify.aggregates.Beh}%` : (teacherId ? 'No override' : 'No teacher selected')}</div>
          </div>

          <h4 style={{ marginTop: 12 }}>Students ({env})</h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 8 }}>
            {students.map(s => {
              const timeline = env === 'combined' ? [...s.classroom, ...s.home].slice(-5) : (env === 'home' ? s.home : s.classroom);
              const avg = Math.round(timeline.reduce((a, b) => a + b, 0) / Math.max(1, timeline.length));
              const trend = computeTrend(timeline);
              return (
                <div key={s.id} style={{ padding: 8, border: '1px solid #eee', borderRadius: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{s.name} <small style={{ color: '#666' }}>({s.class})</small></div>
                    <div style={{ color: '#666', fontSize: 13 }}>Avg score: {avg}% — Trend: <strong>{trend}</strong></div>
                  </div>
                  <div style={{ minWidth: 160, textAlign: 'right', color: trend === 'improving' ? 'green' : trend === 'declining' ? 'crimson' : '#444' }}>{timeline.join(' • ')}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ width: 360 }}>
          <h4>Notes & Actions</h4>
          <div style={{ background: '#fafafa', padding: 12, borderRadius: 6 }}>
            <p style={{ margin: 0 }}>• Teacher-specific overrides affect only this teacher and are stored locally for demo.</p>
            <p style={{ margin: '8px 0 0 0' }}>• Use the Age Preset selector to add/edit overrides; then refresh preview.</p>
            <p style={{ margin: '8px 0 0 0' }}>• Trends are derived from mock sample scores (last 5 sessions).</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherPreview;
