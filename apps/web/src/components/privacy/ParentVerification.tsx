/**
 * Parent account FTUE step.
 *
 * Presentation shell only. The orchestration lives in the parentAccount hook
 * and the view stays declarative.
 */

import { useParentVerification } from './parentAccount/useParentVerification';
import { ParentVerificationView } from './parentAccount/ParentVerificationView';
import { FtueRole, type FtueRoleValue } from '@/components/ftue/ftue.constants';

export type FTUEAccountPersona = 'parent' | 'teacher';

interface ParentVerificationProps {
  onVerified: (contact: string, fullName?: string) => void;
  onBack?: () => void;
  suppressAutoComplete?: boolean;
  persona?: FTUEAccountPersona;
  flowRole?: FtueRoleValue;
}

function ParentVerificationInstance({ onVerified, onBack, suppressAutoComplete, persona = 'parent', flowRole = FtueRole.Parent }: ParentVerificationProps) {
  const verification = useParentVerification(onVerified, { suppressAutoComplete, persona, flowRole });

  return <ParentVerificationView {...verification} onBack={onBack} />;
}

// Legacy filename: this component now implements the FTUE Parent Account Step.
export function ParentVerification(props: ParentVerificationProps) {
  return <ParentVerificationInstance key={props.persona ?? 'parent'} {...props} />;
}
