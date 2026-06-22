import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatFtueComplianceText, getFtueComplianceCopy, getTeacherConsentCopy } from '../ftueComplianceCopy';
import {
  FtueConsentSaveError,
  buildFtueConsentAuditPayload,
  buildFtueConsentRecord,
  saveFtueConsentWithDualGate,
} from '@/services/ftue/ftueConsentGate';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';

/** Four-tier consent settings for the prompt-aligned FTUE step. */
export interface ConsentStepSettings {
  essential: boolean;
  analytics: boolean;
  aiInsights: boolean;
  marketingEmail: boolean;
}

interface ConsentStepProps {
  language: string;
  childName?: string;
  isParentGuardian?: boolean;
  onComplete: (settings: ConsentStepSettings & { acceptedAt: string; locale: string }) => void;
  onBack?: () => void;
}

const DEFAULT_SETTINGS: ConsentStepSettings = {
  essential: true,
  analytics: false,
  aiInsights: false,
  marketingEmail: false,
};

/** Prompt-aligned 4-tier consent step with IndexedDB hard-block on save failure. */
export function ConsentStep({ language, childName = 'your child', isParentGuardian = true, onComplete, onBack }: ConsentStepProps) {
  const copy = isParentGuardian ? getFtueComplianceCopy(language).consentStep : getTeacherConsentCopy(language);
  const displayChildName = childName === 'your child' ? (language === 'hi' ? 'आपके बच्चे' : childName) : childName;
  const [settings, setSettings] = useState<ConsentStepSettings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!settings.essential) {
      setError(copy.essentialRequiredError);
      return;
    }

    setSaving(true);
    setError(null);
    const acceptedAt = new Date().toISOString();
    const record = buildFtueConsentRecord({
      analyticsEnabled: settings.analytics,
      aiInsightsEnabled: settings.aiInsights,
      marketingEmail: settings.marketingEmail,
      isParentGuardian,
      acceptedAt,
      locale: language,
    });
    const payload = buildFtueConsentAuditPayload({
      acceptedAt,
      locale: language,
      personaRole: isParentGuardian ? 'parent' : 'teacher',
    });

    try {
      await saveFtueConsentWithDualGate(record, payload);
    } catch (err) {
      console.error('[FTUE] Consent dual-gate save failed:', err);
      setError(err instanceof FtueConsentSaveError && err.kind === 'cloud'
        ? copy.cloudUnavailableError
        : copy.storageUnavailableError);
      setSaving(false);
      return;
    }

    onComplete({ ...settings, acceptedAt, locale: language });
  };

  return (
    <div className="min-h-[100dvh] flex items-center justify-center p-4">
      <Card className="w-full max-w-xl rounded-3xl border-2 border-sky-200 bg-white/95 p-6 shadow-xl">
        <div className="space-y-5">
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-black text-slate-900">{formatFtueComplianceText(copy.title, { childName: displayChildName })}</h2>
            <p className="text-sm text-slate-600">{copy.subtitle}</p>
          </div>

          <div className="space-y-3">
            <ConsentToggle label={copy.essential} checked disabled requiredLabel={copy.required} onLabel={copy.on} offLabel={copy.off} />
            <ConsentToggle label={copy.analytics} checked={settings.analytics} onChange={(checked) => setSettings((prev) => ({ ...prev, analytics: checked }))} requiredLabel={copy.required} onLabel={copy.on} offLabel={copy.off} />
            <ConsentToggle label={copy.aiInsights} checked={settings.aiInsights} onChange={(checked) => setSettings((prev) => ({ ...prev, aiInsights: checked }))} requiredLabel={copy.required} onLabel={copy.on} offLabel={copy.off} />
            <ConsentToggle label={copy.marketingEmail} checked={settings.marketingEmail} onChange={(checked) => setSettings((prev) => ({ ...prev, marketingEmail: checked }))} requiredLabel={copy.required} onLabel={copy.on} offLabel={copy.off} />
          </div>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={handleSave} disabled={saving} className="min-h-12 rounded-2xl bg-sky-600 text-white hover:bg-sky-700">
              {copy.saveConsent}
            </Button>
            <Button onClick={onBack} variant="outline" className="min-h-12 rounded-2xl border-2">
              {copy.back}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

interface ConsentToggleProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  requiredLabel: string;
  onLabel: string;
  offLabel: string;
}

function ConsentToggle({ label, checked, disabled = false, onChange, requiredLabel, onLabel, offLabel }: ConsentToggleProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={`w-full rounded-2xl border-2 p-4 text-left transition-colors ${
        checked ? 'border-sky-500 bg-sky-50' : 'border-slate-200 bg-white'
      } ${disabled ? 'cursor-default opacity-90' : 'hover:border-slate-300'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-slate-900">{label}</span>
        <span className="text-xs font-bold text-slate-500">{disabled ? requiredLabel : checked ? onLabel : offLabel}</span>
      </div>
    </button>
  );
}


