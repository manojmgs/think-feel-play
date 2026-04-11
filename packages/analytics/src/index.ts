/**
 * @pq/analytics — Event-driven analytics pipeline
 *
 * Usage:
 *   import { AnalyticsSubscriber, SessionCollector, RetentionAnalyzer } from '@pequemente/analytics';
 */

export * from './ports';
export * from './collectors';
export * from './analyzers';
export { AnalyticsSubscriber } from './AnalyticsSubscriber';
export type { EventBusPort } from './AnalyticsSubscriber';

