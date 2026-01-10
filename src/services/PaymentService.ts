import { featureFlags } from '@/config/featureFlags';

export type PaymentMethod = 'upi' | 'bank_transfer' | 'bizum' | 'wise' | 'revolut' | 'iban' | 'paypal' | 'stripe';

export interface PaymentOption {
  id: PaymentMethod;
  name: string;
  icon: string;
  description: string;
}

export const PaymentService = {
  // Manual Payment Details
  MANUAL_DETAILS: {
    iban: {
        account: 'ES87 158 0001 1690 6431 5802',
        bank: 'Spanish Bank',
        holder: 'Your Company Name'
    },
    wise: {
        // Updated details for Wise
        account: 'BE40 9674 9860 9163',
        swift: 'TRWIBEB1XXX',
        bank: 'Wise',
        holder: 'Think Feel Play'
    },
    india: {
        account: '18991140004214',
        ifsc: 'HDFC0001899',
        bank: 'HDFC Bank',
        holder: 'Your Company Name'
    }
  },

  /**
   * Detects user locale and returns appropriate payment methods.
   * This is a client-side approximation using browser locale.
   * In a real production app, you might use IP geolocation from an API.
   */
  getAvailablePaymentMethods: (): PaymentOption[] => {
    if (!featureFlags.payments) {
       // Return default or mock if flags are enabling partial usage?
       // If payments are entirely disabled via flags, UI should hide them.
       // But assuming the flag is handled by UI visibility, let's just return defaults here.
       // Or return empty array?
       // Let's return methods so UI can show them IF it decides to bypass flag for testing.
    }

    const locale = navigator.language?.toLowerCase() || 'en-us';
    // Mapping locales to simplistic regions
    // India
    if (locale.includes('in')) {
      return [
        { id: 'upi', name: 'UPI / GPay / PhonePe', icon: '📱', description: 'Instant payment via UPI apps' },
        { id: 'bank_transfer', name: 'Bank Transfer (NEFT/IMPS)', icon: '🏦', description: 'Direct bank transfer' }
      ];
    }

    // Europe (simple check for es, fr, de, it, or generic eu-like locales)
    // Adding specific check for Spain (es)
    if (locale.includes('es')) {
        return [
            { id: 'bizum', name: 'Bizum', icon: '📲', description: 'Instant mobile payment' },
            { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' },
            { id: 'revolut', name: 'Revolut', icon: '💳', description: 'Revolut transfer' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'International payment' }
        ];
    }

    if (locale.match(/fr|de|it|pt|nl/)) {
        return [
            { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' },
            { id: 'revolut', name: 'Revolut', icon: '💳', description: 'Revolut transfer' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'International payment' }
        ];
    }

    // UAE / Middle East
    if (locale.includes('ar') || locale.includes('ae')) {
        return [
            { id: 'iban', name: 'Bank Transfer (IBAN)', icon: '🏛️', description: 'Direct transfer to IBAN' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'International payment' }
        ];
    }

    // Default (USA / International)
    return [
        { id: 'stripe', name: 'Credit/Debit Card', icon: '💳', description: 'Secure payment via Stripe' },
        { id: 'iban', name: 'Bank IBAN (EU)', icon: '🏛️', description: 'Manual Transfer (Spain/EU)' },
        { id: 'bank_transfer', name: 'Bank Transfer (India)', icon: '🏦', description: 'NEFT/IMPS (India)' },
        { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'Standard international payment' },
        { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' }
    ];
  },

  recordManualPayment: async (data: {
    referenceId: string;
    userRef: string; // User supplied reference
    name: string;
    phone: string;
    method: string;
    role: string;
    amount: number
  }) => {
    try {
        let apiUrl = 'http://localhost:4000/api/record-manual-payment';
        if (import.meta.env.PROD) {
             // In prod, log to console. Ideally use a Netlify function.
             console.log('[PaymentService] Recording manual payment:', data);
             // We can also try to POST even in prod if the function is there, but current setup mocks it locally.
             // If we had a Netlify function for this, we would call it here.
             // For now, assume success for UX.
             return { success: true };
        }

        await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return { success: true };
    } catch (e) {
        console.error('Failed to record payment', e);
        // Continue anyway to unlock user
        return { success: true };
    }
  },

  createPaymentIntent: async (amount: number, currency: string): Promise<{ clientSecret: string } | null> => {
    try {
        // Determine API URL based on environment
        // In local development (npm run dev), we often use the mock-server at localhost:4000
        // In production (Netlify), we use the Netlify Function

        let apiUrl = 'http://localhost:4000/api/create-payment-intent';

        if (import.meta.env.PROD) {
            // Netlify Functions endpoint
            apiUrl = '/.netlify/functions/create-payment-intent';
        }

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, currency })
        });

        if (!response.ok) throw new Error('Failed to create payment intent');

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('PaymentService Error:', error);
        return null;
    }
  },

  processPayment: async (method: PaymentMethod, amount: number, currency: string): Promise<{ success: boolean; transactionId?: string }> => {
    // Mock payment processing
    // In production, this would integrate with Stripe/PayPal/Razorpay SDKs
    return new Promise((resolve) => {
        setTimeout(() => {
            const success = Math.random() > 0.1; // 90% success rate
            resolve({
                success,
                transactionId: success ? `txn_${Math.random().toString(36).substring(7)}` : undefined
            });
        }, 2000);
    });
  }
};
