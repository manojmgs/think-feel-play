/**
 * Composition Root — Frontend
 *
 * Wires all port implementations → adapters → services.
 * Called once at app startup (main.tsx), before any React rendering.
 *
 * Phase 3: DI Container — no external library.
 * Principle: high-level modules never import concrete adapters directly;
 * they resolve from the container via TOKENS.
 *
 * To swap an implementation (e.g., for testing):
 *   ServiceContainer.register(TOKENS.Storage, () => new InMemoryStorageAdapter());
 */

import { ServiceContainer } from '@pequemente/shared/di/ServiceContainer';
import { TOKENS } from './tokens';

// Adapters
import { SupabaseAuthAdapter } from './infra/SupabaseAuthAdapter';
import { WebSpeechTTSAdapter } from './infra/WebSpeechTTSAdapter';
import { OnDeviceWebSpeechSTTAdapter } from './infra/OnDeviceWebSpeechSTTAdapter';
import { TTSFallbackChainAdapter } from './infra/TTSFallbackChainAdapter';
import {
  BrowserLocalStorageAdapter,
  InMemoryEventBus,
} from './infra';

import type { IAuthPort } from '@pequemente/shared/ports/IAuthPort';
import type { IStoragePort } from '@pequemente/shared/ports/IStoragePort';
import type { ITTSPort } from '@pequemente/shared/ports/ITTSPort';
import type { ISpeechToTextPort } from '@pequemente/shared/ports/ISpeechToTextPort';
import type { IEventBusPort } from '@pequemente/shared/ports/IEventBusPort';

// Pedagogy + Content + Analytics (Phase 0)
import { SessionEngine } from '@pequemente/pedagogy';
import type { IEventSink } from '@pequemente/pedagogy';
import { ContentRegistry, ContentProviderAdapter } from '@pequemente/content';
import { AnalyticsSubscriber, SessionCollector, MasteryCollector, EngagementCollector } from '@pequemente/analytics';
import type { IAnalyticsSink } from '@pequemente/analytics';
import { MasteryStoreAdapter } from './infra/MasteryStoreAdapter';
import { AnalyticsSinkAdapter } from './infra/AnalyticsSinkAdapter';
import { loadLegacyContent, type LegacyDataBundle } from './infra/content/loadLegacyContent';
import { defaultQuestions } from '@/data/questions';

// EQ canonical data (MODULE_BIBLE §3.2)
import {
  allConsequenceQuestions,
} from '@/components/game/think-feel/data';

// Logic Detectives canonical data
import {
  allLogicScenarios,
} from '@/components/game/logic-detectives/data';
import type { IMasteryStore } from '@pequemente/pedagogy';

// Tenant (Phase 4)
import { TenantConfigService } from '@pequemente/shared/tenant/TenantConfigService';
import { DEFAULT_FEATURE_FLAGS } from '@pequemente/config';

// Offline-first (Phase 5)
import type { IOfflineProfileStore } from '@pequemente/shared/ports/IOfflineProfileStore';
import type { IPendingActionsQueue } from '@pequemente/shared/ports/IPendingActionsQueue';
import type { IConnectivityPort } from '@pequemente/shared/ports/IConnectivityPort';
import type { ISyncEngine } from '@pequemente/shared/ports/ISyncEngine';
import { IndexedDbProfileStoreAdapter } from './infra/offline/IndexedDbProfileStoreAdapter';
import { IndexedDbPendingActionsQueueAdapter } from './infra/offline/IndexedDbPendingActionsQueueAdapter';
import { ConnectivityAdapter } from './infra/offline/ConnectivityAdapter';
import { SyncEngineAdapter, DefaultSyncActionHandler } from './infra/offline/SyncEngineAdapter';
import { getIdToken } from './contexts/auth/SupabaseAuthService';
import { syncQueue } from './services/syncQueue';

/**
 * Bootstrap the frontend DI container.
 * Call this once before rendering <App />.
 */
