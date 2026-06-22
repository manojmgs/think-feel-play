/**
 * FTUE (First-Time User Experience) Components
 * 
 * COPPA/GDPR Compliant onboarding flow for new users:
 *
 * 1. SplashScreen: Magical entry animation
 * 2. RoleSelection: Kid/Parent/Teacher
 * 3. ParentVerification: Email verification (COPPA) - via privacy components
 * 4. PrivacyPolicy: Plain language policy (GDPR) - via privacy components
 * 5. ConsentCheckboxes: Granular consent collection - via privacy components
 * 6. LanguageSelection: Choose language with flags
 * 7. AgeSelection: Age slider
 * 8. AvatarCreation: Character customization
 * 9. ParentSetup: Screen time, content filters
 * 10. TutorialIsland: Interactive game tutorial
 *
 * FTUEFlow: Orchestrator that manages the complete flow
 */

// Individual screens
export { SplashScreen } from './SplashScreen';
export { RoleSelection, type UserRole } from './RoleSelection';
export { LanguageSelection } from './LanguageSelection';
export { AgeSelection } from './AgeSelection';
export { AvatarCreation, type AvatarConfig } from './AvatarCreation';
export { ParentSetup, type ParentSettings } from './ParentSetup';
export { ParentHandoffStep } from './ParentHandoffStep';
export { TeacherAccountStep } from './TeacherAccountStep';
export { TeacherSetup } from './TeacherSetup';
export { TutorialIsland } from './TutorialIsland';

// Main orchestrator
export { FTUEFlow } from './FTUEFlow';
export type { FTUEState, FTUEStep, TeacherPath } from './ftueFlow.types';
export { isFTUECompleted, resetFTUE } from './ftueState';

// Re-export privacy components for convenience
export {
  ParentVerification,
  PrivacyPolicy,
  ConsentCheckboxes,
  type ConsentSettings
} from '@/components/privacy';
