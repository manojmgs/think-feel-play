/**
 * ConsentCheckboxes - Granular Consent Collection
 *
 * COPPA/GDPR Compliance: Explicit opt-in consent for each data type
 *
 * Features:
 * - Required consent: Learning analytics (core functionality)
 * - Optional consent: Weekly reports, School sharing, Future AI features
 * - Parent confirmation checkbox
 * - Cannot proceed without required consents
 *
 * Based on guidelines Section 5: Consent Requirements
 */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Check, Info, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';

interface ConsentCheckboxesProps {
  onComplete: (consents: ConsentSettings) => void;
  onBack?: () => void;
}

export interface ConsentSettings {
  learningAnalytics: boolean; // Required
  weeklyReports: boolean; // Optional
  schoolSharing: boolean; // Optional
  futureAIFeatures: boolean; // Optional
  isParentGuardian: boolean; // Required
  timestamp: string;
}

interface ConsentOption {
  id: keyof Omit<ConsentSettings, 'timestamp'>;
  title: string;
  description: string;
  required: boolean;
  defaultChecked: boolean;
}

const CONSENT_OPTIONS: ConsentOption[] = [
  {
    id: 'learningAnalytics',
    title: 'Learning Analytics',
    description: 'Allow us to track game progress and learning patterns to personalize your child\'s experience and show you their development.',
    required: true,
    defaultChecked: true,
  },
  {
    id: 'weeklyReports',
    title: 'Weekly Progress Reports',
    description: 'Receive email summaries of your child\'s learning progress, achievements, and recommended activities.',
    required: false,
    defaultChecked: true,
  },
  {
    id: 'schoolSharing',
    title: 'Share with School/Teacher',
    description: 'Allow sharing progress data with your child\'s school or teacher if they use pequeMente in the classroom.',
    required: false,
    defaultChecked: false,
  },
  {
    id: 'futureAIFeatures',
    title: 'AI-Powered Insights (Future)',
    description: 'When available, allow AI to generate personalized learning insights and recommendations. You can change this later.',
    required: false,
    defaultChecked: false,
  },
];

export function ConsentCheckboxes({ onComplete, onBack }: ConsentCheckboxesProps) {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();

  const [consents, setConsents] = useState<Omit<ConsentSettings, 'timestamp'>>({
    learningAnalytics: true,
    weeklyReports: true,
    schoolSharing: false,
    futureAIFeatures: false,
    isParentGuardian: false,
  });

  const handleConsentChange = (id: keyof Omit<ConsentSettings, 'timestamp'>, checked: boolean) => {
    feedbackClick();
    setConsents(prev => ({ ...prev, [id]: checked }));
  };

  const handleContinue = async () => {
    // Validate required consents
    if (!consents.learningAnalytics) {
      feedbackError();
      return;
    }

    if (!consents.isParentGuardian) {
      feedbackError();
      return;
    }

    feedbackSuccess();

    const consentSettings: ConsentSettings = {
      ...consents,
      timestamp: new Date().toISOString(),
    };

    // Store consent in localStorage for audit trail
    try {
      localStorage.setItem('pequemente_consent_settings', JSON.stringify(consentSettings));
    } catch (e) {
      console.error('Failed to store consent settings:', e);
    }

    // Persist consent pre-auth to MariaDB (pending_consents) so it can be linked after sign-in.
    // This is best-effort: if it fails, we still continue but FTUE may require re-consent later.
    try {
      const { ApiClient } = await import('@/services/api/ApiClient');
      const ftueRaw = localStorage.getItem('pequemente_ftue_state');
      const ftueEmail = (() => {
        try {
          const parsed = ftueRaw ? (JSON.parse(ftueRaw) as { parentEmail?: string | null }) : null;
          return parsed?.parentEmail || null;
        } catch {
          return null;
        }
      })();

      // Email is required by pending endpoint. If absent, skip silently.
      if (ftueEmail && typeof ftueEmail === 'string') {
        void ApiClient.pending.saveConsent({
          email: ftueEmail,
          consent: consentSettings as unknown as Record<string, unknown>,
          acceptedAt: consentSettings.timestamp,
        });
      }
    } catch (e) {
      console.warn('Pending consent save skipped:', e);
    }

    onComplete(consentSettings);
  };

  const canProceed = consents.learningAnalytics && consents.isParentGuardian;

  return (
    <div className="min-h-screen flex flex-col p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md mx-auto"
      >
        {/* Header - Compact for mobile */}
        <div className="text-center mb-5">
          <div className="w-14 h-14 mx-auto bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
            <Shield className="w-7 h-7 text-amber-600" />
          </div>
          <h1 className="text-xl font-black text-foreground">Your Consent Choices</h1>
          <p className="text-xs text-muted-foreground mt-1">
            Choose what data we can collect and how we use it
          </p>
        </div>

        {/* Consent Options - Card style with better touch targets */}
        <div className="space-y-2.5 mb-4">
          {CONSENT_OPTIONS.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * index }}
              onClick={() => !option.required && handleConsentChange(option.id, !consents[option.id])}
              className={`p-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                consents[option.id]
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 shadow-sm'
                  : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-all ${
                  consents[option.id] 
                    ? 'bg-green-500 text-white shadow-sm' 
                    : 'bg-gray-100 border-2 border-gray-300'
                }`}>
                  {consents[option.id] && <Check className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <label
                    htmlFor={option.id}
                    className="font-semibold text-foreground cursor-pointer flex items-center gap-2 text-sm"
                  >
                    <span className="truncate">{option.title}</span>
                    {option.required && (
                      <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-bold flex-shrink-0">
                        Required
                      </span>
                    )}
                  </label>
                  <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                    {option.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Parent Confirmation - Prominent card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={() => handleConsentChange('isParentGuardian', !consents.isParentGuardian)}
          className={`p-4 rounded-xl border-2 mb-4 cursor-pointer active:scale-[0.98] transition-all duration-200 ${
            consents.isParentGuardian
              ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-400 shadow-md'
              : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
              consents.isParentGuardian 
                ? 'bg-green-500 text-white shadow-sm' 
                : 'bg-amber-200 border-2 border-amber-400'
            }`}>
              {consents.isParentGuardian ? (
                <Check className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-700" />
              )}
            </div>
            <div className="flex-1">
              <label
                htmlFor="isParentGuardian"
                className="font-bold text-foreground cursor-pointer text-sm"
              >
                I confirm I am the parent or legal guardian
              </label>
              <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                I have the authority to consent on behalf of my child and have read the privacy policy.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Info Note - Compact */}
        <div className="bg-blue-50/80 border border-blue-200 rounded-lg p-2.5 mb-4">
          <p className="text-[11px] text-blue-700 flex items-start gap-2">
            <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
            <span>
              You can change these settings anytime from your <strong>Parent Dashboard</strong>.
              We'll ask again before collecting any new types of data.
            </span>
          </p>
        </div>

        {/* Continue Button - Large touch target */}
        <Button
          onClick={handleContinue}
          disabled={!canProceed}
          size="lg"
          className={`w-full h-14 text-base font-bold rounded-xl transition-all duration-300 ${
            canProceed 
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg active:scale-[0.98]' 
              : 'opacity-60'
          }`}
        >
          {canProceed ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              Confirm & Continue
            </>
          ) : (
            'Please confirm you are a parent ↑'
          )}
        </Button>

        {/* Back button */}
        {onBack && (
          <button
            onClick={onBack}
            className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground"
          >
            ← Back
          </button>
        )}
      </motion.div>
    </div>
  );
}

export default ConsentCheckboxes;
