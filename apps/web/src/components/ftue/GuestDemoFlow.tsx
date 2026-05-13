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
import { AgeSelection } from './AgeSelection';
import { toast } from '@/hooks/use-toast';
import type { AgeGroup } from '@/contexts/ThemeContext';
import { getDemoProfileIdentity } from '@/services/demoLoader';
import { FTUE_STORAGE_KEYS, FtueRole } from './ftue.constants';
import { DEMO_SESSION_SCHEMA_VERSION, type DemoSessionMetadata } from './ftueState';

interface GuestDemoFlowProps {
  onDemoComplete: (role: UserRole) => void;
  onCancel: () => void;
}

type Step = 'role-select' | 'age-select';

const DEFAULT_DEMO_AGE = 6;
const DEFAULT_DEMO_AGE_GROUP: AgeGroup = '5-7';
const DEMO_METADATA_KEY = FTUE_STORAGE_KEYS.demoMetadata;
const DEMO_SESSION_ACTIVE_KEY = FTUE_STORAGE_KEYS.demoSessionActive;
const DEMO_LOCAL_ONLY_KEY = FTUE_STORAGE_KEYS.demoLocalOnly;
const DEMO_INVITE_DISMISSED_KEY = FTUE_STORAGE_KEYS.demoInviteDismissed;

export function GuestDemoFlow({ onDemoComplete, onCancel }: GuestDemoFlowProps) {
  const [step, setStep] = useState<Step>('role-select');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const persistDemoSession = async (role: UserRole, age: number, ageGroup: AgeGroup) => {
    const identity = await getDemoProfileIdentity(role);
    const demoMetadata: DemoSessionMetadata = {
      schemaVersion: DEMO_SESSION_SCHEMA_VERSION,
      role,
      // originalRole is immutable — identifies the starting persona for routing decisions
      originalRole: role,
      // currentView starts the same as role; UI may update this without corrupting routing
      currentView: role,
      age,
      ageGroup,
      createdAt: new Date().toISOString(),
      isDemo: true,
      localOnly: true,
      demoProfileId: identity.demoProfileId,
      demoEmail: identity.demoEmail,
      demoDisplayName: identity.demoDisplayName,
    };

    localStorage.setItem(DEMO_METADATA_KEY, JSON.stringify(demoMetadata));

    try {
      sessionStorage.setItem(DEMO_SESSION_ACTIVE_KEY, 'true');
      sessionStorage.setItem(DEMO_LOCAL_ONLY_KEY, 'true');
      sessionStorage.removeItem(DEMO_INVITE_DISMISSED_KEY);
    } catch {
      // ignore
    }

    localStorage.setItem(FTUE_STORAGE_KEYS.demoVerified, 'true');
    localStorage.setItem(FTUE_STORAGE_KEYS.demoPolicyAccepted, 'true');
  };

  const startLocalDemo = async (role: UserRole, age = DEFAULT_DEMO_AGE, ageGroup = DEFAULT_DEMO_AGE_GROUP) => {
    await persistDemoSession(role, age, ageGroup);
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
      setStep('age-select');
      return;
    }

    void startLocalDemo(role);
  };

  const handleAgeComplete = (age: number, ageGroup: AgeGroup) => {
    void startLocalDemo(FtueRole.Kid, age, ageGroup);
  };

  const handleAgeBack = () => {
    setStep('role-select');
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

      {step === 'age-select' && selectedRole && (
        <motion.div
          key="age-select"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
        >
          <AgeSelection
            role={selectedRole === FtueRole.Parent ? 'parent' : 'user'}
            onComplete={handleAgeComplete}
            onBack={handleAgeBack}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export type { UserRole };
