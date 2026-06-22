/**
 * Port: Analytics
 *
 * Observer pattern — modules publish events; platform subscribes.
 * ISP — single method, no extras.
 */
export interface IAnalyticsPort {
  trackEvent(eventName: string, payload?: Record<string, unknown>): void;
}

