/**
 * DI Tokens — symbols used as keys in the ServiceContainer.
 *
 * Using symbols prevents accidental string collisions.
 * Each token maps to exactly one port interface.
 */

export const TOKENS = {
  // Ports
  Auth: Symbol.for('IAuthPort'),
  Storage: Symbol.for('IStoragePort'),
  TTS: Symbol.for('ITTSPort'),
  SpeechToText: Symbol.for('ISpeechToTextPort'),
  EventBus: Symbol.for('IEventBusPort'),
  Analytics: Symbol.for('IAnalyticsPort'),
  AI: Symbol.for('IAIPort'),
  Notification: Symbol.for('INotificationPort'),

  // Platform
  ModuleRegistry: Symbol.for('ModuleRegistry'),

  // Pedagogy (Phase 0 — core engines)
  SessionEngine: Symbol.for('SessionEngine'),
  ContentRegistry: Symbol.for('ContentRegistry'),
  ContentProvider: Symbol.for('IContentProvider'),
  MasteryStore: Symbol.for('IMasteryStore'),
  AnalyticsSink: Symbol.for('IAnalyticsSink'),
  AnalyticsSubscriber: Symbol.for('AnalyticsSubscriber'),

  // Services (Phase 3 — will grow as services migrate to DI)
  RuleEngine: Symbol.for('RuleEngine'),

  // Tenant (Phase 4)
  TenantConfigService: Symbol.for('TenantConfigService'),

  // Offline-first (Phase 5)
  OfflineProfileStore: Symbol.for('IOfflineProfileStore'),
  PendingActionsQueue: Symbol.for('IPendingActionsQueue'),
  Connectivity: Symbol.for('IConnectivityPort'),
  SyncEngine: Symbol.for('ISyncEngine'),
} as const;

