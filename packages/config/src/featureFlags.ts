export type FeatureFlags = Readonly<Record<string, boolean>>;

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = Object.freeze({
  competitions: true,
  payments: true,
  betaTesting: false,
  premiumUpsell: true,
  dailyLimit: true,
  consequenceBasedQuestions: true,
  activityLogging: true,
  analyticsVerbose: false,
});
