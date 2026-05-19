export const featureFlags = {
  competitions: true, // Enable competitions for testing
  payments: true, // Enable payments
  authProvider: false,
  adminIsolation: false,
  dailyLimit: false,
  betaTesting: false,
  premiumUpsell: true, // Enable upsell for the modal to appear
  classroomMode: true, // Enable classroom mode for teachers
  consequenceBasedQuestions: true, // Phase 3: Enable consequence-based questions instead of MCQ

  // ========== Analytics Logging Control (Cost Management) ==========
  // Master switch for audit logging - set to false in production to minimize costs
  activityLogging: false,
  // Verbose analytics logging (UI clicks, page views) - only when activityLogging is also true
  analyticsVerbose: false,
};
