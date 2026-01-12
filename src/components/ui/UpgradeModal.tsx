// filepath: src/components/ui/UpgradeModal.tsx
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { PaymentService, PaymentOption, PaymentMethod } from '@/services/PaymentService';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2 } from 'lucide-react';
import StripePaymentModal from '@/components/ui/StripePaymentModal';
import { ManualPaymentForm } from '@/components/ui/ManualPaymentForm';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [manualDetails, setManualDetails] = useState<{title: string, lines: string[], method: PaymentMethod | 'manual'} | null>(null);
  const [price, setPrice] = useState<{ amount: number; currency: string } | null>(null);

  const { upgradeToPremium, user } = useAuth();
  const { toast } = useToast();

  const countryCode = (navigator.language?.split('-')[1] || '').toUpperCase();
  const PREMIUM_SKU = 'premium_player_yearly';

  useEffect(() => {
    if (!isOpen) return;

    setPaymentMethods(PaymentService.getAvailablePaymentMethods());

    // Fetch dynamic price from Firestore (fallback to USD 9.99 if not set yet)
    (async () => {
      const p = await PaymentService.getPricingForSku(PREMIUM_SKU, countryCode);
      setPrice(p || { amount: 9.99, currency: 'usd' });
    })();
  }, [isOpen]);

  // If user is already premium, immediately close modal.
  useEffect(() => {
    if (isOpen && user?.subscriptionStatus === 'active') {
      onClose();
    }
  }, [isOpen, user?.subscriptionStatus, onClose]);

  const handlePayment = async (method: string) => {
    const amount = price?.amount ?? 9.99;
    const currency = (price?.currency ?? 'usd').toUpperCase();

    // Handle Stripe explicitly
    if (method === 'stripe') {
        setShowStripeModal(true);
        return;
    }

    // Handle Manual Bank Transfer (India, EU, Wise) and Bizum
    if (method === 'bank_transfer' || method === 'iban' || method === 'wise' || method === 'bizum' || method === 'upi') {
        let details: any;
        if (method === 'iban') details = PaymentService.MANUAL_DETAILS.iban;
        else if (method === 'wise') details = PaymentService.MANUAL_DETAILS.wise;
        else if (method === 'bizum') details = PaymentService.MANUAL_DETAILS.bizum;
        else if (method === 'upi') details = PaymentService.MANUAL_DETAILS.upi;
        else details = PaymentService.MANUAL_DETAILS.india;

        // For bizum, show mobile number; for upi show vpa and QR; for others show bank details
        const lines = [] as string[];
        if (method === 'bizum') {
            lines.push(`Mobile: ${details.mobile}`);
            lines.push(`Holder: ${details.holder}`);
        } else if (method === 'upi') {
            lines.push(`VPA: ${details.vpa}`);
            if (details.qr) lines.push(`QR: ${details.qr}`);
            lines.push(`Holder: ${details.holder}`);
        } else {
            lines.push(`Bank: ${details.bank}`);
            lines.push(`Account: ${details.account}`);
            if ((details as any).ifsc) lines.push(`IFSC: ${(details as any).ifsc}`);
            if ((details as any).swift) lines.push(`SWIFT/BIC: ${(details as any).swift}`);
            lines.push(`Holder: ${details.holder}`);
        }

        setManualDetails({
            title: method === 'iban' ? 'Bank Transfer (IBAN)' : (method === 'wise' ? 'Wise Transfer' : (method === 'bizum' ? 'Bizum' : (method === 'upi' ? 'UPI Payment' : 'Bank Transfer (India)'))),
            lines,
            method
        });
        return;
    }

    setLoading(true);
    // Simulate payment processing for other methods if any (e.g. PayPal mocked)
    setTimeout(async () => {
      try {
        await upgradeToPremium({ method, amount, currency });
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

  const onStripeSuccess = async (transactionId: string) => {
      const amount = price?.amount ?? 9.99;
      const currency = (price?.currency ?? 'usd').toUpperCase();

      await upgradeToPremium({ method: 'stripe', amount, currency, transactionId });
      toast({
          title: "Payment Successful!",
          description: `Transaction ID: ${transactionId}`,
      });
      setShowStripeModal(false);
      onClose();
  };

  const onManualSuccess = async () => {
      const amount = price?.amount ?? 9.99;
      const currency = (price?.currency ?? 'usd').toUpperCase();

      const methodToReport = (manualDetails?.method || 'manual') as PaymentMethod | 'manual';
      await upgradeToPremium({ method: methodToReport, amount, currency });
       toast({
           title: "Transfer Reported",
           description: "We will verify your payment shortly. Access unlocked!",
       });
       setManualDetails(null);
       onClose();
   };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <div className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              {showStripeModal ? 'Enter Card Details' : manualDetails ? manualDetails.title : 'Unlock Full Access! 🚀'}
            </DialogTitle>
            <DialogDescription className="text-center">
              {showStripeModal || manualDetails
                ? 'Complete your payment securely.'
                : 'Get unlimited gameplay, advanced levels, and detailed progress tracking.'}
            </DialogDescription>
          </DialogHeader>

          {/* Scrollable body: this is what fixes mobile cut-off */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2 [-webkit-overflow-scrolling:touch]">
            {showStripeModal ? (
              <div className="p-2">
                <StripePaymentModal
                  amount={price?.amount ?? 9.99}
                  currency={(price?.currency ?? 'usd')}
                  onSuccess={onStripeSuccess}
                  onCancel={() => setShowStripeModal(false)}
                />
              </div>
            ) : manualDetails ? (
              <ManualPaymentForm
                method={manualDetails.method as PaymentMethod}
                details={{ title: manualDetails.title, lines: manualDetails.lines }}
                role="premium_player"
                amount={price?.amount ?? 9.99}
                onSuccess={onManualSuccess}
                onBack={() => setManualDetails(null)}
              />
            ) : (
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
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
