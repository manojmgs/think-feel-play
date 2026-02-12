import { featureFlags } from '@/config/featureFlags';
import { getPricingForCountry, type BillingInterval } from '@/config/pricing';

export type PaymentMethod = 'upi' | 'bank_transfer' | 'bizum' | 'wise' | 'revolut' | 'iban' | 'paypal' | 'stripe';

export interface PaymentOption {
  id: PaymentMethod;
  name: string;
  icon: string;
  description: string;
}

export interface PricingPlan {
  sku: string;
  active: boolean;
  default: { amount: number; currency: string; interval?: 'one_time' | 'month' | 'year' };
  byCountry?: Record<string, { amount: number; currency: string }>;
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
        holder: 'PEqUEMENTE'
    },
    // UPI details for India
    upi: {
        vpa: 'manojmgs@hdfcbank',
        qr: '', // placeholder for a QR code URL if available
        holder: 'PEqUEMENTE'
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

  createPaymentIntent: async (
    amount: number,
    currency: string,
    opts?: { userId?: string; sku?: string }
  ): Promise<{ clientSecret: string } | { error: string; hint?: string; detail?: string } | null> => {
    try {
      // Determine functions base URL from env (useful for local netlify dev)
      const functionsBaseEnv = import.meta.env.VITE_NETLIFY_FUNCTIONS_URL as string | undefined;
      const defaultProdBase = '/.netlify/functions';

      // In dev, always prefer the relative functions path.
      // Why: when you run `netlify dev`, it can expose your Vite app on 8080,
      // while the functions server runs on another internal port (often 8888).
      // The proxy makes `/.netlify/functions/*` work from the app origin.
      const defaultDevBase = '/.netlify/functions';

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
          body: JSON.stringify({ amount, currency, ...(opts?.userId ? { userId: opts.userId } : {}), ...(opts?.sku ? { sku: opts.sku } : {}) })
      });

      // Always attempt to parse JSON so we can surface useful server error messages
      // (Netlify functions return JSON on both success and failure).
      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (!response.ok) {
        const maybeObj = (data && typeof data === 'object') ? (data as Record<string, unknown>) : undefined;
        const serverMsg = (maybeObj?.error as string | undefined) || response.statusText || 'Failed to create payment intent';
        return {
          error: String(serverMsg),
          hint: maybeObj?.hint as string | undefined,
          detail: maybeObj?.detail as string | undefined
        };
      }

      return data as { clientSecret: string };
    } catch (error) {
        console.error('PaymentService Error:', error);
        return { error: 'Failed to contact payment server.', detail: error instanceof Error ? error.message : String(error) };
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
        const defaultDevBase = '/.netlify/functions';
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
    void method;
    void amount;
    void currency;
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
  },

  /**
   * Fetch pricing for a SKU from Firestore.
   * Firestore doc suggested path:
   *   pricing/{sku}
   * Shape:
   *   { active, default: {amount, currency}, byCountry: { IN: {amount, currency}, ES: ... } }
   */
  getPricingForSku: async (sku: string, countryCode?: string): Promise<{ amount: number; currency: string } | null> => {
    try {
      const { db } = await import('@/config/firebase');
      const { doc, getDoc } = await import('firebase/firestore');

      const snap = await getDoc(doc(db, 'pricing', sku));
      if (!snap.exists()) return null;

      const plan = snap.data() as PricingPlan;
      if (!plan?.active) return null;

      const cc = (countryCode || '').toUpperCase();
      const override = cc && plan.byCountry ? plan.byCountry[cc] : undefined;
      const chosen = override || plan.default;

      const amount = Number(chosen?.amount);
      const currency = String(chosen?.currency || 'usd').toLowerCase();
      if (!Number.isFinite(amount) || amount <= 0) return null;

      return { amount, currency };
    } catch (e) {
      console.warn('[PaymentService] getPricingForSku failed', e);
      return null;
    }
  },

  verifyPaymentIntent: async (input: { paymentIntentId: string; userId: string; sku: string; role?: string }) => {
    try {
      const functionsBaseEnv = import.meta.env.VITE_NETLIFY_FUNCTIONS_URL as string | undefined;
      const defaultBase = '/.netlify/functions';
      const functionsBase = functionsBaseEnv ? functionsBaseEnv.replace(/\/$/, '') : defaultBase;
      const apiUrl = `${functionsBase}/verify-payment-intent`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input)
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        return { ok: false, error: (data && data.error) ? String(data.error) : response.statusText, detail: data?.detail };
      }

      return data as { ok: boolean; finalized?: boolean; status?: string };
    } catch (e) {
      return { ok: false, error: 'Failed to contact payment server.', detail: e instanceof Error ? e.message : String(e) };
    }
  },

  /**
   * Get regional pricing based on country code
   * Uses local config (no Firebase read required)
   */
  getRegionalPricing: (countryCode: string, billingInterval: BillingInterval = 'year') => {
    const pricing = getPricingForCountry(countryCode);
    return {
      amount: billingInterval === 'year' ? pricing.yearly : pricing.monthly,
      currency: pricing.currency,
      currencySymbol: pricing.currencySymbol,
      interval: billingInterval,
      trialDays: pricing.trialDays,
      savings: pricing.yearlySavings,
      region: pricing.region
    };
  },

  /**
   * Generate a unique reference ID for manual payments
   */
  generatePaymentReference: (userId: string): string => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    const userPart = userId.substring(0, 4).toUpperCase();
    return `TFP-${userPart}-${timestamp}-${random}`;
  },
};
