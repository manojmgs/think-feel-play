import { useCallback, useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { ApiClient } from '@/services/api/ApiClient';
import type { FTUEState } from '../ftueFlow.types';

interface UseFtueAuthModalProps {
  isAuthenticated: boolean;
  parentEmail: string | null;
  goToStep: (step: FTUEState['currentStep']) => void;
}

interface UseFtueAuthModalResult {
  showAuthModal: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => Promise<void>;
}

/**
 * Encapsulates FTUE auth modal lifecycle and pending-account linking.
 */
export function useFtueAuthModal({
  isAuthenticated,
  parentEmail,
  goToStep,
}: UseFtueAuthModalProps): UseFtueAuthModalResult {
  const [showAuthModal, setShowAuthModal] = useState(false);

  const openAuthModal = useCallback(() => {
    setShowAuthModal(true);
  }, []);

  const closeAuthModal = useCallback(async () => {
    setShowAuthModal(false);

    if (isAuthenticated) {
      window.location.replace('/');
      return;
    }

    if (!parentEmail) return;

    try {
      const response = await ApiClient.parent.linkPending({ email: parentEmail });
      const data = response as { data?: { merged?: boolean } };
      if (!data.data?.merged) return;

      toast({
        title: 'Account linked',
        description: 'Creating child profile.',
      });
      goToStep('parent-pin');
    } catch (error) {
      console.warn('[FTUEFlow] linkPending call failed', error);
    }
  }, [goToStep, isAuthenticated, parentEmail]);

  return {
    showAuthModal,
    openAuthModal,
    closeAuthModal,
  };
}

