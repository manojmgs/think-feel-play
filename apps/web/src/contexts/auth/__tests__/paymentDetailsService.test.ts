import { describe, expect, it } from 'vitest';
import { normalizePaymentDetails } from '../paymentDetailsService';

describe('paymentDetailsService', () => {
  it('normalizes payment fields and supports alternate transaction keys', () => {
    expect(normalizePaymentDetails({
      method: 'stripe',
      amount: 299,
      currency: 'INR',
      billingInterval: 'month',
      paymentIntentId: 'pi_123',
    })).toEqual({
      method: 'stripe',
      amount: 299,
      currency: 'INR',
      billingInterval: 'month',
      transactionId: 'pi_123',
    });
  });

  it('falls back to stable defaults when optional fields are missing', () => {
    expect(normalizePaymentDetails({
      transaction_id: 'offline-1',
    })).toEqual({
      method: undefined,
      amount: undefined,
      currency: 'USD',
      billingInterval: 'year',
      transactionId: 'offline-1',
    });
  });
});

