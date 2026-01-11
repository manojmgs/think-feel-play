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
        holder: 'PEqUEMENTE'
    },
    bizum: {
        mobile: '+34 692 932 732',
        holder: 'PEqUEMENTE'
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
  getAvailablePaymentMethods: (localeOverride?: string): PaymentOption[] => {
    if (!featureFlags.payments) {
       // Return default or mock if flags are enabling partial usage?
       // If payments are entirely disabled via flags, UI should hide them.
       // But assuming the flag is handled by UI visibility, let's just return defaults here.
    }

    const locale = (localeOverride || navigator.language || 'en-us').toLowerCase();

    // Always include Stripe as the default first option
    const defaultOption: PaymentOption = { id: 'stripe', name: 'Credit/Debit Card', icon: '💳', description: 'Secure payment via Stripe' };

    let regionalOptions: PaymentOption[] = [];

    // India
    if (locale.includes('in')) {
      regionalOptions = [
        { id: 'upi', name: 'UPI / GPay / PhonePe', icon: '📱', description: 'Instant payment via UPI apps' },
        { id: 'bank_transfer', name: 'Bank Transfer (NEFT/IMPS)', icon: '🏦', description: 'Direct bank transfer' }
      ];
    } else if (locale.includes('es')) {
        // Spain: Bizum is popular — keep other localized methods
        regionalOptions = [
            { id: 'bizum', name: 'Bizum', icon: '📲', description: 'Instant mobile payment' },
            { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' },
            { id: 'revolut', name: 'Revolut', icon: '💳', description: 'Revolut transfer' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'International payment' }
        ];
    } else if (locale.match(/fr|de|it|pt|nl/)) {
        regionalOptions = [
            { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' },
            { id: 'revolut', name: 'Revolut', icon: '💳', description: 'Revolut transfer' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'International payment' }
        ];
    } else if (locale.includes('ar') || locale.includes('ae')) {
        regionalOptions = [
            { id: 'iban', name: 'Bank Transfer (IBAN)', icon: '🏛️', description: 'Direct transfer to IBAN' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'International payment' }
        ];
    } else {
        // Default (USA / International)
        regionalOptions = [
            { id: 'iban', name: 'Bank IBAN (EU)', icon: '🏛️', description: 'Manual Transfer (Spain/EU)' },
            { id: 'bank_transfer', name: 'Bank Transfer (India)', icon: '🏦', description: 'NEFT/IMPS (India)' },
            { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'Standard international payment' },
            { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' }
        ];
    }

    // Merge default + regional, dedupe by id (keep earlier entries)
    const merged = [defaultOption, ...regionalOptions];
    const seen = new Set<string>();
    return merged.filter(opt => {
      if (seen.has(opt.id)) return false;
      seen.add(opt.id);
      return true;
    });
  },

  createPaymentIntent: async (amount: number, currency: string): Promise<{ clientSecret: string } | null> => {
    try {
        // Determine functions base URL from env (useful for local netlify dev)
        const functionsBaseEnv = import.meta.env.VITE_NETLIFY_FUNCTIONS_URL as string | undefined;
        const defaultDevBase = 'http://localhost:8888/.netlify/functions';
        const defaultProdBase = '/.netlify/functions';

        const functionsBase = functionsBaseEnv
          ? functionsBaseEnv.replace(/\/$/, '')
          : (import.meta.env.PROD ? defaultProdBase : defaultDevBase);

        const useLocalMocks = (import.meta.env.VITE_USE_LOCAL_MOCKS ?? 'false') === 'true';
        let apiUrl = `${functionsBase}/create-payment-intent`;

        if (import.meta.env.DEV && useLocalMocks) {
            apiUrl = 'http://localhost:4001/api/create-payment-intent';
        }

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, currency })
        });

        if (!response.ok) throw new Error('Failed to create payment intent: ' + response.statusText);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('PaymentService Error:', error);
        return null;
    }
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
        const functionsBaseEnv = import.meta.env.VITE_NETLIFY_FUNCTIONS_URL as string | undefined;
        const defaultDevBase = 'http://localhost:8888/.netlify/functions';
        const defaultProdBase = '/.netlify/functions';
        const functionsBase = functionsBaseEnv
          ? functionsBaseEnv.replace(/\/$/, '')
          : (import.meta.env.PROD ? defaultProdBase : defaultDevBase);

        const useLocalMocks = (import.meta.env.VITE_USE_LOCAL_MOCKS ?? 'false') === 'true';
        let apiUrl = `${functionsBase}/record-manual-payment`;
        if (import.meta.env.DEV && useLocalMocks) apiUrl = 'http://localhost:4001/api/record-manual-payment';

        if (import.meta.env.PROD && !useLocalMocks) {
             // In prod, log to console and optionally call the server function
             console.log('[PaymentService] Recording manual payment (prod):', data);
             try {
                 await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
             } catch(e) { console.warn('[PaymentService] prod manual payment call failed', e); }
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
