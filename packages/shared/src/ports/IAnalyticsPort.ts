// packages/shared/src/ports/IAnalyticsPort.ts
// Port: Analytics — Observer pattern (GoF)
// Promoted from _platform/ports/ to app-wide shared port
// ISP — single method, no extras.

export interface IAnalyticsPort {
  trackEvent(eventName: string, payload?: Record<string, unknown>): void;
}

