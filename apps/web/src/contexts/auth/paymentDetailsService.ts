/**
 * Payment details helpers for auth premium upgrade flows.
 */

/**
 * Normalized payment payload consumed by auth premium services.
 */
export type NormalizedPaymentDetails = {
  method?: string;
  amount?: number;
  currency: string;
  billingInterval: 'month' | 'year';
  transactionId: string | null;
};

/**
 * Normalize raw payment details into a stable shape for premium upgrade flows.
 */
export function normalizePaymentDetails(
  paymentDetails?: Record<string, unknown>,
): NormalizedPaymentDetails {
  return {
    method: getOptionalString(paymentDetails, 'method'),
    amount: getOptionalNumber(paymentDetails, 'amount'),
    currency: getOptionalString(paymentDetails, 'currency') || 'USD',
    billingInterval: getOptionalString(paymentDetails, 'billingInterval') === 'month' ? 'month' : 'year',
    transactionId: getFirstStringValue(paymentDetails, ['transactionId', 'transaction_id', 'paymentIntentId']),
  };
}

function getOptionalString(
  source: Record<string, unknown> | undefined,
  key: string,
): string | undefined {
  const value = source?.[key];
  return typeof value === 'string' ? value : undefined;
}

function getOptionalNumber(
  source: Record<string, unknown> | undefined,
  key: string,
): number | undefined {
  const value = source?.[key];
  return typeof value === 'number' ? value : undefined;
}

function getFirstStringValue(
  source: Record<string, unknown> | undefined,
  keys: string[],
): string | null {
  for (const key of keys) {
    const value = source?.[key];
    if (typeof value === 'string') {
      return value;
    }
  }

  return null;
}

