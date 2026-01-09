// filepath: src/components/ui/UpgradeModal.tsx
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { PaymentService, PaymentOption } from '@/services/PaymentService';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentOption[]>([]);
  const [loading, setLoading] = useState(false);
  const { upgradeToPremium } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen) {
      setPaymentMethods(PaymentService.getAvailablePaymentMethods());
    }
  }, [isOpen]);

  const handlePayment = async (method: string) => {
    setLoading(true);
    // Simulate payment processing delay
    setTimeout(async () => {
      try {
        await upgradeToPremium({ method, amount: 9.99, currency: 'USD' }); // Mock details
        toast({
            title: "🎉 Welcome to Premium!",
            description: "You have successfully upgraded. Enjoy unlimited access!",
        });
        onClose();
      } catch (error) {
           toast({
            title: "Payment Failed",
            description: "Something went wrong. Please try again.",
            variant: "destructive"
        });
      } finally {
        setLoading(false);
      }
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">Unlock Full Access! 🚀</DialogTitle>
          <DialogDescription className="text-center">
            Get unlimited gameplay, advanced levels, and detailed progress tracking.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
            <div className="bg-primary/10 p-4 rounded-lg flex flex-col gap-2">
                <h3 className="font-semibold flex items-center gap-2">
                    <span className="text-xl">💎</span> Premium Benefits
                </h3>
                <ul className="text-sm space-y-1">
                    <li className="flex gap-2"><Check className="w-4 h-4 text-green-500" /> Unlock Hard & Expert Levels</li>
                    <li className="flex gap-2"><Check className="w-4 h-4 text-green-500" /> Detailed Skill Analysis</li>
                    <li className="flex gap-2"><Check className="w-4 h-4 text-green-500" /> Play without daily limits</li>
                </ul>
            </div>

            <h4 className="font-medium text-sm text-muted-foreground mt-2">Select Payment Method</h4>
            <div className="grid grid-cols-1 gap-2">
                {paymentMethods.map(method => (
                    <Card
                        key={method.id}
                        className="p-3 cursor-pointer hover:bg-muted transition-colors flex items-center gap-3"
                        onClick={() => handlePayment(method.id)}
                    >
                        <span className="text-2xl">{method.icon}</span>
                        <div className="flex-1">
                            <div className="font-medium text-sm">{method.name}</div>
                            <div className="text-xs text-muted-foreground">{method.description}</div>
                        </div>
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    </Card>
                ))}
            </div>

            <p className="text-xs text-center text-muted-foreground mt-2">
                One-time payment. No hidden fees. Secure processing.
            </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
