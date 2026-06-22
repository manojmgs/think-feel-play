/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';
import { AgePresetSelector } from './AgePresetSelector';
import { engine } from '../rules/RuleEngine';
import TeacherPreview from './TeacherPreview';
import PresenterDemo from './PresenterDemo';
import PresenterLiveDemo from './PresenterLiveDemo';

export const App: React.FC = () => {
  const [teacherId, setTeacherId] = useState<string>('teacher-123');
  const [selected, setSelected] = useState<any>(null);
  const [overrides, setOverrides] = useState<Record<string, any>>({});

  // Read initial view from query param `view` (deep-link support)
  const getInitialView = (): 'teacher' | 'presenter-demo' | 'presenter-live' => {
    try {
      const p = new URL(window.location.href).searchParams.get('view');
      if (p === 'presenter-demo' || p === 'presenter-live' || p === 'teacher') return p;
    } catch (e) {
      // ignore and fallback
    }
    return 'teacher';
  };

  const [view, setView] = useState<'teacher' | 'presenter-demo' | 'presenter-live'>(getInitialView);

  useEffect(() => {
    setSelected(engine.getSelected());
    setOverrides((engine as any).getAllOverridesForTeacher(teacherId));
  }, [teacherId]);

  // Keep the `view` query param in sync with the current view for deep linking/bookmarks
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      if (view) {
        url.searchParams.set('view', view);
      } else {
        url.searchParams.delete('view');
      }
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      // ignore
    }
  }, [view]);

  const handleSelect = (sel: any) => {
    console.log('Preset selected', sel);
    console.log('Engine selected (single source):', engine.getSelected());
    setSelected(engine.getSelected());
    setOverrides((engine as any).getAllOverridesForTeacher(teacherId));
  };

  const refresh = () => {
    setSelected(engine.getSelected());
    setOverrides((engine as any).getAllOverridesForTeacher(teacherId));
  };

  const clearOverride = (ageRange: string) => {
    (engine as any).clearTeacherOverride(teacherId, ageRange);
    refresh();
  };

  const clearAllOverrides = () => {
    const keys = Object.keys((engine as any).getAllOverridesForTeacher(teacherId));
    keys.forEach(k => (engine as any).clearTeacherOverride(teacherId, k));
    refresh();
  };

  const Selector: any = (AgePresetSelector as any);

  return (
    <div style={{ padding: 20 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button onClick={() => setView('teacher')}>Teacher Preview</button>
        <button onClick={() => setView('presenter-demo')}>Presenter Demo (Kid)</button>
        <button onClick={() => setView('presenter-live')}>Presenter Live Demo</button>
      </div>

      {view === 'teacher' && (
        <>
          <h2>Teacher Preset Preview</h2>

          <div style={{ marginBottom: 12 }}>
            <label style={{ marginRight: 8 }}>Teacher ID:</label>
            <input value={teacherId} onChange={e => setTeacherId(e.target.value)} style={{ marginRight: 8 }} />
            <button onClick={refresh}>Refresh</button>
          </div>

          <Selector teacherId={teacherId} onSelect={handleSelect} />

          <div style={{ marginTop: 20 }}>
            <h3>Current selection (engine.getSelected())</h3>
            <pre style={{ background: '#111', color: '#fff', padding: 12 }}>{JSON.stringify(selected, null, 2)}</pre>

            <h3>Overrides for {teacherId}</h3>
            <pre style={{ background: '#f6f6f6', padding: 12 }}>{JSON.stringify(overrides, null, 2)}</pre>
            <div style={{ marginTop: 8 }}>
              <button onClick={() => { const keys = Object.keys((engine as any).getAllOverridesForTeacher(teacherId)); keys.forEach(k => (engine as any).clearTeacherOverride(teacherId, k)); refresh(); }} style={{ marginRight: 8 }}>Clear all overrides</button>
            </div>
          </div>

          {/* New TeacherPreview (environment comparison and mock students) */}
          <TeacherPreview teacherId={teacherId} />
        </>
      )}

      {view === 'presenter-demo' && (
        <PresenterDemo />
      )}

      {view === 'presenter-live' && (
        <PresenterLiveDemo />
      )}
    </div>
  );
};

export default App;
