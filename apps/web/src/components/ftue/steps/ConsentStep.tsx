import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { consentStore } from '@/services/storage/consentStore';
import { getCurrentConsentVersion } from '@/constants/consent';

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
  onComplete: (settings: ConsentStepSettings & { acceptedAt: string; locale: string }) => void;
  onBack?: () => void;
}

const DEFAULT_SETTINGS: ConsentStepSettings = {
  essential: true,
  analytics: false,
  aiInsights: false,
  marketingEmail: false,
};

function buildConsentPayload(settings: ConsentStepSettings, language: string, acceptedAt: string): Parameters<typeof consentStore.save>[0] {
  return {
    consentVersion: getCurrentConsentVersion(),
    essential: true,
    analyticsEnabled: settings.analytics,
    aiInsightsEnabled: settings.aiInsights,
    marketingEmail: settings.marketingEmail,
    isParentGuardian: true,
    acceptedAt,
    locale: language,
    weeklyReports: false,
    schoolSharing: false,
  };
}

/** Prompt-aligned 4-tier consent step with IndexedDB hard-block on save failure. */
export function ConsentStep({ language, childName = 'your child', onComplete, onBack }: ConsentStepProps) {
  const [settings, setSettings] = useState<ConsentStepSettings>(DEFAULT_SETTINGS);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!settings.essential) {
      setError('Essential consent is required to use the app.');
      return;
    }

    setSaving(true);
    setError(null);
    const acceptedAt = new Date().toISOString();
    const payload = buildConsentPayload(settings, language, acceptedAt);

    try {
      await consentStore.save(payload);
    } catch (err) {
      console.error('[FTUE] Consent IndexedDB write failed:', err);
      setError('Storage unavailable — check your browser settings.');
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
            <h2 className="text-2xl font-black text-slate-900">Consent for {childName}</h2>
            <p className="text-sm text-slate-600">Choose what we can store and use during thinking sessions.</p>
          </div>

          <div className="space-y-3">
            <ConsentToggle label="Essential — save progress on this device" checked disabled />
            <ConsentToggle label="Analytics — help improve the app" checked={settings.analytics} onChange={(checked) => setSettings((prev) => ({ ...prev, analytics: checked }))} />
            <ConsentToggle label="AI insights — generate parent observations" checked={settings.aiInsights} onChange={(checked) => setSettings((prev) => ({ ...prev, aiInsights: checked }))} />
            <ConsentToggle label="Marketing email — send product tips and updates" checked={settings.marketingEmail} onChange={(checked) => setSettings((prev) => ({ ...prev, marketingEmail: checked }))} />
          </div>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <div className="grid gap-3 sm:grid-cols-2">
            <Button onClick={handleSave} disabled={saving} className="min-h-12 rounded-2xl bg-sky-600 text-white hover:bg-sky-700">
              Save consent
            </Button>
            <Button onClick={onBack} variant="outline" className="min-h-12 rounded-2xl border-2">
              Back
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
}

function ConsentToggle({ label, checked, disabled = false, onChange }: ConsentToggleProps) {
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
        <span className="text-xs font-bold text-slate-500">{disabled ? 'Required' : checked ? 'On' : 'Off'}</span>
      </div>
    </button>
  );
}


