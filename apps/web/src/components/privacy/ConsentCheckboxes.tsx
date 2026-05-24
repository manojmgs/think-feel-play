import { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Check, Info, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeviceFeedback } from '@/hooks/useDeviceFeedback';
import { safeReadJson, safeWriteJson } from '@/lib/safeStorage';

interface ConsentCheckboxesProps {
  onComplete: (consents: ConsentSettings) => void;
  onBack?: () => void;
}

export interface ConsentSettings {
  learningAnalytics: boolean;
  weeklyReports: boolean;
  schoolSharing: boolean;
  futureAIFeatures: boolean;
  marketingEmail?: boolean;
  isParentGuardian: boolean;
  timestamp: string;
}

type ConsentDraft = Omit<ConsentSettings, 'timestamp'>;

type ConsentOptionId = keyof Pick<ConsentDraft, 'learningAnalytics' | 'weeklyReports' | 'schoolSharing' | 'futureAIFeatures' | 'marketingEmail'>;

interface ConsentOption {
  id: ConsentOptionId;
  title: string;
  description: string;
  required: boolean;
  defaultChecked: boolean;
}

const CONSENT_SETTINGS_KEY = 'pequemente_consent_settings';
const FTUE_STATE_KEY = 'pequemente_ftue_state';

const CONSENT_OPTIONS: ConsentOption[] = [
  { id: 'learningAnalytics', title: 'Learning Analytics', description: 'Allow us to track game progress and learning patterns to personalize your child\'s experience and show you their development.', required: true, defaultChecked: true },
  { id: 'weeklyReports', title: 'Weekly Progress Reports', description: 'Receive email summaries of your child\'s learning progress, achievements, and recommended activities.', required: false, defaultChecked: true },
  { id: 'schoolSharing', title: 'Share with School/Teacher', description: 'Allow sharing progress data with your child\'s school or teacher if they use pequeMente in the classroom.', required: false, defaultChecked: false },
  { id: 'futureAIFeatures', title: 'AI-Powered Insights (Future)', description: 'When available, allow AI to generate personalized learning insights and recommendations. You can change this later.', required: false, defaultChecked: false },
  { id: 'marketingEmail', title: 'Marketing Email', description: 'Receive occasional product tips and updates from pequeMente.', required: false, defaultChecked: false },
];

const DEFAULT_CONSENTS: ConsentDraft = {
  learningAnalytics: true,
  weeklyReports: true,
  schoolSharing: false,
  futureAIFeatures: false,
  marketingEmail: false,
  isParentGuardian: false,
};

/** Consent capture with storage-safe persistence and an explicit parent confirmation step. */
export function ConsentCheckboxes({ onComplete, onBack }: ConsentCheckboxesProps) {
  const { feedbackClick, feedbackSuccess, feedbackError } = useDeviceFeedback();
  const [consents, setConsents] = useState<ConsentDraft>(DEFAULT_CONSENTS);

  const canProceed = consents.learningAnalytics && consents.isParentGuardian;

  const handleConsentChange = (id: ConsentOptionId | 'isParentGuardian', checked: boolean) => {
    feedbackClick();
    setConsents((prev) => ({ ...prev, [id]: checked }));
  };

  const handleContinue = async () => {
    if (!canProceed) {
      feedbackError();
      return;
    }

    const consentSettings: ConsentSettings = { ...consents, timestamp: new Date().toISOString() };
    feedbackSuccess();
    safeWriteJson(CONSENT_SETTINGS_KEY, consentSettings);

    try {
      const ftueState = safeReadJson<{ parentEmail?: string | null } | null>(FTUE_STATE_KEY, null);
      const email = ftueState?.parentEmail;
      if (typeof email === 'string' && email.length > 0) {
        const { ApiClient } = await import('@/services/api/ApiClient');
        void ApiClient.pending.saveConsent({
          email,
          consent: consentSettings as unknown as Record<string, unknown>,
          acceptedAt: consentSettings.timestamp,
        });
      }
    } catch (error) {
      console.warn('Pending consent save skipped:', error);
    }

    onComplete(consentSettings);
  };

  return (
    <div className="min-h-screen flex flex-col p-4 safe-area-inset">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md mx-auto">
        <ConsentHeader />
        <ConsentOptionList options={CONSENT_OPTIONS} consents={consents} onToggle={handleConsentChange} />
        <ParentGuardianCard isChecked={consents.isParentGuardian} onToggle={handleConsentChange} />
        <InfoBanner />
        <ConsentFooter canProceed={canProceed} onContinue={handleContinue} onBack={onBack} />
      </motion.div>
    </div>
  );
}

