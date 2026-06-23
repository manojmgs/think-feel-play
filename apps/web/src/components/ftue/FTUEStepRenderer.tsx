import { motion, AnimatePresence } from 'framer-motion';
import { SplashScreen } from './SplashScreen';
import { RoleSelection } from './RoleSelection';
import { GuestDemoFlow } from './GuestDemoFlow';
import { ParentVerification } from '@/components/privacy/ParentVerification';
import { PrivacyPolicy } from '@/components/privacy/PrivacyPolicy';
import { ConsentStep } from './steps/ConsentStep';
import { LanguageSelection } from './LanguageSelection';
import { ParentPinSetup } from './ParentPinSetup';
import { AgeSelection } from './AgeSelection';
import { AvatarCreation } from './AvatarCreation';
import { ParentChildProfileStep } from './ParentChildProfileStep';
import { ParentSetup } from './ParentSetup';
import { TeacherAccountStep } from './TeacherAccountStep';
import { TeacherSetup } from './TeacherSetup';
import { TeacherPathSelect } from './TeacherPathSelect';
import { SchoolCodeJoin } from './SchoolCodeJoin';
import { TeacherHeatmapWow } from './TeacherHeatmapWow';
import { ParentHandoffStep } from './ParentHandoffStep';
import { ValuePropStep } from './steps/ValuePropStep';
import { type FTUEState, type TeacherPath } from './ftueFlow.types';
import { FtueRole } from './ftue.constants';
import type { UserRole } from './RoleSelection';
import type { ConsentSettings } from '@/components/privacy/ConsentCheckboxes';
import type { AvatarConfig } from './AvatarCreation';
import type { ParentChildProfileData } from './ParentChildProfileStep';
import type { ParentSettings } from './ParentSetup';
import type { AgeGroup } from '@/modules/kid-theme';
import type { ReactElement } from 'react';

/** Typed handler bag — no `any` allowed. Each handler maps to its consuming component. */
export interface FTUEStepHandlers {
  handleSplashComplete: () => void;
  handleLanguageComplete: (language: string) => void;
  handleRoleSelect: (role: UserRole) => void;
  handleValuePropContinue: () => void;
  handleParentVerified: (email: string, fullName?: string) => void;
  handlePrivacyPolicyAccept: () => void;
  handleConsentComplete: (settings: ConsentSettings) => void | Promise<void>;
  handleTeacherAccountComplete: (email: string, fullName?: string) => void;
  handleTeacherConsentComplete: (settings: ConsentSettings) => void | Promise<void>;
  handleParentPinComplete: (pin: string) => void | Promise<void>;
  handleAgeComplete: (age: number, ageGroup: AgeGroup) => void;
  handleCreateProfileComplete: (profile: ParentChildProfileData) => void;
  handleCreateProfileSkip: () => void | Promise<void>;
  handleAvatarComplete: (avatar: AvatarConfig) => void;
  handleParentSetupComplete: (settings: ParentSettings) => void;
  handleParentSetupSkip: () => void;
  // Teacher FTUE multi-step
  handleTeacherPathSelect: (path: TeacherPath) => void;
  handleTeacherSetupComplete: (data: { name: string; email: string; institutionName?: string; className?: string; age?: number }) => void;
  handleSchoolCodeJoin: (code: string) => void;
  handleTeacherHeatmapDone: () => void;
  handleDemoComplete: (role: UserRole) => void;
  handleTutorialComplete: () => Promise<void>;
}

interface FTUEStepRendererProps {
  state: FTUEState;
  showDemoFlow: boolean;
  isParentGuardian: boolean;
  onStepHandlers: FTUEStepHandlers;
  onGoBack: (step: FTUEState['currentStep']) => void;
  onTryDemo: () => void;
  onSignIn: () => void;
  onDemoCancel: () => void;
}

const SLIDE = { initial: { opacity: 0, x: 50 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -50 } } as const;
const FADE  = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } as const;

function wrapStep(key: string, variant: typeof SLIDE | typeof FADE, child: ReactElement): ReactElement {
  return <motion.div key={key} {...variant}>{child}</motion.div>;
}

