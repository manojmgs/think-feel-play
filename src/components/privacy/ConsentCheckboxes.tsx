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
import { Checkbox } from '@/components/ui/checkbox';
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

  const handleContinue = () => {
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

    onComplete(consentSettings);
  };

  const canProceed = consents.learningAnalytics && consents.isParentGuardian;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 safe-area-inset">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto bg-primary/10 rounded-full flex items-center justify-center mb-3">
            <Shield className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-2xl font-black text-foreground">Your Consent</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Choose what data we can collect and how we use it
          </p>
        </div>

        {/* Consent Options */}
        <div className="space-y-3 mb-6">
          {CONSENT_OPTIONS.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * index }}
              className={`p-4 rounded-xl border-2 transition-colors ${
                consents[option.id]
                  ? 'bg-primary/5 border-primary/30'
                  : 'bg-card border-border'
              }`}
            >
              <div className="flex items-start gap-3">
                <Checkbox
                  id={option.id}
                  checked={consents[option.id]}
                  onCheckedChange={(checked) =>
                    handleConsentChange(option.id, checked as boolean)
                  }
                  disabled={option.required && consents[option.id]}
                  className="mt-0.5"
                />
                <div className="flex-1">
                  <label
                    htmlFor={option.id}
                    className="font-medium text-foreground cursor-pointer flex items-center gap-2"
                  >
                    {option.title}
                    {option.required && (
                      <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                        Required
                      </span>
                    )}
                  </label>
                  <p className="text-xs text-muted-foreground mt-1">
                    {option.description}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Parent Confirmation */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className={`p-4 rounded-xl border-2 mb-6 ${
            consents.isParentGuardian
              ? 'bg-green-50 border-green-300'
              : 'bg-amber-50 border-amber-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <Checkbox
              id="isParentGuardian"
              checked={consents.isParentGuardian}
              onCheckedChange={(checked) =>
                handleConsentChange('isParentGuardian', checked as boolean)
              }
              className="mt-0.5"
            />
            <div className="flex-1">
              <label
                htmlFor="isParentGuardian"
                className="font-bold text-foreground cursor-pointer flex items-center gap-2"
              >
                {consents.isParentGuardian ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                )}
                I confirm I am the parent or legal guardian
              </label>
              <p className="text-xs text-muted-foreground mt-1">
                I have the authority to consent on behalf of my child and have read the privacy policy.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Info Note */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 mb-6">
          <p className="text-xs text-blue-800 flex items-start gap-2">
            <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              You can change these settings anytime in <strong>Settings → Privacy</strong>.
              We'll ask again before collecting any new types of data.
            </span>
          </p>
        </div>

        {/* Continue Button */}
        <Button
          onClick={handleContinue}
          disabled={!canProceed}
          size="lg"
          className="w-full h-14 text-lg font-bold rounded-xl"
        >
          {canProceed ? (
            <>
              <Check className="w-5 h-5 mr-2" />
              Confirm & Continue
            </>
          ) : (
            'Please complete required items'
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
