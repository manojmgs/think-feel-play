// packages/shared/src/ports/index.ts
// Barrel export — all app-wide ports

export type { IAuthPort, AuthUser, AuthResult } from './IAuthPort';
export type { ITTSPort, TTSVoice, TTSOptions } from './ITTSPort';
export type { IAIPort, SuggestionInput, SuggestionOutput } from './IAIPort';
export type { IStoragePort } from './IStoragePort';
export type { IEventBusPort } from './IEventBusPort';
export type { IAnalyticsPort } from './IAnalyticsPort';
export type { INotificationPort, NotificationPayload } from './INotificationPort';
export type { IOfflineProfileStore, OfflineProfile } from './IOfflineProfileStore';
export type { IPendingActionsQueue, PendingAction, PendingActionType } from './IPendingActionsQueue';
export type { IConnectivityPort, ConnectivityStatus, ConnectivityListener } from './IConnectivityPort';
export type { ISyncEngine, SyncEngineState, SyncEngineStatus } from './ISyncEngine';
export type { ISetProgressStore, SetProgressRecord, SetAssignmentRecord, SetProgressStatus } from './ISetProgressStore';
export type { IBandProgressStore, BandProgressState, SetQualityRecord, QualityRankFloat } from './IBandProgressStore';


