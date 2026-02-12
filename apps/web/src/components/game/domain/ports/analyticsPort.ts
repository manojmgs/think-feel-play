export interface AnalyticsPort {
  trackEvent(eventName: string, payload?: Record<string, unknown>): void;
}
