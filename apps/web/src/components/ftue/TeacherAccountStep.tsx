import { ParentVerification } from '@/components/privacy/ParentVerification';
import { FtueRole } from './ftue.constants';

interface TeacherAccountStepProps {
  onVerified: (contact: string, fullName?: string) => void;
  onBack?: () => void;
  suppressAutoComplete?: boolean;
}

/** Teacher FTUE auth gate, implemented with the shared account step engine. */
export function TeacherAccountStep({ onVerified, onBack, suppressAutoComplete }: TeacherAccountStepProps) {
  return (
    <ParentVerification
      persona="teacher"
      flowRole={FtueRole.Teacher}
      onVerified={onVerified}
      onBack={onBack}
      suppressAutoComplete={suppressAutoComplete}
    />
  );
}

export default TeacherAccountStep;