import { featureFlags } from '@/config/featureFlags';

export type PaymentMethod = 'upi' | 'bank_transfer' | 'bizum' | 'wise' | 'revolut' | 'iban' | 'paypal';

export interface PaymentOption {
  id: PaymentMethod;
  name: string;
  icon: string;
  description: string;
}

export const PaymentService = {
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
        { id: 'paypal', name: 'PayPal', icon: '🅿️', description: 'Standard international payment' },
        { id: 'wise', name: 'Wise', icon: '🌍', description: 'Low cost international transfer' }
    ];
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
