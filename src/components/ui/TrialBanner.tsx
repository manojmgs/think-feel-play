// filepath: src/components/ui/TrialBanner.tsx
import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Clock, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TrialBannerProps {
  onUpgradeClick: () => void;
}

export const TrialBanner: React.FC<TrialBannerProps> = ({ onUpgradeClick }) => {
  const { user, isTrialActive, getTrialDaysRemaining } = useAuth();

  // Don't show if not on trial
  if (!isTrialActive() || user?.subscriptionStatus !== 'trial') {
    return null;
  }

  const daysRemaining = getTrialDaysRemaining();
  const isUrgent = daysRemaining <= 2;

  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-50 p-3 flex items-center justify-between gap-3 shadow-lg ${
        isUrgent 
          ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white' 
          : 'bg-gradient-to-r from-blue-500 to-purple-600 text-white'
      }`}
    >
      <div className="flex items-center gap-2">
        <Clock className="w-5 h-5" />
        <div>
          <p className="text-sm font-medium">
            {daysRemaining === 0
              ? 'Your trial expires today!'
              : daysRemaining === 1
                ? 'Only 1 day left in your trial!'
                : `${daysRemaining} days left in your free trial`}
          </p>
          <p className="text-xs opacity-90">
            Upgrade to keep your progress and unlock all features
          </p>
        </div>
      </div>

      <Button
        onClick={onUpgradeClick}
        variant="secondary"
        size="sm"
        className="whitespace-nowrap flex items-center gap-1"
      >
        <Zap className="w-4 h-4" />
        Upgrade Now
      </Button>
    </div>
  );
};

export default TrialBanner;
