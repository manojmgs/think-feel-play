import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PaymentService } from '@/services/PaymentService';
import { toast } from '@/hooks/use-toast';

interface ManualPaymentFormProps {
  method: 'iban' | 'wise' | 'bank_transfer';
  details: {
    title: string;
    lines: string[];
  };
  role?: string;
  amount?: number;
  onSuccess: () => void;
  onBack: () => void;
}

export const ManualPaymentForm: React.FC<ManualPaymentFormProps> = ({
  method,
  details,
  role,
  amount,
  onSuccess,
  onBack
}) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    reference: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.reference) {
      toast({ title: "Missing Information", description: "Please fill in all fields.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      await PaymentService.recordManualPayment({
        referenceId: formData.reference, // Use user provided reference
        userRef: formData.reference,
        name: formData.name,
        phone: formData.phone,
        method: method,
        role: role || 'premium_unlock',
        amount: amount || 0
      });

      onSuccess();
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Could not submit details. Try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
        <div className="text-center space-y-2">
            <h3 className="text-xl font-bold">{details.title}</h3>
            <p className="text-muted-foreground text-sm">Transfer details:</p>
        </div>

        <div className="bg-muted p-4 rounded-xl border-2 border-primary/20 text-sm font-mono space-y-1 select-all">
            {details.lines.map((line, i) => (
                <div key={i}>{line}</div>
            ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div className="space-y-2">
                <Label htmlFor="name">Your Name</Label>
                <Input
                    id="name"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                    id="phone"
                    placeholder="+1 234 567 890"
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="reference">Transaction Reference No.</Label>
                <Input
                    id="reference"
                    placeholder="Enter bank/wise reference ID"
                    value={formData.reference}
                    onChange={e => setFormData({...formData, reference: e.target.value})}
                />
                <p className="text-xs text-muted-foreground">
                    Please upload/enter the reference number provided by your bank after the transfer.
                </p>
            </div>

            <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={onBack} disabled={submitting}>
                    Back
                </Button>
                <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Payment Details'}
                </Button>
            </div>
        </form>
    </div>
  );
};

