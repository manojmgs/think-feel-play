import { motion, AnimatePresence } from 'framer-motion';
import { SplashScreen } from './SplashScreen';
import { RoleSelection } from './RoleSelection';
import { GuestDemoFlow } from './GuestDemoFlow';
import { ParentVerification } from '@/components/privacy/ParentVerification';
import { PrivacyPolicy } from '@/components/privacy/PrivacyPolicy';
import { GDPRConsentScreen } from './GDPRConsentScreen';
import { LanguageSelection } from './LanguageSelection';
import { ParentPinSetup } from './ParentPinSetup';
import { AgeSelection } from './AgeSelection';
import { AvatarCreation } from './AvatarCreation';
import { ParentSetup } from './ParentSetup';
import { TeacherSetup } from './TeacherSetup';
// Sprint 4: teacher FTUE multi-step
import { TeacherPathSelect } from './TeacherPathSelect';
import { SchoolCodeJoin } from './SchoolCodeJoin';
import { TeacherHeatmapWow } from './TeacherHeatmapWow';
import { TutorialIsland } from './TutorialIsland';
import { type FTUEState } from './FTUEFlow';

interface FTUEStepRendererProps {
  state: FTUEState;
  showDemoFlow: boolean;
  isParentGuardian: boolean;
  onStepHandlers: {
    handleSplashComplete: () => void;
    handleLanguageComplete: (language: string) => void;
    handleRoleSelect: (role: any) => void;
    handleParentVerified: (email: string, fullName?: string) => void;
    handlePrivacyPolicyAccept: () => void;
    handleConsentComplete: (settings: any) => void | Promise<void>;
    handleParentPinComplete: (pin: string) => void;
    handleAgeComplete: (age: number, ageGroup: any) => void;
    handleAvatarComplete: (avatar: any) => void;
    handleParentSetupComplete: (settings: any) => void;
    handleParentSetupSkip: () => void;
    // Sprint 4 teacher handlers
    handleTeacherPathSelect: (path: any) => void;
    handleTeacherSetupComplete: (data: any) => void;
    handleSchoolCodeJoin: (code: string) => void;
    handleTeacherHeatmapDone: () => void;
    handleDemoComplete: (role: any) => void;
    handleTutorialComplete: () => Promise<void>;
  };
  onGoBack: (step: FTUEState['currentStep']) => void;
  onTryDemo: () => void;
  onSignIn: () => void;
  onDemoCancel: () => void;
}

/**
 * FTUEStepRenderer: Renders all FTUE steps (splash, role, language, etc.)
 * Extracted from FTUEFlow to isolate UI rendering logic from state management.
 * This component is <150 lines focused on rendering; orchestration stays in FTUEFlow.
 */
