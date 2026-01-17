import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PaymentService, PaymentMethod } from '@/services/PaymentService';
import { toast } from '@/hooks/use-toast';

interface ManualPaymentFormProps {
  method: PaymentMethod;
  details: {
    title: string;
    lines: string[];
  };
  role?: string;
  amount?: number;
  onSuccess: (transactionId: string) => void;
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
  const [copied, setCopied] = useState(false);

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

      // Pass transaction ID to parent
      onSuccess(formData.reference);
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Could not submit details. Try again.", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({ title: 'Copied', description: 'Copied to clipboard' });
    } catch (e) {
      toast({ title: 'Copy failed', description: 'Could not copy to clipboard', variant: 'destructive' });
    }
  };

  return (
    <div className="p-6 space-y-6">
        <div className="text-center space-y-2">
            <h3 className="text-xl font-bold">{details.title}</h3>
            <p className="text-muted-foreground text-sm">Transfer details:</p>
        </div>

        <div className="bg-muted p-4 rounded-xl border-2 border-primary/20 text-sm font-mono space-y-1">
            {details.lines.map((line, i) => (
                <div key={i} className="flex items-center justify-between">
                    <span>{line}</span>
                    {method === 'bizum' && line.startsWith('Mobile:') && (
                        <div className="flex items-center gap-2">
                            <button type="button" onClick={() => handleCopy(line.replace('Mobile: ', ''))} className="text-xs px-2 py-1 rounded bg-primary/10">
                                {copied ? 'Copied' : 'Copy'}
                            </button>
                            <a href={`https://wa.me/${line.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="text-xs px-2 py-1 rounded bg-green-600 text-white">
                                WhatsApp
                            </a>
                        </div>
                    )}
                </div>
            ))}
        </div>

        {method !== 'bizum' && (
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
        )}

        {method === 'bizum' && (
            <div className="mt-4">
                <p className="text-sm text-muted-foreground">After sending the Bizum payment to the number above, enter the transaction reference below to report your payment.</p>
                <form onSubmit={handleSubmit} className="mt-3 space-y-3">
                    <div className="space-y-2">
                        <Label htmlFor="reference">Transaction Reference No.</Label>
                        <Input
                            id="reference"
                            placeholder="Enter Bizum reference code"
                            value={formData.reference}
                            onChange={e => setFormData({...formData, reference: e.target.value})}
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" className="flex-1" onClick={onBack} disabled={submitting}>
                            Back
                        </Button>
                        <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Report Bizum Payment'}
                        </Button>
                    </div>
                </form>
            </div>
        )}

        <div className="mt-6 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground space-y-2 border border-border/50">
            <p className="font-semibold text-foreground">Need help with your payment?</p>
            <div className="grid gap-1">
                <div className="flex items-center gap-2">
                    <span className="font-medium text-xs uppercase tracking-wider w-16">Call:</span>
                    <a href="tel:+34612132627" className="hover:text-primary transition-colors">+34 612 132 627</a>
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-medium text-xs uppercase tracking-wider w-16">WhatsApp:</span>
                    <a href="https://wa.me/48515776911" target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">+48 515 776 911</a>
                </div>
                <div className="flex items-center gap-2">
                    <span className="font-medium text-xs uppercase tracking-wider w-16">Email:</span>
                    <a href="mailto:pequementep@gmail.com" className="hover:text-primary transition-colors">pequementep@gmail.com</a>
                </div>
            </div>
        </div>
    </div>
  );
};
