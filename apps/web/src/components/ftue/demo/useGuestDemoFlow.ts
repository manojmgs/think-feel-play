/**
 * useGuestDemoFlow - step state + orchestration for the guest demo showroom.
 *
 * Keeps the persona-routing and kid demo-session orchestration out of the
 * presentational component while preserving the local-first guarantees.
 */

import { useCallback, useState } from 'react';
import type { AgeGroup } from '@/modules/kid-theme';
import type { UserRole } from '../RoleSelection';
import { toast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { FtueRole } from '../ftue.constants';
import { createDemoKidSession } from '@/services/storage/demoKidStore';
import type { DemoStartScreenSubmitPayload } from './DemoStartScreen';
import {
  detectCountryCode,
  detectDemoDeviceType,
  getRepresentativeAge,
  startDemoSession,
} from '@/services/demo/demoSessionApi';
import {
  DEFAULT_DEMO_AGE,
  DEFAULT_DEMO_AGE_GROUP,
  persistDemoSessionMetadata,
  type DemoSessionMetadataOptions,
} from './guestDemoSession';

export type GuestDemoStep = 'role-select' | 'kid-start';

interface UseGuestDemoFlowParams {
  onDemoComplete: (role: UserRole) => void;
}

export function useGuestDemoFlow({ onDemoComplete }: UseGuestDemoFlowParams) {
  const [step, setStep] = useState<GuestDemoStep>('role-select');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const { language } = useLanguage();

  const startLocalDemo = useCallback(async (
    role: UserRole,
    age = DEFAULT_DEMO_AGE,
    ageGroup: AgeGroup = DEFAULT_DEMO_AGE_GROUP,
    options?: DemoSessionMetadataOptions,
  ) => {
    await persistDemoSessionMetadata(role, age, ageGroup, options);
    toast({
      title: 'Demo ready',
      description: role === FtueRole.Kid
        ? 'Your child demo is ready on this device, even without a connection.'
        : 'Your demo dashboard is ready on this device, even without a connection.',
    });
    onDemoComplete(role);
  }, [onDemoComplete]);

  const handleRoleSelect = useCallback((role: UserRole) => {
    setSelectedRole(role);
    if (role === FtueRole.Kid) {
      setStep('kid-start');
      return;
    }
    void startLocalDemo(role);
  }, [startLocalDemo]);

  const handleBackToRoleSelect = useCallback(() => {
    setStep('role-select');
  }, []);

  const handleKidDemoStart = useCallback(async (payload: DemoStartScreenSubmitPayload) => {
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
  }, [language, startLocalDemo]);

  return { step, selectedRole, handleRoleSelect, handleBackToRoleSelect, handleKidDemoStart };
}