const STEP_RENDERERS: Partial<Record<FTUEState['currentStep'], (props: FTUEStepRendererProps) => ReactElement>> = {
  splash: ({ onStepHandlers: h }) => wrapStep('splash', FADE, <SplashScreen onComplete={h.handleSplashComplete} />),
  language: ({ onStepHandlers: h, onGoBack }) => wrapStep('language', SLIDE, <LanguageSelection onComplete={h.handleLanguageComplete} onBack={() => onGoBack('language')} />),
  role: ({ onStepHandlers: h, onTryDemo, onSignIn }) => wrapStep('role', SLIDE, <RoleSelection onRoleSelect={h.handleRoleSelect} onTryDemo={onTryDemo} onSignIn={onSignIn} />),
  'parent-verification': ({ state, onStepHandlers: h, onGoBack }) => wrapStep('parent-verification', SLIDE, <ParentVerification persona="parent" flowRole={state.role ?? 'parent'} onVerified={h.handleParentVerified} onBack={() => onGoBack('parent-verification')} />),
  'value-prop': ({ onStepHandlers: h, onGoBack, onTryDemo }) => wrapStep('value-prop', SLIDE, <ValuePropStep onContinue={h.handleValuePropContinue} onBack={() => onGoBack('value-prop')} onTryDemo={onTryDemo} />),
  'privacy-policy': ({ onStepHandlers: h, onGoBack }) => wrapStep('privacy-policy', SLIDE, <PrivacyPolicy onAccept={h.handlePrivacyPolicyAccept} onBack={() => onGoBack('privacy-policy')} />),
  consent: ({ state, onStepHandlers: h, onGoBack }) => wrapStep('consent', SLIDE, (
    <ConsentStep
      language={state.language || 'en'}
      isParentGuardian={state.role !== FtueRole.Teacher}
      onComplete={(result) => {
        const consentSettings: ConsentSettings = {
          learningAnalytics: result.analytics,
          weeklyReports: false,
          schoolSharing: false,
          futureAIFeatures: result.aiInsights,
          marketingEmail: result.marketingEmail,
          isParentGuardian: state.role !== FtueRole.Teacher,
          timestamp: result.acceptedAt,
        };

        if (state.role === FtueRole.Teacher) {
          void h.handleTeacherConsentComplete(consentSettings);
          return;
        }

        void h.handleConsentComplete(consentSettings);
      }}
      onBack={() => onGoBack('consent')}
    />
  )),
  'teacher-account': ({ onStepHandlers: h, onGoBack }) => wrapStep('teacher-account', SLIDE, <TeacherAccountStep onVerified={h.handleTeacherAccountComplete} onBack={() => onGoBack('teacher-account')} />),
  'parent-pin': ({ onStepHandlers: h, onGoBack }) => wrapStep('parent-pin', SLIDE, <ParentPinSetup onComplete={h.handleParentPinComplete} onBack={() => onGoBack('parent-pin')} />),
  'create-profile': ({ onStepHandlers: h, onGoBack }) => wrapStep('create-profile', SLIDE, <ParentChildProfileStep onComplete={h.handleCreateProfileComplete} onSkip={h.handleCreateProfileSkip} onBack={() => onGoBack('create-profile')} />),
  age: ({ isParentGuardian, onStepHandlers: h, onGoBack }) => wrapStep('age', SLIDE, <AgeSelection role={isParentGuardian ? 'parent' : 'user'} onComplete={h.handleAgeComplete} onBack={() => onGoBack('age')} />),
  avatar: ({ state, onStepHandlers: h, onGoBack }) => wrapStep('avatar', SLIDE, <AvatarCreation ageGroup={state.ageGroup} onComplete={h.handleAvatarComplete} onBack={() => onGoBack('avatar')} />),
  'parent-setup': ({ state, onStepHandlers: h, onGoBack }) => wrapStep('parent-setup', SLIDE, <ParentSetup childName={state.avatar?.name ?? 'Your child'} onComplete={h.handleParentSetupComplete} onSkip={h.handleParentSetupSkip} onBack={() => onGoBack('parent-setup')} initialEmail={state.parentEmail ?? ''} />),
  tutorial: ({ state, onStepHandlers: h }) => wrapStep('tutorial', SLIDE, <ParentHandoffStep childName={state.avatar?.name ?? 'Explorer'} childAvatar={state.avatar?.emoji ?? '🧒'} childAge={state.age || 6} onContinue={h.handleTutorialComplete} />),
  'teacher-path-select': ({ onStepHandlers: h, onGoBack }) => wrapStep('teacher-path-select', SLIDE, <TeacherPathSelect onSelect={h.handleTeacherPathSelect} onBack={() => onGoBack('teacher-path-select')} />),
  'teacher-setup': ({ onStepHandlers: h, onGoBack }) => wrapStep('teacher-setup', SLIDE, <TeacherSetup onComplete={h.handleTeacherSetupComplete} onBack={() => onGoBack('teacher-setup')} />),
  'school-code': ({ state, onStepHandlers: h, onGoBack }) => wrapStep('school-code', SLIDE, <SchoolCodeJoin teacherEmail={state.teacherEmail ?? ''} onJoin={h.handleSchoolCodeJoin} onSkip={h.handleTeacherHeatmapDone} onBack={() => onGoBack('school-code')} />),
  'teacher-heatmap-wow': ({ state, onStepHandlers: h }) => wrapStep('teacher-heatmap-wow', FADE, <TeacherHeatmapWow teacherName={state.teacherName ?? null} onContinue={h.handleTeacherHeatmapDone} />),
};

/**
 * Resolve the single active step element (with a stable unique key).
 * AnimatePresence mode="wait" requires exactly ONE direct child at a time.
 * Returning `null` from this function means no step is active (loading state).
 */
function resolveActiveStep(props: FTUEStepRendererProps): ReactElement | null {
  const { state, showDemoFlow, onStepHandlers: h, onDemoCancel } = props;

  if (showDemoFlow) {
    return wrapStep('demo-flow', SLIDE, <GuestDemoFlow onDemoComplete={h.handleDemoComplete} onCancel={onDemoCancel} />);
  }

  return STEP_RENDERERS[state.currentStep]?.(props) ?? null;
}

/**
 * FTUEStepRenderer — renders exactly ONE keyed step inside AnimatePresence.
 *
 * FIX: was using multiple sub-renderer fragments → AnimatePresence saw multiple
 * children with duplicate empty keys `""`. Replaced with a single `resolveActiveStep`
 * switch that returns exactly one keyed `motion.div` at a time.
 */
export function FTUEStepRenderer(props: FTUEStepRendererProps) {
  const activeStep = resolveActiveStep(props);
  return (
    <AnimatePresence mode="wait" initial={false}>
      {activeStep}
    </AnimatePresence>
  );
}
