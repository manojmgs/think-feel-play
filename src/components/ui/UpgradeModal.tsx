import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Check, Star } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
  const { upgradeToPremium } = useAuth();

  const handleUpgrade = () => {
    upgradeToPremium();
    onClose();
  };

  const benefits = [
    'Access to all Games (Hard & Expert)',
    'Unlimited Practice Mode',
    'Detailed Progress Tracking',
    'Ad-Free Experience',
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-yellow-50 to-orange-50 border-orange-200">
        <DialogHeader>
          <div className="mx-auto bg-orange-100 p-3 rounded-full w-fit mb-2">
            <Star className="w-8 h-8 text-orange-500 fill-orange-500" />
          </div>
          <DialogTitle className="text-center text-2xl font-black text-orange-800">
            Unlock Premium Power!
          </DialogTitle>
          <DialogDescription className="text-center text-orange-700/80 font-medium">
            Take your learning adventure to the next level!
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <ul className="space-y-3">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-center gap-3 bg-white/60 p-2 rounded-lg border border-orange-100/50">
                <div className="bg-green-100 p-1 rounded-full flex-shrink-0">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-sm font-bold text-gray-700">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter className="sm:justify-center">
          <Button
            onClick={handleUpgrade}
            className="w-full bg-gradient-to-r from-orange-400 to-orange-600 hover:from-orange-500 hover:to-orange-700 text-white font-black text-lg py-6 shadow-xl hover:shadow-2xl transition-all hover:scale-105"
          >
            Upgrade Now (Free for Testing)
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

