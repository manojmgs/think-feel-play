import type { IAnalyticsPort } from '../ports/IAnalyticsPort';
import { AnalyticsService } from '@/services/AnalyticsService';

/**
 * Adapter: Analytics
 *
 * Wraps the existing AnalyticsService behind the IAnalyticsPort interface.
 * Modules never import AnalyticsService directly.
 */
export class AnalyticsAdapter implements IAnalyticsPort {
  trackEvent(eventName: string, payload?: Record<string, unknown>): void {
    AnalyticsService.trackEvent(eventName, payload ?? {});
  }
}

export const analyticsAdapter = new AnalyticsAdapter();

