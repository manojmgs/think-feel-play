/**
 * Guest Demo Flow
 *
 * Local-first showroom flow for kid, parent, and teacher personas.
 * Demo never requires account creation and must continue even when the
 * network, Firebase, or the backend are unavailable.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { RoleSelection, type UserRole } from './RoleSelection';
import { toast } from '@/hooks/use-toast';
import type { AgeGroup } from '@/modules/kid-theme';
import { useLanguage } from '@/contexts/LanguageContext';
import { getDemoProfileIdentity } from '@/services/demoLoader';
import { FTUE_STORAGE_KEYS, FtueRole } from './ftue.constants';
import { DEMO_SESSION_SCHEMA_VERSION, type DemoSessionMetadata } from './ftueState';
import { browserStorage } from '@/components/game/_platform/infra/BrowserLocalStorageAdapter';
import { createDemoKidSession } from '@/services/storage/demoKidStore';
import {
  DemoStartScreen,
  type DemoStartScreenSubmitPayload,
} from './demo/DemoStartScreen';
import {
  detectCountryCode,
  detectDemoDeviceType,
  getRepresentativeAge,
  startDemoSession,
} from '@/services/demo/demoSessionApi';

interface GuestDemoFlowProps {
  onDemoComplete: (role: UserRole) => void;
  onCancel: () => void;
}

type Step = 'role-select' | 'kid-start';

const DEFAULT_DEMO_AGE = 6;
const DEFAULT_DEMO_AGE_GROUP: AgeGroup = '5-7';
const DEMO_METADATA_KEY = FTUE_STORAGE_KEYS.demoMetadata;
const DEMO_SESSION_ACTIVE_KEY = FTUE_STORAGE_KEYS.demoSessionActive;
const DEMO_LOCAL_ONLY_KEY = FTUE_STORAGE_KEYS.demoLocalOnly;
const DEMO_INVITE_DISMISSED_KEY = FTUE_STORAGE_KEYS.demoInviteDismissed;

interface DemoSessionMetadataOptions {
  analyticsId?: string | null;
  cloudSessionId?: string | null;
  childNickname?: string;
  language?: string;
}

export async function persistDemoSessionMetadata(
  role: UserRole,
  age: number,
  ageGroup: AgeGroup,
  options?: DemoSessionMetadataOptions,
): Promise<DemoSessionMetadata> {
  const identity = await getDemoProfileIdentity(role);
  const demoMetadata = {
    schemaVersion: DEMO_SESSION_SCHEMA_VERSION,
    role,
    originalRole: role,
    currentView: role,
    age,
    ageGroup,
    createdAt: new Date().toISOString(),
    isDemo: true,
    localOnly: true,
    demoProfileId: identity.demoProfileId,
    demoDisplayName: identity.demoDisplayName,
    demo_session_id: options?.cloudSessionId ?? undefined,
    childNickname: options?.childNickname,
    analyticsId: options?.analyticsId ?? undefined,
    cloudSessionId: options?.cloudSessionId ?? undefined,
    language: options?.language,
  } satisfies DemoSessionMetadata;

  browserStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(demoMetadata));

  try {
    sessionStorage.setItem(DEMO_SESSION_ACTIVE_KEY, 'true');
    sessionStorage.setItem(DEMO_LOCAL_ONLY_KEY, 'true');
    sessionStorage.removeItem(DEMO_INVITE_DISMISSED_KEY);
  } catch {
    // ignore
  }

  browserStorage.setItem(FTUE_STORAGE_KEYS.demoVerified, 'true');
  browserStorage.setItem(FTUE_STORAGE_KEYS.demoPolicyAccepted, 'true');

  return demoMetadata;
}

export function GuestDemoFlow({ onDemoComplete, onCancel }: GuestDemoFlowProps) {
  const [step, setStep] = useState<Step>('role-select');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const { language } = useLanguage();

  const persistDemoSession = async (
    role: UserRole,
    age: number,
    ageGroup: AgeGroup,
    options?: DemoSessionMetadataOptions,
  ) => {
    await persistDemoSessionMetadata(role, age, ageGroup, options);
  };

  const startLocalDemo = async (
    role: UserRole,
    age = DEFAULT_DEMO_AGE,
    ageGroup = DEFAULT_DEMO_AGE_GROUP,
    options?: DemoSessionMetadataOptions,
  ) => {
    await persistDemoSession(role, age, ageGroup, options);
    toast({
      title: 'Demo ready',
      description: role === FtueRole.Kid
        ? 'Your child demo is ready on this device, even without a connection.'
        : 'Your demo dashboard is ready on this device, even without a connection.',
    });
    onDemoComplete(role);
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    if (role === FtueRole.Kid) {
      setStep('kid-start');
      return;
    }

    void startLocalDemo(role);
  };

  const handleBackToRoleSelect = () => {
    setStep('role-select');
  };

  const handleKidDemoStart = async (payload: DemoStartScreenSubmitPayload) => {
    const representativeAge = getRepresentativeAge(payload.ageBand);
    const sessionToken = crypto.randomUUID();

    await createDemoKidSession(payload.childNickname, payload.ageBand);

    const sessionResult = await startDemoSession({
      sessionToken,
      childNickname: payload.childNickname,
      ageBand: payload.ageBand,
      email: payload.email,
      crossDeviceConsent: payload.crossDeviceConsent,
      marketingConsent: payload.marketingConsent,
      countryCode: detectCountryCode(),
      deviceType: detectDemoDeviceType(),
      language,
      demoType: 'kid',
    });

    await startLocalDemo(FtueRole.Kid, representativeAge, payload.ageBand, {
      analyticsId: sessionResult.data?.analyticsId ?? null,
      cloudSessionId: sessionResult.data?.sessionId ?? null,
      childNickname: payload.childNickname,
      language,
    });
  };

  return (
    <AnimatePresence mode="wait">
      {step === 'role-select' && (
        <motion.div
          key="role-select"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <RoleSelection onRoleSelect={handleRoleSelect} />
          <button
            onClick={onCancel}
            className="fixed top-4 left-4 z-50 text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
        </motion.div>
      )}

      {step === 'kid-start' && selectedRole === FtueRole.Kid && (
        <motion.div
          key="kid-start"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <DemoStartScreen onStart={handleKidDemoStart} onBack={handleBackToRoleSelect} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type { UserRole };
