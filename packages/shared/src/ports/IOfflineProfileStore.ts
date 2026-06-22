/**
 * Port: Offline Profile Store — IndexedDB-backed structured profile persistence.
 *
 * Stores user profiles locally so onboarding works without any network.
 * All methods are async because IndexedDB is asynchronous.
 *
 * Concrete adapter: IndexedDbProfileStoreAdapter (apps/web/src/infra/offline/)
 */

export interface OfflineProfile {
  uid: string;
  profile: {
    name: string;
    avatar: string;
    age: number;
    language: string;
    role: 'kid' | 'parent' | 'player';
  };
  parentEmail: string | null;
  consent: boolean;
  ftueCompleted: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface IOfflineProfileStore {
  /** Get all stored profiles. */
  getAll(): Promise<OfflineProfile[]>;

  /** Get a single profile by uid. Returns null if not found. */
  getById(uid: string): Promise<OfflineProfile | null>;

  /** Insert or update a profile (upsert by uid). */
  upsert(profile: OfflineProfile): Promise<void>;

  /** Delete a profile by uid. */
  delete(uid: string): Promise<void>;

  /** Clear all stored profiles. */
  clear(): Promise<void>;

  /** Check if the underlying storage is available. */
  isAvailable(): boolean;
}

