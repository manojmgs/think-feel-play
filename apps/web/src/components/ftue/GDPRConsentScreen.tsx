/**
 * GDPRConsentScreen — 3-layer GDPR consent (Sprint 3).
 *
 * Layer 1 — Essential (required, cannot proceed without)
 * Layer 2 — Analytics (optional toggle, OFF by default)
 * Layer 3 — AI Insights (explicit opt-in, OFF by default)
 *
 * GDPR rules:
 * - Written to IndexedDB BEFORE calling onComplete
 * - If IndexedDB write fails → BLOCK FTUE (show error, user stays on this screen)
 * - All language is plain and honest
 * - Consent version and locale recorded
 *
 * @see doc/ftue/07_gdpr_compliance_audit.md §Layered Consent Model
 * @module components/ftue/GDPRConsentScreen
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Info, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  FtueConsentSaveError,
  buildFtueConsentAuditPayload,
  buildFtueConsentRecord,
  saveFtueConsentWithDualGate,
} from '@/services/ftue/ftueConsentGate';
import { getFtueComplianceCopy } from './ftueComplianceCopy';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GDPRConsentResult {
  essential: true;
  analyticsEnabled: boolean;
  aiInsightsEnabled: boolean;
  isParentGuardian: boolean;
  weeklyReports: boolean;
  schoolSharing: boolean;
  consentVersion: string;
  locale: string;
  acceptedAt: string;
}

interface GDPRConsentScreenProps {
  language: string;
  onComplete: (result: GDPRConsentResult) => void;
  onBack?: () => void;
}

// ─── Layer config ─────────────────────────────────────────────────────────────

interface ConsentLayer {
  id: 'essential' | 'analytics' | 'aiInsights';
  title: string;
  description: string;
  required: boolean;
  defaultEnabled: boolean;
  icon: string;
  detail: string;
}

const CONSENT_LAYERS: ConsentLayer[] = [
  {
    id: 'essential',
    title: 'Essential — Session Progress',
    description: 'We store your child\'s thinking progress on this device to personalise their sessions.',
    detail: 'This data stays on your device unless you create an account. Required for the platform to work.',
    required: true,
    defaultEnabled: true,
    icon: '🔒',
  },
  {
    id: 'analytics',
    title: 'Anonymous Analytics',
    description: 'Help us improve — share anonymous session patterns with our team.',
    detail: 'No names, no personal details. Only aggregated data like "children aged 8-10 spent 12 minutes on empathy questions." You can turn this off at any time.',
    required: false,
    defaultEnabled: false,
    icon: '📊',
  },
  {
    id: 'aiInsights',
    title: 'AI-Generated Insights',
    description: 'Enable AI-generated insights in your parent dashboard.',
    detail: 'Our AI analyses your child\'s thinking patterns to generate personalised observations. This is never used for advertising. Always off for children under 8 without explicit opt-in.',
    required: false,
    defaultEnabled: false,
    icon: '🧠',
  },
];

// ─── Layer card ───────────────────────────────────────────────────────────────

function LayerCard({
  layer,
  enabled,
  onChange,
}: {
  layer: ConsentLayer;
  enabled: boolean;
  onChange: (value: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`rounded-2xl border-2 transition-colors ${
      enabled
        ? layer.required
          ? 'border-primary bg-primary/5'
          : 'border-green-400 bg-green-50 dark:bg-green-950/20'
        : 'border-border bg-background'
    }`}>
      <div className="flex items-start gap-3 p-4">
        <span className="text-2xl mt-0.5">{layer.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-foreground text-sm">{layer.title}</p>
            {layer.required ? (
              <span className="text-xs bg-primary/10 text-primary rounded-full px-2 py-0.5 font-bold whitespace-nowrap">
                Required
              </span>
            ) : (
              <button
                role="switch"
                aria-checked={enabled}
                onClick={() => onChange(!enabled)}
                className={`w-12 h-6 rounded-full transition-colors relative flex-shrink-0 ${
                  enabled ? 'bg-green-400' : 'bg-muted'
                }`}
                aria-label={`Toggle ${layer.title}`}
              >
                <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all ${
                  enabled ? 'left-7' : 'left-1'
                }`} />
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
            {layer.description}
          </p>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-primary mt-2 hover:underline"
          >
            {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {expanded ? /* i18n */ 'Less detail' : 'More detail'}
          </button>
          {expanded && (
            <motion.p
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="text-xs text-muted-foreground mt-2 leading-relaxed bg-muted/50 rounded-lg p-3"
            >
              {layer.detail}
            </motion.p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

/** GDPR 3-layer consent screen. Writes to IndexedDB before calling onComplete. */
export function GDPRConsentScreen({ language, onComplete, onBack }: GDPRConsentScreenProps) {
  const { t } = useLanguage();
  const consentCopy = getFtueComplianceCopy(language).consentStep;
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [aiInsightsEnabled, setAiInsightsEnabled] = useState(false);
  const [isParentGuardian, setIsParentGuardian] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const canProceed = isParentGuardian;

  const handleAccept = async () => {
    if (!canProceed || saving) return;
    setSaving(true);
    setSaveError(null);

    const acceptedAt = new Date().toISOString();
    const record = buildFtueConsentRecord({
      analyticsEnabled,
      aiInsightsEnabled,
      isParentGuardian,
      acceptedAt,
      locale: language,
    });
    const payload = buildFtueConsentAuditPayload({
      acceptedAt,
      locale: language,
    });

    try {
      await saveFtueConsentWithDualGate(record, payload);
    } catch (err) {
      console.error('[GDPRConsentScreen] Dual-gate consent save failed', err);
      setSaveError(
        err instanceof FtueConsentSaveError && err.kind === 'cloud'
          ? consentCopy.cloudUnavailableError
          : consentCopy.storageUnavailableError,
      );
      setSaving(false);
      // BLOCK — do not call onComplete
      return;
    }

    const result: GDPRConsentResult = {
      essential: true,
      analyticsEnabled,
      aiInsightsEnabled,
      isParentGuardian,
      weeklyReports: false,
      schoolSharing: false,
      consentVersion: record.consentVersion,
      locale: language,
      acceptedAt,
    };

    toast({
      title: 'Privacy settings saved',
      description: analyticsEnabled
        ? 'Thank you for helping us improve.'
        : 'Your settings are saved on your device.',
      duration: 3000,
    });

    onComplete(result);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-6 py-6 px-4 max-w-sm mx-auto"
    >
      {/* Header */}
      <div className="flex items-center gap-3">
        <Shield className="w-8 h-8 text-primary" />
        <div>
          <h1 className="text-xl font-black text-foreground">{t('common.gdpr.title')}</h1>
          <p className="text-xs text-muted-foreground">{t('common.gdpr.subtitle')}</p>
        </div>
      </div>

      {/* GDPR notice */}
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-xl px-4 py-3 flex items-start gap-2">
        <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed">
          {t('common.gdpr.info')}
        </p>
      </div>

      {/* Consent layers */}
      <div className="flex flex-col gap-3">
        {CONSENT_LAYERS.map((layer) => (
          <LayerCard
            key={layer.id}
            layer={layer}
            enabled={
              layer.id === 'essential' ? true :
              layer.id === 'analytics' ? analyticsEnabled :
              aiInsightsEnabled
            }
            onChange={
              layer.id === 'analytics'
                ? (v) => setAnalyticsEnabled(v)
                : layer.id === 'aiInsights'
                  ? (v) => setAiInsightsEnabled(v)
                  : () => {}
            }
          />
        ))}
      </div>

      {/* Parent/guardian confirmation */}
      <label className="flex items-start gap-3 cursor-pointer">
        <div
          role="checkbox"
          aria-checked={isParentGuardian}
          onClick={() => setIsParentGuardian(!isParentGuardian)}
          className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
            isParentGuardian ? 'bg-primary border-primary' : 'border-border'
          }`}
        >
          {isParentGuardian && <span className="text-white text-xs font-black">✓</span>}
        </div>
          <p className="text-sm text-foreground leading-relaxed">
          {t('common.gdpr.confirmParent')}
        </p>
      </label>

      {/* Error state */}
      {saveError && (
        <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 rounded-xl px-4 py-3 flex gap-2">
          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-xs text-red-700 dark:text-red-300">{saveError}</p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <button
          onClick={() => { void handleAccept(); }}
          disabled={!canProceed || saving}
          className="w-full py-4 rounded-2xl bg-primary text-primary-foreground font-black text-base shadow-lg disabled:opacity-50 transition-opacity"
        >
          {saving ? t('common.gdpr.saving') : t('common.gdpr.saveContinue')}
        </button>

        {!canProceed && (
          <p className="text-xs text-muted-foreground text-center">
            {t('common.gdpr.confirmParentMessage')}
          </p>
        )}

        {onBack && (
          <button
            onClick={onBack}
            className="text-sm text-muted-foreground hover:text-foreground text-center"
          >
            ← {t('common.back')}
          </button>
        )}
      </div>

      <p className="text-xs text-muted-foreground text-center">
        By continuing, you accept our{' '}
        <a href="/privacy" className="text-primary underline" target="_blank" rel="noopener noreferrer">
          Privacy Policy
        </a>
        . Consent is stored on your device and never sold.
      </p>
    </motion.div>
  );
}

