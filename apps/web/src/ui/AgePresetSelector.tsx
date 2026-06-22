import React, { useState, useEffect } from 'react';
import { engine } from '../rules/RuleEngine';
import { z } from 'zod';

type Props = {
  teacherId?: string;
  onSelect?: (selection: { ageRange: string; preset: any; aggregates: any }) => void;
};

const FeatureOverrideSchema = z.object({
  Cog: z.number().min(0).optional(),
  EQ: z.number().min(0).optional(),
  Beh: z.number().min(0).optional(),
}).partial();

const OverrideSchema = z.object({
  profile: z.object({
    Cog: z.number().min(0).max(100).optional(),
    EQ: z.number().min(0).max(100).optional(),
    Beh: z.number().min(0).max(100).optional(),
  }).optional(),
  features: z.record(FeatureOverrideSchema).optional(),
});

export const AgePresetSelector: React.FC<Props> = ({ teacherId, onSelect }) => {
  const [ages, setAges] = useState<string[]>([]);
  const [selectedAge, setSelectedAge] = useState<string | null>(null);
  const [verify, setVerify] = useState<any>(null);
  const [overrideEditorVisible, setOverrideEditorVisible] = useState(false);

  // form state
  const [profileForm, setProfileForm] = useState<{ Cog?: number; EQ?: number; Beh?: number }>({});
  const [featureForm, setFeatureForm] = useState<Record<string, { Cog?: number; EQ?: number; Beh?: number }>>({});
  const [formErrors, setFormErrors] = useState<string | null>(null);

  useEffect(() => {
    const ranges = engine.getAgeRanges();
    setAges(ranges);
    if (!selectedAge && ranges.length) setSelectedAge(ranges[0]);
  }, []);

  useEffect(() => {
    if (selectedAge) {
      if (teacherId) setVerify(engine.verifyAgainstProfileForTeacher(selectedAge, teacherId));
      else setVerify(engine.verifyAgainstProfile(selectedAge));
    } else setVerify(null);
  }, [selectedAge, teacherId]);

  const handleSelect = () => {
    if (!selectedAge) return;
    const sel = teacherId ? engine.selectPresetForTeacher(selectedAge, teacherId) : engine.selectPreset(selectedAge);
    if (onSelect && sel) onSelect(sel as any);
  };

  const preset = selectedAge ? (teacherId ? engine.getPresetForTeacher(selectedAge, teacherId) : engine.getPreset(selectedAge)) : null;

  const currentOverride = selectedAge && teacherId ? engine.getTeacherOverride(teacherId, selectedAge) : undefined;

  const openEditor = () => {
    setOverrideEditorVisible(true);
    // initialize form from currentOverride or from preset (so teacher can tweak)
    const initProfile = (currentOverride && (currentOverride as any).profile) ? (currentOverride as any).profile : (preset ? preset.profile : {});
    setProfileForm({ Cog: initProfile?.Cog, EQ: initProfile?.EQ, Beh: initProfile?.Beh });

    // initialize features: take preset features as baseline, then apply override if present
    const baseFeatures: Record<string, any> = {};
    if (preset?.features) {
      for (const [k, v] of Object.entries(preset.features)) {
        baseFeatures[k] = { Cog: (v as any).Cog, EQ: (v as any).EQ, Beh: (v as any).Beh };
      }
    }
    if (currentOverride && (currentOverride as any).features) {
      for (const [k, v] of Object.entries((currentOverride as any).features)) {
        baseFeatures[k] = { ...(baseFeatures[k] || {}), ...(v as any) };
      }
    }
    setFeatureForm(baseFeatures);
    setFormErrors(null);
  };

  const saveOverride = () => {
    if (!teacherId || !selectedAge) return;
    // build override object from form: only include keys that were modified (simple approach: include all non-undefined)
    const override: any = {};
    const profilePayload: any = {};
    if (profileForm.Cog !== undefined) profilePayload.Cog = Number(profileForm.Cog);
    if (profileForm.EQ !== undefined) profilePayload.EQ = Number(profileForm.EQ);
    if (profileForm.Beh !== undefined) profilePayload.Beh = Number(profileForm.Beh);
    if (Object.keys(profilePayload).length) override.profile = profilePayload;

    const featuresPayload: Record<string, any> = {};
    for (const [fname, fvals] of Object.entries(featureForm)) {
      const entry: any = {};
      if (fvals.Cog !== undefined) entry.Cog = Number(fvals.Cog);
      if (fvals.EQ !== undefined) entry.EQ = Number(fvals.EQ);
      if (fvals.Beh !== undefined) entry.Beh = Number(fvals.Beh);
      if (Object.keys(entry).length) featuresPayload[fname] = entry;
    }
    if (Object.keys(featuresPayload).length) override.features = featuresPayload;

    // validate using zod
    const parse = OverrideSchema.safeParse(override);
    if (!parse.success) {
      setFormErrors(parse.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join('\n'));
      return;
    }

    // save via engine
    (engine as any).saveTeacherOverride(teacherId, selectedAge, override);
    setOverrideEditorVisible(false);

    // refresh verify
    setVerify(engine.verifyAgainstProfileForTeacher(selectedAge, teacherId));
  };

  const clearOverride = () => {
    if (!teacherId || !selectedAge) return;
    (engine as any).clearTeacherOverride(teacherId, selectedAge);
    setVerify(engine.verifyAgainstProfileForTeacher(selectedAge, teacherId));
    setOverrideEditorVisible(false);
  };

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', maxWidth: 900 }}>
      <h3>Age Presets</h3>
      <div style={{ display: 'flex', gap: 16 }}>
        <div style={{ minWidth: 200 }}>
          <label>Choose age range</label>
          <select value={selectedAge || ''} onChange={e => setSelectedAge(e.target.value)} style={{ width: '100%', marginTop: 8 }}>
            {ages.map(a => <option key={a} value={a}>{a}</option>)}
          </select>

          <div style={{ marginTop: 12 }}>
            <button onClick={handleSelect} style={{ marginRight: 8 }}>Use for teacher</button>
            {teacherId && (
              <>
                <button onClick={openEditor} style={{ marginRight: 8 }}>{currentOverride ? 'Edit override' : 'Add override'}</button>
                {currentOverride && <button onClick={clearOverride}>Clear override</button>}
              </>
            )}
          </div>
        </div>

        {preset && (
          <div style={{ flex: 1 }}>
            <h4>Profile</h4>
            <div>Cog: {preset.profile.Cog ?? 0}% &nbsp; EQ: {preset.profile.EQ ?? 0}% &nbsp; Beh: {preset.profile.Beh ?? 0}%</div>

            <h4 style={{ marginTop: 12 }}>Features</h4>
            <div style={{ maxHeight: 300, overflow: 'auto', border: '1px solid #ddd', padding: 8 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left' }}>Feature</th>
                    <th>Cog</th><th>EQ</th><th>Beh</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(preset.features).map(([fname, fw]: any) => (
                    <tr key={fname} style={{ borderTop: '1px solid #eee' }}>
                      <td style={{ padding: '6px 8px' }}>{fname}</td>
                      <td style={{ textAlign: 'center' }}>{fw.Cog ?? '-'}</td>
                      <td style={{ textAlign: 'center' }}>{fw.EQ ?? '-'}</td>
                      <td style={{ textAlign: 'center' }}>{fw.Beh ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {verify && (
              <>
                <h4 style={{ marginTop: 12 }}>Aggregates (feature weights → %)</h4>
                <div>Cog: {verify.aggregates.Cog}% &nbsp; EQ: {verify.aggregates.EQ}% &nbsp; Beh: {verify.aggregates.Beh}%</div>
                <h5 style={{ marginTop: 8 }}>Profile vs Aggregates (diff)</h5>
                <div>Cog: {verify.diffs.Cog} &nbsp; EQ: {verify.diffs.EQ} &nbsp; Beh: {verify.diffs.Beh}</div>
              </>
            )}

            {overrideEditorVisible && (
              <div style={{ marginTop: 12 }}>
                <h5>Override Editor (form)</h5>

                <div style={{ display: 'flex', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <h6>Profile (percent values 0-100)</h6>
                    <label>Cog: <input type="number" value={profileForm.Cog ?? ''} onChange={e => setProfileForm(prev => ({ ...prev, Cog: e.target.value === '' ? undefined : Number(e.target.value) }))} /></label>
                    <br />
                    <label>EQ: <input type="number" value={profileForm.EQ ?? ''} onChange={e => setProfileForm(prev => ({ ...prev, EQ: e.target.value === '' ? undefined : Number(e.target.value) }))} /></label>
                    <br />
                    <label>Beh: <input type="number" value={profileForm.Beh ?? ''} onChange={e => setProfileForm(prev => ({ ...prev, Beh: e.target.value === '' ? undefined : Number(e.target.value) }))} /></label>
                  </div>

                  <div style={{ flex: 2 }}>
                    <h6>Feature overrides (leave blank to keep preset)</h6>
                    <div style={{ maxHeight: 280, overflow: 'auto', border: '1px solid #eee', padding: 8 }}>
                      {Object.entries(featureForm).map(([fname, fvals]) => (
                        <div key={fname} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0' }}>
                          <div style={{ width: 220 }}>{fname}</div>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <input style={{ width: 80 }} placeholder="Cog" type="number" value={fvals.Cog ?? ''} onChange={e => setFeatureForm(prev => ({ ...prev, [fname]: { ...(prev[fname] || {}), Cog: e.target.value === '' ? undefined : Number(e.target.value) } }))} />
                            <input style={{ width: 80 }} placeholder="EQ" type="number" value={fvals.EQ ?? ''} onChange={e => setFeatureForm(prev => ({ ...prev, [fname]: { ...(prev[fname] || {}), EQ: e.target.value === '' ? undefined : Number(e.target.value) } }))} />
                            <input style={{ width: 80 }} placeholder="Beh" type="number" value={fvals.Beh ?? ''} onChange={e => setFeatureForm(prev => ({ ...prev, [fname]: { ...(prev[fname] || {}), Beh: e.target.value === '' ? undefined : Number(e.target.value) } }))} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {formErrors && <div style={{ color: 'crimson', whiteSpace: 'pre-wrap', marginTop: 8 }}>{formErrors}</div>}

                <div style={{ marginTop: 8 }}>
                  <button onClick={saveOverride} style={{ marginRight: 8 }}>Save override</button>
                  <button onClick={() => setOverrideEditorVisible(false)} style={{ marginRight: 8 }}>Cancel</button>
                  <button onClick={clearOverride}>Clear override</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgePresetSelector;

