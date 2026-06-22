/**
 * Regional Pricing Configuration
 * Supports different pricing for Spain/EU, India, Pakistan, UAE, and USA
 */

export type BillingInterval = 'month' | 'year';

export interface RegionalPricing {
  countries: string[];
  currency: string;
  currencySymbol: string;
  monthly: number;
  yearly: number;
  yearlySavings: number; // percentage saved vs monthly
  trialDays: number;
}

export interface PricingConfig {
  regions: Record<string, RegionalPricing>;
  default: Omit<RegionalPricing, 'countries'>;
}

export const PRICING_CONFIG: PricingConfig = {
  regions: {
    EU: {
      countries: ['ES', 'DE', 'FR', 'IT', 'PT', 'NL', 'BE', 'AT', 'IE', 'GB', 'CH', 'SE', 'NO', 'DK', 'FI', 'PL', 'CZ', 'GR'],
      currency: 'EUR',
      currencySymbol: '€',
      monthly: 14.99,
      yearly: 143.90,
      yearlySavings: 20,
      trialDays: 7
    },
    INDIA: {
      countries: ['IN'],
      currency: 'INR',
      currencySymbol: '₹',
      monthly: 499,
      yearly: 4990,
      yearlySavings: 17,
      trialDays: 3
    },
    PAKISTAN: {
      countries: ['PK'],
      currency: 'PKR',
      currencySymbol: '₨',
      monthly: 2999,
      yearly: 29990,
      yearlySavings: 17,
      trialDays: 3
    },
    UAE: {
      countries: ['AE', 'SA', 'QA', 'KW', 'BH', 'OM'],
      currency: 'AED',
      currencySymbol: 'AED ',
      monthly: 54.99,
      yearly: 549.90,
      yearlySavings: 17,
      trialDays: 7
    },
    USA: {
      countries: ['US', 'CA'],
      currency: 'USD',
      currencySymbol: '$',
      monthly: 14.99,
      yearly: 143.90,
      yearlySavings: 20,
      trialDays: 7
    }
  },
  default: {
    currency: 'USD',
    currencySymbol: '$',
    monthly: 9.99,
    yearly: 95.90,
    yearlySavings: 20,
    trialDays: 7
  }
};

/**
 * Get pricing for a specific country code
 */
export function getPricingForCountry(countryCode: string): RegionalPricing & { region: string } {
  const cc = (countryCode || '').toUpperCase();

  for (const [region, pricing] of Object.entries(PRICING_CONFIG.regions)) {
    if (pricing.countries.includes(cc)) {
      return { ...pricing, region };
    }
  }

  return {
    ...PRICING_CONFIG.default,
    countries: [],
    region: 'DEFAULT'
  };
}

/**
 * Detect country from browser locale
 * Format: "en-US", "es-ES", "hi-IN"
 */
export function getCountryFromLocale(locale?: string): string {
  const browserLocale = locale || navigator.language || 'en-US';
  const parts = browserLocale.split('-');
  return parts[1]?.toUpperCase() || 'US';
}

/**
 * Format price with currency symbol
 */
export function formatPrice(amount: number, currencySymbol: string): string {
  // For INR and PKR, don't show decimals
  if (currencySymbol === '₹' || currencySymbol === '₨') {
    return `${currencySymbol}${Math.round(amount).toLocaleString()}`;
  }
  return `${currencySymbol}${amount.toFixed(2)}`;
}

/**
 * Calculate monthly equivalent from yearly price
 */
export function getMonthlyEquivalent(yearlyPrice: number): number {
  return yearlyPrice / 12;
}

/**
 * Get trial end date based on region
 */
export function getTrialEndDate(trialDays: number): Date {
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + trialDays);
  return endDate;
}

/**
 * Check if trial has expired
 */
export function isTrialExpired(trialEndsAt: Date | string | null): boolean {
  if (!trialEndsAt) return true;
  const endDate = typeof trialEndsAt === 'string' ? new Date(trialEndsAt) : trialEndsAt;
  return new Date() > endDate;
}

/**
 * Get days remaining in trial
 */
export function getTrialDaysRemaining(trialEndsAt: Date | string | null): number {
  if (!trialEndsAt) return 0;
  const endDate = typeof trialEndsAt === 'string' ? new Date(trialEndsAt) : trialEndsAt;
  const now = new Date();
  const diffTime = endDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
}

/**
 * SKU constants
 */
export const SKUS = {
  PREMIUM_MONTHLY: 'premium_player_monthly',
  PREMIUM_YEARLY: 'premium_player_yearly',
  PARENT_ADMIN_MONTHLY: 'parent_admin_monthly',
  PARENT_ADMIN_YEARLY: 'parent_admin_yearly',
  TEACHER_ADMIN_YEARLY: 'teacher_admin_yearly',
  COLLEGE_ADMIN_YEARLY: 'college_admin_yearly'
} as const;

export type SKU = typeof SKUS[keyof typeof SKUS];
