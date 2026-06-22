/**
 * Port: Cloud Sync
 *
 * ISP — only the push-after-game concern. Modules call this;
 * the concrete adapter decides whether to sync to MariaDB, queue offline, etc.
 */
export interface ICloudSyncPort {
  pushAfterGame(): void;
}

