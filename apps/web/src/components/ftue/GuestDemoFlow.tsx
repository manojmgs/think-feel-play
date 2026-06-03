/**
 * Guest Demo Flow
 *
 * Local-first showroom flow for kid, parent, and teacher personas.
 * Demo never requires account creation and must continue even when the
 * network or the backend are unavailable.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { RoleSelection, type UserRole } from './RoleSelection';
import { FtueRole } from './ftue.constants';
import { DemoStartScreen } from './demo/DemoStartScreen';
import { useGuestDemoFlow } from './demo/useGuestDemoFlow';

interface GuestDemoFlowProps {
  onDemoComplete: (role: UserRole) => void;
  onCancel: () => void;
}

export function GuestDemoFlow({ onDemoComplete, onCancel }: GuestDemoFlowProps) {
  const { step, selectedRole, handleRoleSelect, handleBackToRoleSelect, handleKidDemoStart } =
    useGuestDemoFlow({ onDemoComplete });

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

// Re-exported for import-path stability (consumed by offline + integration tests).
export {
  persistDemoSessionMetadata,
  type DemoSessionMetadataOptions,
} from './demo/guestDemoSession';
export type { UserRole };