export function FTUEStepRenderer({
  state,
  showDemoFlow,
  isParentGuardian,
  onStepHandlers,
  onGoBack,
  onTryDemo,
  onSignIn,
  onDemoCancel,
}: FTUEStepRendererProps) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      {state.currentStep === 'splash' && (
        <motion.div key="splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <SplashScreen onComplete={onStepHandlers.handleSplashComplete} />
        </motion.div>
      )}

      {state.currentStep === 'language' && (
        <motion.div key="language" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <LanguageSelection onComplete={onStepHandlers.handleLanguageComplete} onBack={() => onGoBack('language')} />
        </motion.div>
      )}

      {state.currentStep === 'role' && !showDemoFlow && (
        <motion.div key="role" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <RoleSelection onRoleSelect={onStepHandlers.handleRoleSelect} onTryDemo={onTryDemo} onSignIn={onSignIn} />
        </motion.div>
      )}

      {showDemoFlow && (
        <motion.div key="demo-flow" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <GuestDemoFlow onDemoComplete={onStepHandlers.handleDemoComplete} onCancel={onDemoCancel} />
        </motion.div>
      )}

      {state.currentStep === 'parent-verification' && (
        <motion.div key="parent-verification" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <ParentVerification onVerified={onStepHandlers.handleParentVerified} onBack={() => onGoBack('parent-verification')} />
        </motion.div>
      )}

      {state.currentStep === 'privacy-policy' && (
        <motion.div key="privacy-policy" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <PrivacyPolicy onAccept={onStepHandlers.handlePrivacyPolicyAccept} onBack={() => onGoBack('privacy-policy')} />
        </motion.div>
      )}

      {state.currentStep === 'consent' && (
        <motion.div key="consent" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          {/* Sprint 3: GDPRConsentScreen — writes to IndexedDB before advancing */}
          <GDPRConsentScreen
            language={state.language || 'en'}
            onComplete={(result) => {
              void onStepHandlers.handleConsentComplete({
                learningAnalytics: result.analyticsEnabled,
                weeklyReports: result.weeklyReports,
                schoolSharing: result.schoolSharing,
                futureAIFeatures: result.aiInsightsEnabled,
                isParentGuardian: result.isParentGuardian,
                timestamp: result.acceptedAt,
              });
            }}
            onBack={() => onGoBack('consent')}
          />
        </motion.div>
      )}

      {state.currentStep === 'parent-pin' && (
        <motion.div key="parent-pin" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <ParentPinSetup onComplete={onStepHandlers.handleParentPinComplete} onBack={() => onGoBack('parent-pin')} />
        </motion.div>
      )}

      {state.currentStep === 'age' && (
        <motion.div key="age" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <AgeSelection role={isParentGuardian ? 'parent' : 'user'} onComplete={onStepHandlers.handleAgeComplete} onBack={() => onGoBack('age')} />
        </motion.div>
      )}

      {state.currentStep === 'avatar' && (
        <motion.div key="avatar" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <AvatarCreation ageGroup={state.ageGroup} onComplete={onStepHandlers.handleAvatarComplete} onBack={() => onGoBack('avatar')} />
        </motion.div>
      )}

      {state.currentStep === 'parent-setup' && (
        <motion.div key="parent-setup" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <ParentSetup
            childName={state.avatar?.name || 'Your child'}
            onComplete={onStepHandlers.handleParentSetupComplete}
            onSkip={onStepHandlers.handleParentSetupSkip}
            onBack={() => onGoBack('parent-setup')}
            initialEmail={state.parentEmail || ''}
          />
        </motion.div>
      )}

      {/* ── Sprint 4: Teacher FTUE multi-step ─────────────────────────────────── */}

      {state.currentStep === 'teacher-path-select' && (
        <motion.div key="teacher-path-select" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <TeacherPathSelect
            onSelect={onStepHandlers.handleTeacherPathSelect}
            onBack={() => onGoBack('teacher-path-select')}
          />
        </motion.div>
      )}

      {state.currentStep === 'teacher-setup' && (
        <motion.div key="teacher-setup" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <TeacherSetup
            onComplete={onStepHandlers.handleTeacherSetupComplete}
            onBack={() => onGoBack('teacher-setup')}
          />
        </motion.div>
      )}

      {state.currentStep === 'school-code' && (
        <motion.div key="school-code" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <SchoolCodeJoin
            teacherEmail={state.teacherEmail || ''}
            onJoin={onStepHandlers.handleSchoolCodeJoin}
            onSkip={onStepHandlers.handleTeacherHeatmapDone}
            onBack={() => onGoBack('school-code')}
          />
        </motion.div>
      )}

      {state.currentStep === 'teacher-heatmap-wow' && (
        <motion.div key="teacher-heatmap-wow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <TeacherHeatmapWow
            teacherName={state.teacherName || null}
            onContinue={onStepHandlers.handleTeacherHeatmapDone}
          />
        </motion.div>
      )}

      {/* ── Tutorial (parent/kid path end) ────────────────────────────────────── */}

      {state.currentStep === 'tutorial' && (
        <motion.div key="tutorial" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }}>
          <TutorialIsland
            playerName={state.avatar?.name || 'Explorer'}
            playerAvatar={state.avatar?.emoji || '🧒'}
            onComplete={onStepHandlers.handleTutorialComplete}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