export function bootstrap(): void {
  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
      console.log('[sync] Back online — flushing queue');
      void syncQueue.attemptFlush();
    });

    window.addEventListener('offline', () => {
      console.log('[sync] Offline — writes will queue locally');
    });
  }

  // ── Auth ──
  ServiceContainer.singleton(TOKENS.Auth, (): IAuthPort => new SupabaseAuthAdapter());

  // ── Storage ──
  ServiceContainer.singleton(TOKENS.Storage, (): IStoragePort => new BrowserLocalStorageAdapter());

  // ── TTS (fallback chain: WebSpeech → future ElevenLabs) ──
  ServiceContainer.singleton(TOKENS.TTS, (): ITTSPort => {
    const webSpeech = new WebSpeechTTSAdapter();
    // ElevenLabs adapter will be added here when implemented
    return new TTSFallbackChainAdapter([webSpeech]);
  });

  // ── Speech-to-text (on-device only; §18 forbids cloud recognition) ──
  ServiceContainer.singleton(
    TOKENS.SpeechToText,
    (): ISpeechToTextPort => new OnDeviceWebSpeechSTTAdapter(),
  );

  // ── Event Bus ──
  ServiceContainer.singleton(TOKENS.EventBus, (): IEventBusPort => new InMemoryEventBus());

  // ── Content Registry (question store) ──
  ServiceContainer.singleton(TOKENS.ContentRegistry, () => {
    const registry = new ContentRegistry();
    // Phase 1: seed with converted legacy content
    // Composition root supplies the data; infra (loadLegacyContent) stays decoupled.
    const legacyData: LegacyDataBundle = {
      basicQuestions: defaultQuestions,
      consequenceQuestions: allConsequenceQuestions,
      scenarioQuestions: allLogicScenarios,
    };
    loadLegacyContent(registry, legacyData);
    return registry;
  });

  // ── Content Provider (bridges ContentRegistry → SessionEngine) ──
  ServiceContainer.singleton(TOKENS.ContentProvider, () => {
    const registry = ServiceContainer.resolve<ContentRegistry>(TOKENS.ContentRegistry);
    return new ContentProviderAdapter(registry);
  });

  // ── Mastery Store (reads/writes skill mastery via IStoragePort) ──
  ServiceContainer.singleton(TOKENS.MasteryStore, (): IMasteryStore => {
    const storage = ServiceContainer.resolve<IStoragePort>(TOKENS.Storage);
    return new MasteryStoreAdapter(storage);
  });

  // ── Analytics Sink ──
  ServiceContainer.singleton(TOKENS.AnalyticsSink, (): IAnalyticsSink => new AnalyticsSinkAdapter());

  // ── Session Engine (the orchestrator) ──
  ServiceContainer.singleton(TOKENS.SessionEngine, () => {
    const contentProvider = ServiceContainer.resolve<ContentProviderAdapter>(TOKENS.ContentProvider);
    const masteryStore = ServiceContainer.resolve<IMasteryStore>(TOKENS.MasteryStore);
    const eventBus = ServiceContainer.resolve<IEventBusPort>(TOKENS.EventBus);

    // IEventBusPort satisfies IEventSink (publish method)
    const eventSink: IEventSink = { publish: (e, p) => eventBus.publish(e, p) };

    return new SessionEngine(contentProvider, masteryStore, eventSink);
  });

  // ── Analytics Subscriber (event-driven pipeline) ──
  ServiceContainer.singleton(TOKENS.AnalyticsSubscriber, () => {
    const eventBus = ServiceContainer.resolve<IEventBusPort>(TOKENS.EventBus);
    const sink = ServiceContainer.resolve<IAnalyticsSink>(TOKENS.AnalyticsSink);

    const sessionCollector = new SessionCollector(sink);
    const masteryCollector = new MasteryCollector(sink);
    const engagementCollector = new EngagementCollector(sink);

    const subscriber = new AnalyticsSubscriber(eventBus, sessionCollector, masteryCollector, engagementCollector);
    subscriber.start(); // Begin listening immediately
    return subscriber;
  });

  // ── Tenant Config Service (Phase 4 — feature flags + plan config) ──
  ServiceContainer.singleton(TOKENS.TenantConfigService, () =>
    new TenantConfigService({ defaultFeatureFlags: DEFAULT_FEATURE_FLAGS }),
  );

  // ── Offline Profile Store (Phase 5 — IndexedDB-backed profile persistence) ──
  ServiceContainer.singleton(TOKENS.OfflineProfileStore, (): IOfflineProfileStore =>
    new IndexedDbProfileStoreAdapter(),
  );

  // ── Pending Actions Queue (Phase 5 — offline action queue) ──
  ServiceContainer.singleton(TOKENS.PendingActionsQueue, (): IPendingActionsQueue =>
    new IndexedDbPendingActionsQueueAdapter(),
  );

  // ── Connectivity (Phase 5 — network + service reachability) ──
  ServiceContainer.singleton(TOKENS.Connectivity, (): IConnectivityPort =>
    new ConnectivityAdapter(),
  );

  // ── Sync Engine (Phase 5 — background action replay) ──
  ServiceContainer.singleton(TOKENS.SyncEngine, (): ISyncEngine => {
    const connectivity = ServiceContainer.resolve<IConnectivityPort>(TOKENS.Connectivity);
    const queue = ServiceContainer.resolve<IPendingActionsQueue>(TOKENS.PendingActionsQueue);
    const profileStore = ServiceContainer.resolve<IOfflineProfileStore>(TOKENS.OfflineProfileStore);
    const getToken = async (): Promise<string | null> => getIdToken();
    const actionHandler = new DefaultSyncActionHandler('/api', getToken);
    return new SyncEngineAdapter(connectivity, queue, profileStore, actionHandler);
  });
}

/**
 * Helper: resolve a service from the container (typed).
 */
export function resolve<T>(token: symbol): T {
  return ServiceContainer.resolve<T>(token);
}

