// filepath: src/components/ui/UpgradeModal.tsx
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PaymentService, PaymentOption, PaymentMethod } from '@/services/PaymentService';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Check, Loader2, Sparkles, Clock, Shield } from 'lucide-react';
import StripePaymentModal from '@/components/ui/StripePaymentModal';
import { ManualPaymentForm } from '@/components/ui/ManualPaymentForm';
import { getPricingForCountry, formatPrice, getCountryFromLocale, type BillingInterval } from '@/config/pricing';
import { userMetadataService } from '@/services/UserMetadataService';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose }) => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [manualDetails, setManualDetails] = useState<{title: string, lines: string[], method: PaymentMethod | 'manual'} | null>(null);
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('year');
  const [countryCode, setCountryCode] = useState<string>('');
  const [showPaymentMethods, setShowPaymentMethods] = useState(false);

  const { upgradeToPremium, user, startTrial, isTrialActive, getTrialDaysRemaining, getUserCountryCode } = useAuth();
  const { toast } = useToast();

  // Get regional pricing based on country
  const pricing = getPricingForCountry(countryCode);
  const currentPrice = billingInterval === 'year' ? pricing.yearly : pricing.monthly;
  const monthlyEquivalent = billingInterval === 'year' ? pricing.yearly / 12 : pricing.monthly;

  useEffect(() => {
    if (!isOpen) return;

    // Load payment methods
    setPaymentMethods(PaymentService.getAvailablePaymentMethods());

    // Get country code - first try from user, then from metadata
    const fetchCountry = async () => {
      const userCC = getUserCountryCode();
      if (userCC && userCC !== 'US') {
        setCountryCode(userCC);
        return;
      }

      // Fallback to metadata service
      try {
        const metadata = await userMetadataService.getCompleteMetadata();
        setCountryCode(metadata.countryCode || getCountryFromLocale());
      } catch {
        setCountryCode(getCountryFromLocale());
      }
    };

    fetchCountry();
  }, [isOpen, getUserCountryCode]);

  // If user is already premium, immediately close modal
  useEffect(() => {
    if (isOpen && user?.subscriptionStatus === 'active') {
      onClose();
    }
  }, [isOpen, user?.subscriptionStatus, onClose]);

  const handleStartTrial = async () => {
    setLoading(true);
    try {
      await startTrial(pricing.trialDays);
      onClose();
    } catch (error) {
      toast({
        title: "Trial Start Failed",
        description: "Something went wrong. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectPlan = () => {
    setShowPaymentMethods(true);
  };

  const handlePayment = async (method: string) => {
    const amount = currentPrice;
    const currency = pricing.currency;

    // Handle Stripe explicitly
    if (method === 'stripe') {
      setShowStripeModal(true);
      return;
    }

    // Handle Manual Bank Transfer (India, EU, Wise) and Bizum
    if (method === 'bank_transfer' || method === 'iban' || method === 'wise' || method === 'bizum' || method === 'upi') {
      type BankDetails = {
        account?: string;
        bank?: string;
        holder?: string;
        mobile?: string;
        vpa?: string;
        qr?: string;
        ifsc?: string;
        swift?: string;
      };

      let details: BankDetails;
      if (method === 'iban') details = PaymentService.MANUAL_DETAILS.iban;
      else if (method === 'wise') details = PaymentService.MANUAL_DETAILS.wise;
      else if (method === 'bizum') details = PaymentService.MANUAL_DETAILS.bizum;
      else if (method === 'upi') details = PaymentService.MANUAL_DETAILS.upi;
      else details = PaymentService.MANUAL_DETAILS.india;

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
        if (details.ifsc) lines.push(`IFSC: ${details.ifsc}`);
        if (details.swift) lines.push(`SWIFT/BIC: ${details.swift}`);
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
    setTimeout(async () => {
      try {
        await upgradeToPremium({
          method,
          amount,
          currency,
          billingInterval,
          sku: billingInterval === 'year' ? 'premium_player_yearly' : 'premium_player_monthly'
        });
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
    await upgradeToPremium({
      method: 'stripe',
      amount: currentPrice,
      currency: pricing.currency,
      transactionId,
      billingInterval,
      sku: billingInterval === 'year' ? 'premium_player_yearly' : 'premium_player_monthly'
    });
    toast({
      title: "Payment Successful!",
      description: `Transaction ID: ${transactionId}`,
    });
    setShowStripeModal(false);
    onClose();
  };

  const onManualSuccess = async (transactionId: string) => {
    const methodToReport = (manualDetails?.method || 'manual') as PaymentMethod | 'manual';
    await upgradeToPremium({
      method: methodToReport,
      amount: currentPrice,
      currency: pricing.currency,
      transactionId,
      billingInterval,
      sku: billingInterval === 'year' ? 'premium_player_yearly' : 'premium_player_monthly'
    });
    toast({
      title: "Transfer Reported",
      description: "We will verify your payment shortly. Access unlocked!",
    });
    setManualDetails(null);
    onClose();
  };

  const renderPricingTiers = () => (
    <div className="space-y-4">
      {/* Trial Status Banner */}
      {isTrialActive() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-center gap-2">
          <Clock className="w-5 h-5 text-yellow-600" />
          <div>
            <p className="text-sm font-medium text-yellow-800">
              Trial Active: {getTrialDaysRemaining()} days remaining
            </p>
            <p className="text-xs text-yellow-600">Upgrade now to keep your progress!</p>
          </div>
        </div>
      )}

      {/* Billing Toggle */}
      <div className="flex justify-center gap-2 bg-muted p-1 rounded-lg">
        <Button
          variant={billingInterval === 'month' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setBillingInterval('month')}
          className="flex-1"
        >
          Monthly
        </Button>
        <Button
          variant={billingInterval === 'year' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setBillingInterval('year')}
          className="flex-1 relative"
        >
          Annual
          <span className="absolute -top-2 -right-2 bg-green-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
            Save {pricing.yearlySavings}%
          </span>
        </Button>
      </div>

      {/* Price Display */}
      <Card className="p-6 bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <span className="text-4xl font-bold text-primary">
              {formatPrice(currentPrice, pricing.currencySymbol)}
            </span>
            <span className="text-muted-foreground">
              /{billingInterval === 'year' ? 'year' : 'month'}
            </span>
          </div>
          {billingInterval === 'year' && (
            <p className="text-sm text-muted-foreground mt-1">
              Just {formatPrice(monthlyEquivalent, pricing.currencySymbol)}/month
            </p>
          )}
        </div>
      </Card>

      {/* Benefits */}
      <div className="bg-primary/10 p-4 rounded-lg space-y-2">
        <h3 className="font-semibold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" /> Premium Benefits
        </h3>
        <ul className="text-sm space-y-1">
          <li className="flex gap-2"><Check className="w-4 h-4 text-green-500 flex-shrink-0" /> Unlock Hard & Expert Levels</li>
          <li className="flex gap-2"><Check className="w-4 h-4 text-green-500 flex-shrink-0" /> Detailed Skill Analysis</li>
          <li className="flex gap-2"><Check className="w-4 h-4 text-green-500 flex-shrink-0" /> Play without daily limits</li>
          <li className="flex gap-2"><Check className="w-4 h-4 text-green-500 flex-shrink-0" /> Priority Support</li>
          <li className="flex gap-2"><Shield className="w-4 h-4 text-green-500 flex-shrink-0" /> Ad-free experience</li>
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        {/* Show trial button only if user hasn't started trial */}
        {!user?.trialStartedAt && user?.subscriptionStatus !== 'trial' && (
          <Button
            onClick={handleStartTrial}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Starting Trial...
              </>
            ) : (
              <>
                🎁 Start {pricing.trialDays}-Day Free Trial
              </>
            )}
          </Button>
        )}

        <Button
          onClick={handleSelectPlan}
          variant={!user?.trialStartedAt && user?.subscriptionStatus !== 'trial' ? 'outline' : 'default'}
          className="w-full"
          size="lg"
        >
          {user?.subscriptionStatus === 'trial' ? 'Upgrade Now' : 'Pay Now'}
        </Button>
      </div>

      <p className="text-xs text-center text-muted-foreground">
        Secure payment. Cancel anytime. No hidden fees.
      </p>
    </div>
  );

  const renderPaymentMethods = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowPaymentMethods(false)}
        >
          ← Back
        </Button>
        <div className="text-right">
          <p className="text-sm font-medium">
            {formatPrice(currentPrice, pricing.currencySymbol)}
          </p>
          <p className="text-xs text-muted-foreground">
            {billingInterval === 'year' ? 'Annual' : 'Monthly'} Plan
          </p>
        </div>
      </div>

      <h4 className="font-medium text-sm text-muted-foreground">Select Payment Method</h4>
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
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <div className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              {showStripeModal ? 'Enter Card Details' : manualDetails ? manualDetails.title : showPaymentMethods ? 'Select Payment' : 'Unlock Full Access! 🚀'}
            </DialogTitle>
            <DialogDescription className="text-center">
              {showStripeModal || manualDetails
                ? 'Complete your payment securely.'
                : showPaymentMethods
                  ? `Pay ${formatPrice(currentPrice, pricing.currencySymbol)} for ${billingInterval === 'year' ? 'annual' : 'monthly'} access`
                  : 'Get unlimited gameplay, advanced levels, and detailed progress tracking.'}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-2 [-webkit-overflow-scrolling:touch]">
            {showStripeModal ? (
              <div className="p-2">
                <StripePaymentModal
                  amount={currentPrice}
                  currency={pricing.currency.toLowerCase()}
                  onSuccess={onStripeSuccess}
                  onCancel={() => setShowStripeModal(false)}
                />
              </div>
            ) : manualDetails ? (
              <ManualPaymentForm
                method={manualDetails.method as PaymentMethod}
                details={{ title: manualDetails.title, lines: manualDetails.lines }}
                role="premium_player"
                amount={currentPrice}
                onSuccess={onManualSuccess}
                onBack={() => setManualDetails(null)}
              />
            ) : showPaymentMethods ? (
              renderPaymentMethods()
            ) : (
              <div className="py-4">
                {renderPricingTiers()}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
