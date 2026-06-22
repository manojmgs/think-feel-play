/**
 * SHIM — backward compatibility.
 *
 * Re-exports the new _platform ports so existing imports from
 * `game/domain/ports` continue to work during migration.
 *
 * DELETE this file after all consumers are updated to import from `_platform/ports`.
 */
export type { IStoragePort as KeyValueStoragePort } from '../../_platform/ports/IStoragePort';
export type { IAnalyticsPort as AnalyticsPort } from '../../_platform/ports/IAnalyticsPort';
export type { IClockPort as ClockPort } from '../../_platform/ports/IClockPort';
export type { ICloudSyncPort as CloudSyncPort } from '../../_platform/ports/ICloudSyncPort';