function ConsentHeader() {
  return (
    <div className="text-center mb-5">
      <div className="w-14 h-14 mx-auto bg-gradient-to-br from-amber-100 to-orange-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
        <Shield className="w-7 h-7 text-amber-600" />
      </div>
      <h1 className="text-xl font-black text-foreground">Your Consent Choices</h1>
      <p className="text-xs text-muted-foreground mt-1">Choose what data we can collect and how we use it</p>
    </div>
  );
}

function ConsentOptionList({ options, consents, onToggle }: { options: ConsentOption[]; consents: ConsentDraft; onToggle: (id: ConsentOptionId | 'isParentGuardian', checked: boolean) => void; }) {
  return (
    <div className="space-y-2.5 mb-4">
      {options.map((option, index) => (
        <motion.div key={option.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * index }} onClick={() => !option.required && onToggle(option.id, !consents[option.id])} className={`p-3.5 rounded-xl border-2 transition-all duration-200 cursor-pointer active:scale-[0.98] ${consents[option.id] ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-300 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'}`}>
          <ConsentOptionRow option={option} checked={consents[option.id]} />
        </motion.div>
      ))}
    </div>
  );
}

function ConsentOptionRow({ option, checked }: { option: ConsentOption; checked: boolean; }) {
  return (
    <div className="flex items-start gap-3">
      <div className={`w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 transition-all ${checked ? 'bg-green-500 text-white shadow-sm' : 'bg-gray-100 border-2 border-gray-300'}`}>
        {checked && <Check className="w-4 h-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-semibold text-foreground flex items-center gap-2 text-sm">
          <span className="truncate">{option.title}</span>
          {option.required && <span className="text-[10px] bg-orange-100 text-orange-700 px-1.5 py-0.5 rounded font-bold flex-shrink-0">Required</span>}
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{option.description}</p>
      </div>
    </div>
  );
}

function ParentGuardianCard({ isChecked, onToggle }: { isChecked: boolean; onToggle: (id: ConsentOptionId | 'isParentGuardian', checked: boolean) => void; }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} onClick={() => onToggle('isParentGuardian', !isChecked)} className={`p-4 rounded-xl border-2 mb-4 cursor-pointer active:scale-[0.98] transition-all duration-200 ${isChecked ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-400 shadow-md' : 'bg-gradient-to-r from-amber-50 to-yellow-50 border-amber-300'}`}>
      <div className="flex items-start gap-3">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${isChecked ? 'bg-green-500 text-white shadow-sm' : 'bg-amber-200 border-2 border-amber-400'}`}>
          {isChecked ? <Check className="w-5 h-5" /> : <AlertTriangle className="w-4 h-4 text-amber-700" />}
        </div>
        <div className="flex-1">
          <div className="font-bold text-foreground text-sm">I confirm I am the parent or legal guardian</div>
          <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">I have the authority to consent on behalf of my child and have read the privacy policy.</p>
        </div>
      </div>
    </motion.div>
  );
}

function InfoBanner() {
  return (
    <div className="bg-blue-50/80 border border-blue-200 rounded-lg p-2.5 mb-4">
      <p className="text-[11px] text-blue-700 flex items-start gap-2"><Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" /><span>You can change these settings anytime from your <strong>Parent Dashboard</strong>. We'll ask again before collecting any new types of data.</span></p>
    </div>
  );
}

function ConsentFooter({ canProceed, onContinue, onBack }: { canProceed: boolean; onContinue: () => void | Promise<void>; onBack?: () => void; }) {
  return (
    <>
      <Button onClick={onContinue} disabled={!canProceed} size="lg" className={`w-full h-14 text-base font-bold rounded-xl transition-all duration-300 ${canProceed ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-lg active:scale-[0.98]' : 'opacity-60'}`}>
        {canProceed ? <><Check className="w-5 h-5 mr-2" />Confirm & Continue</> : 'Please confirm you are a parent ↑'}
      </Button>
      {onBack && <button onClick={onBack} className="block mx-auto mt-4 text-sm text-muted-foreground hover:text-foreground">← Back</button>}
    </>
  );
}

